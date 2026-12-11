"""Knowledge DNA, delayed retest, and demo dev-helper routes."""

from datetime import datetime
import json

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.auth import enforce_student_access, get_optional_user
from app.config import get_settings
from app.db import get_db
from app.engine.bugs import BUG_BY_ID, BUG_RULES
from app.engine.retest import is_retest_due, skip_days, submit_retest_answer
from app.engine.spoken_math import to_spoken
from app.engine.steps import locate_and_match
from app.models import Attempt, BugRecord, Enrollment, PastPaperLink, Question, RetestResult, SchoolClass, Student, User
from app.seed.loader import reset_db

router = APIRouter(prefix="/api", tags=["dna"])

# Map each bug to a clean retest question ID in seed/questions.json
_RETEST_QUESTION_BY_BUG: dict[str, str] = {
    "square_of_sum": "q-qd-1",
    "sign_not_flipped_on_transposition": "q-bs-3",
    "negative_not_distributed": "q-bs-2",
    "cancel_across_addition": "q-ex-1",
    "distribute_to_first_term_only": "q-bs-4",
    "add_unlike_terms": "q-ex-2",
    "coefficient_not_squared": "q-bs-5",
    "sqrt_of_sum": "q-qd-5",
    "divide_one_term_only": "q-ex-3",
    "zero_product_misuse": "q-qd-3",
    "negative_times_negative": "q-ex-4",
    "root_sign_flip": "q-qd-2",
    "quadratic_formula_b_sign": "q-qd-4",
    "exponents_multiplied_not_added": "q-ex-5",
    "fraction_add_across": "q-ex-6",
}


class RetestAnswerRequest(BaseModel):
    question_id: str
    answer: str
    client_event_id: str | None = None
    answered_at: str | None = None


class SkipDaysRequest(BaseModel):
    student_id: str = "demo-aarav"
    days: int = 3


def _display_status(rec: BugRecord) -> str:
    if rec.status == "repaired" and rec.repaired_at is None and rec.retest_due is not None:
        return "retest_due" if is_retest_due(rec) else "repaired_pending_retest"
    return rec.status


@router.get("/students/{student_id}/dna")
def get_knowledge_dna(
    student_id: str,
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Return Knowledge DNA cards (status, evidence, prerequisite, past-paper marks at stake, due retests)."""
    enforce_student_access(student_id, actor, db)
    student = db.query(Student).filter(Student.id == student_id).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    records = (
        db.query(BugRecord)
        .filter(BugRecord.student_id == student_id)
        .order_by(BugRecord.found_at.desc())
        .all()
    )
    paper_links = db.query(PastPaperLink).all()
    papers_by_bug: dict[str, list[PastPaperLink]] = {}
    for link in paper_links:
        papers_by_bug.setdefault(link.bug_id, []).append(link)

    cards = []
    due_retests = []
    total_marks_at_stake = 0

    for rec in records:
        rule = BUG_BY_ID.get(rec.bug_id)
        links = papers_by_bug.get(rec.bug_id, [])
        marks = sum(l.marks for l in links)
        disp_status = _display_status(rec)
        if disp_status in ("active", "relapsed", "retest_due"):
            total_marks_at_stake += marks

        retest_q = None
        due_now = is_retest_due(rec)
        if due_now:
            qid = _RETEST_QUESTION_BY_BUG.get(rec.bug_id, "q-bs-1")
            q_obj = db.query(Question).filter(Question.id == qid).first()
            if q_obj is not None:
                steps = json.loads(q_obj.solution_steps)
                try:
                    spoken_q = to_spoken(steps[0], lang=student.language) if steps else q_obj.text
                except Exception:
                    spoken_q = q_obj.text
                retest_q = {
                    "bug_record_id": rec.id,
                    "bug_id": rec.bug_id,
                    "question_id": q_obj.id,
                    "text": q_obj.text,
                    "text_hi": q_obj.text_hi or q_obj.text,
                    "spoken_prompt": spoken_q,
                }
                due_retests.append(retest_q)

        evidence_ids = json.loads(rec.evidence_attempt_ids or "[]")
        history = (
            db.query(RetestResult)
            .filter(RetestResult.bug_record_id == rec.id)
            .order_by(RetestResult.answered_at.desc())
            .all()
        )
        cards.append(
            {
                "id": rec.id,
                "bug_id": rec.bug_id,
                "name_en": rule.name_en if rule else (rec.unverified_note_en or rec.bug_id),
                "name_hi": rule.name_hi if rule else (rec.unverified_note_hi or rec.bug_id),
                "prerequisite_en": rule.prerequisite_en if rule else "Needs teacher review",
                "prerequisite_hi": rule.prerequisite_hi if rule else "शिक्षक समीक्षा आवश्यक",
                "status": disp_status,
                "raw_status": rec.status,
                "hits": rec.hits,
                "applicable_count": rec.applicable_count,
                "evidence_attempt_ids": evidence_ids,
                "marks_at_stake": marks,
                "past_papers": [
                    {"paper": l.paper, "question_ref": l.question_ref, "marks": l.marks}
                    for l in links
                ],
                "retest_due": rec.retest_due.isoformat() if rec.retest_due else None,
                "repaired_at": rec.repaired_at.isoformat() if rec.repaired_at else None,
                "is_retest_due": due_now,
                "due_retest": retest_q,
                "retest_history": [
                    {"id": r.id, "passed": r.passed, "answered_at": r.answered_at.isoformat()}
                    for r in history
                ],
            }
        )

    active_count = sum(1 for c in cards if c["status"] == "active")
    repaired_count = sum(1 for c in cards if c["status"] == "repaired")
    relapsed_count = sum(1 for c in cards if c["status"] == "relapsed")
    pending_count = sum(1 for c in cards if c["status"] in ("repaired_pending_retest", "retest_due"))

    spoken_summary_en = (
        f"Knowledge DNA for {student.name}: {active_count} active, {pending_count} pending retest, "
        f"{repaired_count} repaired, {relapsed_count} relapsed. Total exam marks at stake: {total_marks_at_stake}."
    )
    spoken_summary_hi = (
        f"{student.name} का नॉलेज डीएनए: {active_count} सक्रिय, {pending_count} री-टेस्ट बाकी, "
        f"{repaired_count} सुधारे गए, {relapsed_count} फिर से हुए। कुल {total_marks_at_stake} परीक्षा अंक दांव पर हैं।"
    )

    return {
        "student": {
            "id": student.id,
            "name": student.name,
            "language": student.language,
            "mode": student.mode,
        },
        "summary": {
            "total": len(cards),
            "active": active_count,
            "pending_retest": pending_count,
            "repaired": repaired_count,
            "relapsed": relapsed_count,
            "total_marks_at_stake": total_marks_at_stake,
            "spoken_summary_en": spoken_summary_en,
            "spoken_summary_hi": spoken_summary_hi,
        },
        "cards": cards,
        "due_retests": due_retests,
        "all_rules": [
            {
                "bug_id": rule.id,
                "number": rule.number,
                "name_en": rule.name_en,
                "name_hi": rule.name_hi,
                "prerequisite_en": rule.prerequisite_en,
                "prerequisite_hi": rule.prerequisite_hi,
                "marks_at_stake": sum(l.marks for l in papers_by_bug.get(rule.id, [])),
                "status": next((c["status"] for c in cards if c["bug_id"] == rule.id), "not_tested"),
            }
            for rule in BUG_RULES
        ],
    }


@router.post("/retest/{bug_record_id}/answer")
def answer_retest(
    bug_record_id: str,
    payload: RetestAnswerRequest,
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Evaluate a delayed retest answer with SymPy (supports idempotent offline client_event_id)."""
    if payload.client_event_id:
        existing_rr = (
            db.query(RetestResult)
            .filter(RetestResult.client_event_id == payload.client_event_id)
            .first()
        )
        if existing_rr is not None:
            rec_existing = db.query(BugRecord).filter(BugRecord.id == existing_rr.bug_record_id).first()
            q_existing = db.query(Question).filter(Question.id == existing_rr.question_id).first()
            return {
                "passed": existing_rr.passed,
                "status": rec_existing.status if rec_existing else "repaired",
                "bug_record_id": existing_rr.bug_record_id,
                "bug_id": rec_existing.bug_id if rec_existing else "",
                "correct_answer": q_existing.correct_answer if q_existing else "",
                "repaired_at": rec_existing.repaired_at.isoformat() if (rec_existing and rec_existing.repaired_at) else None,
                "retest_result_id": existing_rr.id,
                "deduplicated": True,
            }

    rec = db.query(BugRecord).filter(BugRecord.id == bug_record_id).first()
    if rec is None:
        raise HTTPException(status_code=404, detail="BugRecord not found")
    enforce_student_access(rec.student_id, actor, db)

    q = db.query(Question).filter(Question.id == payload.question_id).first()
    if q is None:
        raise HTTPException(status_code=404, detail="Question not found")

    ans_time = None
    if payload.answered_at:
        try:
            ans_time = datetime.fromisoformat(payload.answered_at.replace("Z", "+00:00"))
        except Exception:
            ans_time = None

    passed, updated_rec, result = submit_retest_answer(db, rec, q, payload.answer, now=ans_time)
    if payload.client_event_id:
        result.client_event_id = payload.client_event_id
        db.commit()
    return {
        "passed": passed,
        "status": updated_rec.status,
        "bug_record_id": updated_rec.id,
        "bug_id": updated_rec.bug_id,
        "correct_answer": q.correct_answer,
        "repaired_at": updated_rec.repaired_at.isoformat() if updated_rec.repaired_at else None,
        "retest_result_id": result.id,
        "deduplicated": False,
    }


class JoinClassRequest(BaseModel):
    class_code: str


@router.get("/students/{student_id}/summary")
def get_student_summary(
    student_id: str,
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Return real student attempt statistics, recent checked homework/questions, and enrolled classes."""
    enforce_student_access(student_id, actor, db)
    student = db.query(Student).filter(Student.id == student_id).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    attempts = (
        db.query(Attempt)
        .filter(Attempt.student_id == student_id)
        .order_by(Attempt.created_at.desc())
        .all()
    )
    total = len(attempts)
    correct = sum(1 for a in attempts if a.is_correct)
    accuracy_pct = round((correct / total) * 100) if total else 0

    q_map = {q.id: q.text for q in db.query(Question).all()}
    recent = []
    for a in attempts[:8]:
        try:
            steps_list = json.loads(a.steps_json)
        except Exception:
            steps_list = []
        broken_idx = None
        if not a.is_correct and steps_list:
            broken_idx = locate_and_match(steps_list).broken_step_index
        recent.append(
            {
                "id": a.id,
                "question_id": a.question_id,
                "question_text": steps_list[0] if (a.question_id == "free-homework" and steps_list) else q_map.get(a.question_id, a.question_id),
                "is_correct": a.is_correct,
                "broken_step_index": broken_idx,
                "final_answer": a.final_answer,
                "created_at": a.created_at.isoformat() if a.created_at else None,
            }
        )

    enrollments = (
        db.query(Enrollment, SchoolClass)
        .join(SchoolClass, SchoolClass.id == Enrollment.class_id)
        .filter(Enrollment.student_id == student_id, SchoolClass.deleted_at.is_(None))
        .all()
    )
    enrolled_classes = [
        {
            "class_id": cls.id,
            "class_code": cls.class_code,
            "name": cls.name,
            "grade": cls.grade,
        }
        for _, cls in enrollments
    ]

    return {
        "student_id": student_id,
        "total_attempts": total,
        "correct_attempts": correct,
        "accuracy_pct": accuracy_pct,
        "recent_attempts": recent,
        "enrolled_classes": enrolled_classes,
    }


@router.post("/students/{student_id}/join-class")
def student_join_class_by_code(
    student_id: str,
    payload: JoinClassRequest,
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Connect an existing student profile directly to a teacher's classroom using its 6-char code."""
    enforce_student_access(student_id, actor, db)
    student = db.query(Student).filter(Student.id == student_id).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    code = payload.class_code.strip().upper()
    cls = db.query(SchoolClass).filter(SchoolClass.class_code == code, SchoolClass.deleted_at.is_(None)).first()
    if cls is None:
        raise HTTPException(status_code=404, detail=f"Classroom code '{code}' not found.")

    existing = (
        db.query(Enrollment)
        .filter(Enrollment.class_id == cls.id, Enrollment.student_id == student_id)
        .first()
    )
    if existing is None:
        db.add(Enrollment(class_id=cls.id, student_id=student_id))
        db.commit()

    return {
        "status": "joined",
        "class_id": cls.id,
        "class_code": cls.class_code,
        "name": cls.name,
        "grade": cls.grade,
    }


@router.post("/dev/skip-days")
def dev_skip_days(payload: SkipDaysRequest, db: Session = Depends(get_db)):
    """Demo-only endpoint: shift pending retest_due dates earlier by N days."""
    if not get_settings().demo_mode:
        raise HTTPException(status_code=403, detail="Demo helpers are disabled when DEMO_MODE=false.")
    updated = skip_days(db, payload.student_id, days=payload.days)
    return {
        "student_id": payload.student_id,
        "shifted_days": payload.days,
        "updated_records": [
            {
                "id": r.id,
                "bug_id": r.bug_id,
                "retest_due": r.retest_due.isoformat() if r.retest_due else None,
                "is_due": is_retest_due(r),
            }
            for r in updated
        ],
    }


@router.post("/dev/reset")
def dev_reset_demo(db: Session = Depends(get_db)):
    """Demo-only endpoint: one-click reset of database to seeded state."""
    if not get_settings().demo_mode:
        raise HTTPException(status_code=403, detail="Demo reset is disabled when DEMO_MODE=false.")
    counts = reset_db(db)
    return {"status": "reset_complete", "counts": counts}
