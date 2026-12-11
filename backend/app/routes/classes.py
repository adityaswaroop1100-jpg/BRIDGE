"""Teacher class creation, roster, PIN reset, strict per-teacher heatmap, CSV export, and guide."""

import csv
import io
import secrets
import string
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.auth import hash_secret, require_roles
from app.db import get_db
from app.engine.bugs import BUG_RULES
from app.models import Attempt, AuditLog, AuthCredential, BugRecord, Enrollment, PastPaperLink, SchoolClass, User

router = APIRouter(prefix="/api/classes", tags=["classes"])


class CreateClassRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    grade: str = Field(default="Class 9", max_length=20)


class ResetPinRequest(BaseModel):
    new_pin: str = Field(min_length=6, max_length=8, pattern=r"^\d{6,8}$")


def _generate_class_code() -> str:
    alphabet = string.ascii_uppercase + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(6))


def _require_owned_class(class_id: str, teacher: User, db: Session) -> SchoolClass:
    cls = db.query(SchoolClass).filter(SchoolClass.id == class_id, SchoolClass.deleted_at.is_(None)).first()
    if cls is None:
        raise HTTPException(status_code=404, detail="Class not found.")
    if teacher.role != "admin" and cls.teacher_id != teacher.id:
        raise HTTPException(status_code=403, detail="Not authorized to access another teacher's class.")
    return cls


@router.post("")
def create_class(
    payload: CreateClassRequest,
    teacher: User = Depends(require_roles("teacher", "admin")),
    db: Session = Depends(get_db),
):
    code = _generate_class_code()
    while db.query(SchoolClass).filter(SchoolClass.class_code == code).first() is not None:
        code = _generate_class_code()

    cls = SchoolClass(
        id=str(uuid.uuid4()),
        teacher_id=teacher.id,
        name=payload.name.strip(),
        class_code=code,
        grade=payload.grade.strip(),
    )
    db.add(cls)
    db.add(AuditLog(actor_id=teacher.id, action="class_created", target=cls.id))
    db.commit()
    db.refresh(cls)
    return {
        "id": cls.id,
        "name": cls.name,
        "class_code": cls.class_code,
        "grade": cls.grade,
        "teacher_id": cls.teacher_id,
    }


@router.get("")
def list_my_classes(
    teacher: User = Depends(require_roles("teacher", "admin")),
    db: Session = Depends(get_db),
):
    query = db.query(SchoolClass).filter(SchoolClass.deleted_at.is_(None))
    if teacher.role != "admin":
        query = query.filter(SchoolClass.teacher_id == teacher.id)
    classes = query.order_by(SchoolClass.created_at.desc()).all()
    return {
        "classes": [
            {
                "id": c.id,
                "name": c.name,
                "class_code": c.class_code,
                "grade": c.grade,
                "student_count": db.query(Enrollment).filter(Enrollment.class_id == c.id).count(),
            }
            for c in classes
        ]
    }


@router.get("/{class_id}/roster")
def get_class_roster(
    class_id: str,
    teacher: User = Depends(require_roles("teacher", "admin")),
    db: Session = Depends(get_db),
):
    cls = _require_owned_class(class_id, teacher, db)
    students = (
        db.query(User)
        .join(Enrollment, Enrollment.student_id == User.id)
        .filter(Enrollment.class_id == cls.id, User.deleted_at.is_(None))
        .order_by(User.name.asc())
        .all()
    )
    return {
        "class": {"id": cls.id, "name": cls.name, "class_code": cls.class_code, "grade": cls.grade},
        "students": [
            {
                "id": st.id,
                "name": st.name,
                "language": st.language,
                "mode": st.mode,
                "is_demo": st.is_demo,
            }
            for st in students
        ],
    }


@router.post("/{class_id}/students/{student_id}/reset-pin")
def reset_student_pin(
    class_id: str,
    student_id: str,
    payload: ResetPinRequest,
    teacher: User = Depends(require_roles("teacher", "admin")),
    db: Session = Depends(get_db),
):
    cls = _require_owned_class(class_id, teacher, db)
    enr = (
        db.query(Enrollment)
        .filter(Enrollment.class_id == cls.id, Enrollment.student_id == student_id)
        .first()
    )
    if enr is None:
        raise HTTPException(status_code=404, detail="Student not enrolled in this class.")

    cred = (
        db.query(AuthCredential)
        .filter(AuthCredential.user_id == student_id, AuthCredential.method == "class_pin")
        .first()
    )
    if cred is None:
        cred = AuthCredential(user_id=student_id, method="class_pin", secret_hash=hash_secret(payload.new_pin))
        db.add(cred)
    else:
        cred.secret_hash = hash_secret(payload.new_pin)
        cred.failed_attempts = 0
        cred.locked_until = None
    db.add(AuditLog(actor_id=teacher.id, action="student_pin_reset", target=student_id))
    db.commit()
    return {"status": "pin_updated", "student_id": student_id}


@router.get("/{class_id}/heatmap")
def class_heatmap(
    class_id: str,
    teacher: User = Depends(require_roles("teacher", "admin")),
    db: Session = Depends(get_db),
):
    cls = _require_owned_class(class_id, teacher, db)
    students = (
        db.query(User)
        .join(Enrollment, Enrollment.student_id == User.id)
        .filter(Enrollment.class_id == cls.id, User.deleted_at.is_(None))
        .all()
    )
    student_ids = [s.id for s in students]
    records = db.query(BugRecord).filter(BugRecord.student_id.in_(student_ids)).all() if student_ids else []
    attempts = db.query(Attempt).filter(Attempt.student_id.in_(student_ids)).all() if student_ids else []
    total_attempts = len(attempts)
    correct_attempts = sum(1 for a in attempts if a.is_correct)
    accuracy_pct = round((correct_attempts / total_attempts) * 100) if total_attempts else 0
    marks_by_bug: dict[str, int] = {}
    for link in db.query(PastPaperLink).all():
        marks_by_bug[link.bug_id] = marks_by_bug.get(link.bug_id, 0) + link.marks

    buckets = {
        r.id: {"active": 0, "repaired": 0, "relapsed": 0, "students_affected": []}
        for r in BUG_RULES
    }
    name_map = {s.id: s.name for s in students}
    for rec in records:
        if rec.bug_id in buckets and rec.status in ("active", "repaired", "relapsed"):
            buckets[rec.bug_id][rec.status] += 1  # type: ignore[operator]
            if rec.status in ("active", "relapsed"):
                buckets[rec.bug_id]["students_affected"].append(  # type: ignore[union-attr]
                    {"student_id": rec.student_id, "name": name_map.get(rec.student_id, rec.student_id), "status": rec.status}
                )

    return {
        "class": {
            "id": cls.id,
            "name": cls.name,
            "class_code": cls.class_code,
            "total_students": len(students),
            "total_attempts": total_attempts,
            "accuracy_pct": accuracy_pct,
        },
        "bugs": [
            {
                "bug_id": r.id,
                "number": r.number,
                "name_en": r.name_en,
                "name_hi": r.name_hi,
                "active": buckets[r.id]["active"],
                "repaired": buckets[r.id]["repaired"],
                "relapsed": buckets[r.id]["relapsed"],
                "marks_at_stake": marks_by_bug.get(r.id, 0),
                "students_affected": buckets[r.id]["students_affected"],
            }
            for r in BUG_RULES
        ],
    }


@router.get("/{class_id}/export.csv")
def export_class_csv(
    class_id: str,
    teacher: User = Depends(require_roles("teacher", "admin")),
    db: Session = Depends(get_db),
):
    """Privacy-safe CSV export of class bug status (no emails or private notes)."""
    hm = class_heatmap(class_id, teacher, db)
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["bug_number", "bug_id", "name_en", "active", "relapsed", "repaired", "marks_at_stake"])
    for b in hm["bugs"]:
        writer.writerow([b["number"], b["bug_id"], b["name_en"], b["active"], b["relapsed"], b["repaired"], b["marks_at_stake"]])
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="bridge-class-{hm["class"]["class_code"]}.csv"'},
    )


@router.get("/guide/onboarding")
def teacher_guide(lang: str = Query(default="en")):
    if lang == "hi":
        return {
            "title": "शिक्षक मार्गदर्शिका और ऑनबोर्डिंग चेकलिस्ट",
            "checklist": [
                "1. अपनी कक्षा बनाएँ और 6-अक्षर का कक्षा कोड छात्रों के साथ साझा करें।",
                "2. 18 वर्ष से कम उम्र के छात्रों के लिए स्कूल या अभिभावक सहमति दर्ज करें।",
                "3. छात्रों से 5-प्रश्न जाँच सेट हल करवाएँ (फ़ोटो, टाइप या वॉइस-फर्स्ट मोड से)।",
                "4. हीटमैप पर सबसे ज़्यादा सक्रिय त्रुटियों के लिए कक्षा में 60-सेकंड का उदाहरण कराएँ।",
            ],
            "parent_explanation": "माता-पिता को बताएँ: BRIDGE अंक नहीं काटता, यह केवल यह दिखाता है कि कौन-सा एक नियम छूट रहा है और 3 दिन बाद जाँचता है कि सुधार पक्का हुआ या नहीं।",
        }
    return {
        "title": "Teacher Onboarding Checklist & Parent Guide",
        "checklist": [
            "1. Create your class and share the 6-character class code (no student email required).",
            "2. Confirm guardian or school consent before collecting student working attempts.",
            "3. Run a 5-question diagnostic set in Universal Mode or Voice-First Mode.",
            "4. Use the class heatmap to target the top 1–2 active misconceptions in a 5-minute recap.",
        ],
        "parent_explanation": "How to explain to parents: BRIDGE does not grade your child; it finds the exact missing step rule, teaches it in 60 seconds in Hindi or English, and checks 3 days later that the fix held.",
    }
