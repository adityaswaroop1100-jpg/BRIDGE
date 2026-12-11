"""DPDP privacy notices, user data export/delete, guardian view, and content sources."""

from datetime import datetime, timezone
import json

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.auth import can_access_student, require_user
from app.config import get_settings
from app.db import get_db
from app.models import (
    Attempt,
    AuditLog,
    BugRecord,
    Consent,
    ContentSource,
    GuardianLink,
    RetestResult,
    User,
)

router = APIRouter(prefix="/api", tags=["privacy"])

_PRIVACY_NOTICES = {
    "en": {
        "review_badge": "NEEDS HUMAN REVIEW",
        "notice_version": "v1.0",
        "privacy_title": "Privacy Notice (Plain Language)",
        "privacy_body": (
            "BRIDGE collects only what is needed to check your algebra steps: a nickname, class code, "
            "preferred language, working steps, and practice progress. We do NOT collect phone numbers, "
            "home addresses, or personal photos. Notebook photos are processed in memory and discarded "
            "immediately after reading the maths lines. No ads or child profiling trackers are used. "
            "For students under 18, a parent, guardian, or school gives consent before learning data is stored."
        ),
        "terms_title": "Terms & Study-Aid Disclaimer",
        "terms_body": (
            "BRIDGE is a study aid for Class 9–10 algebra. It is not a school grade, exam certificate, or "
            "replacement for a teacher. Diagnosis explanations are checked with SymPy for the 15 listed rules "
            "and may report 'no match' when a mistake is outside that library."
        ),
        "rights_title": "Your Data Rights & Grievance Contact",
        "rights_body": (
            "Students, parents/guardians, or schools can view, export, withdraw consent, or request deletion "
            "of their data at any time."
        ),
    },
    "hi": {
        "review_badge": "NEEDS HUMAN REVIEW (मानव समीक्षा आवश्यक)",
        "notice_version": "v1.0",
        "privacy_title": "गोपनीयता सूचना (सरल भाषा में)",
        "privacy_body": (
            "BRIDGE केवल वही जानकारी रखता है जो आपके बीजगणित चरण जाँचने के लिए ज़रूरी है: एक उपनाम (nickname), "
            "कक्षा कोड, भाषा, हल के चरण और अभ्यास प्रगति। हम फ़ोन नंबर, घर का पता या व्यक्तिगत फ़ोटो नहीं लेते। "
            "कॉपी की फ़ोटो केवल चरण पढ़ने के लिए मेमोरी में प्रोसेस होती है और तुरंत हटा दी जाती है। "
            "इसमें कोई विज्ञापन या ट्रैकर नहीं है। 18 वर्ष से कम उम्र के छात्रों के लिए माता-पिता, अभिभावक या स्कूल की सहमति आवश्यक है।"
        ),
        "terms_title": "उपयोग की शर्तें और अस्वीकरण",
        "terms_body": (
            "BRIDGE कक्षा 9–10 बीजगणित के अभ्यास के लिए एक अध्ययन सहायक है। यह कोई परीक्षा अंक या शिक्षक का विकल्प नहीं है। "
            "निदान केवल 15 नियमों के लिए SymPy से जाँचा जाता है।"
        ),
        "rights_title": "डेटा अधिकार और शिकायत संपर्क",
        "rights_body": (
            "छात्र, अभिभावक या स्कूल कभी भी अपना डेटा देख सकते हैं, डाउनलोड (export) कर सकते हैं, सहमति वापस ले सकते हैं, "
            "या खाता व डेटा हटाने का अनुरोध कर सकते हैं।"
        ),
    },
}


@router.get("/privacy/notices")
def get_privacy_notices(lang: str = Query(default="en")):
    settings = get_settings()
    doc = _PRIVACY_NOTICES["hi" if lang == "hi" else "en"]
    return {**doc, "grievance_email": settings.grievance_email}


@router.get("/privacy/export/{user_id}")
def export_user_data(
    user_id: str,
    actor: User = Depends(require_user),
    db: Session = Depends(get_db),
):
    """Export all personal and learning records for a user (owner, linked guardian, or admin)."""
    if not can_access_student(actor, user_id, db) and actor.id != user_id:
        raise HTTPException(status_code=403, detail="Not authorized to export this user's data.")

    target = db.query(User).filter(User.id == user_id).first()
    if target is None:
        raise HTTPException(status_code=404, detail="User not found.")

    consents = db.query(Consent).filter(Consent.user_id == user_id).all()
    attempts = db.query(Attempt).filter(Attempt.student_id == user_id).all()
    bugs = db.query(BugRecord).filter(BugRecord.student_id == user_id).all()
    bug_ids = [b.id for b in bugs]
    retests = db.query(RetestResult).filter(RetestResult.bug_record_id.in_(bug_ids)).all() if bug_ids else []

    db.add(AuditLog(actor_id=actor.id, action="data_export", target=user_id))
    db.commit()

    return {
        "exported_at": datetime.now(timezone.utc).isoformat(),
        "user": {
            "id": target.id,
            "role": target.role,
            "name": target.name,
            "language": target.language,
            "mode": target.mode,
            "created_at": target.created_at.isoformat() if target.created_at else None,
        },
        "consents": [
            {
                "id": c.id,
                "given_by": c.given_by,
                "guardian_name": c.guardian_name,
                "notice_version": c.notice_version,
                "given_at": c.given_at.isoformat() if c.given_at else None,
                "withdrawn_at": c.withdrawn_at.isoformat() if c.withdrawn_at else None,
            }
            for c in consents
        ],
        "attempts": [
            {
                "id": a.id,
                "question_id": a.question_id,
                "input_type": a.input_type,
                "steps": json.loads(a.steps_json),
                "final_answer": a.final_answer,
                "is_correct": a.is_correct,
                "created_at": a.created_at.isoformat() if a.created_at else None,
            }
            for a in attempts
        ],
        "bug_records": [
            {
                "id": b.id,
                "bug_id": b.bug_id,
                "status": b.status,
                "hits": b.hits,
                "applicable_count": b.applicable_count,
            }
            for b in bugs
        ],
        "retest_results": [
            {"id": r.id, "bug_record_id": r.bug_record_id, "passed": r.passed}
            for r in retests
        ],
    }


@router.delete("/privacy/delete/{user_id}")
def delete_user_data(
    user_id: str,
    actor: User = Depends(require_user),
    db: Session = Depends(get_db),
):
    """Soft-delete user account immediately and strip personal identifiers (DPDP right to erasure)."""
    if actor.id != user_id and actor.role not in ("admin", "guardian"):
        raise HTTPException(status_code=403, detail="Not authorized to delete this user.")
    if actor.role == "guardian":
        link = (
            db.query(GuardianLink)
            .filter(GuardianLink.guardian_user_id == actor.id, GuardianLink.student_user_id == user_id)
            .first()
        )
        if link is None:
            raise HTTPException(status_code=403, detail="Guardian is not linked to this student.")

    target = db.query(User).filter(User.id == user_id).first()
    if target is None:
        raise HTTPException(status_code=404, detail="User not found.")

    target.deleted_at = datetime.now(timezone.utc)
    target.email = None
    target.name = "[deleted-user]"
    db.add(AuditLog(actor_id=actor.id, action="data_delete_requested", target=user_id))
    db.commit()
    return {"status": "soft_deleted", "user_id": user_id}


@router.get("/guardian/students")
def guardian_view_students(actor: User = Depends(require_user), db: Session = Depends(get_db)):
    """Return linked children, their DNA status, and consent history for a guardian."""
    if actor.role not in ("guardian", "admin"):
        raise HTTPException(status_code=403, detail="Guardian or admin role required.")
    links = db.query(GuardianLink).filter(GuardianLink.guardian_user_id == actor.id).all()
    children = []
    for lk in links:
        child = db.query(User).filter(User.id == lk.student_user_id, User.deleted_at.is_(None)).first()
        if child is None:
            continue
        bugs = db.query(BugRecord).filter(BugRecord.student_id == child.id).all()
        consents = db.query(Consent).filter(Consent.user_id == child.id).all()
        children.append(
            {
                "id": child.id,
                "name": child.name,
                "relationship": lk.relationship_label,
                "active_bugs": sum(1 for b in bugs if b.status == "active"),
                "repaired_bugs": sum(1 for b in bugs if b.status == "repaired"),
                "relapsed_bugs": sum(1 for b in bugs if b.status == "relapsed"),
                "consents": [
                    {
                        "id": c.id,
                        "given_by": c.given_by,
                        "notice_version": c.notice_version,
                        "withdrawn_at": c.withdrawn_at.isoformat() if c.withdrawn_at else None,
                    }
                    for c in consents
                ],
            }
        )
    return {"children": children}


@router.get("/content-sources")
def list_content_sources(db: Session = Depends(get_db)):
    """Return content rights & attribution registry (used by admin/content review)."""
    items = db.query(ContentSource).order_by(ContentSource.item_type.asc(), ContentSource.item_id.asc()).all()
    return {
        "sources": [
            {
                "id": s.id,
                "item_type": s.item_type,
                "item_id": s.item_id,
                "source_name": s.source_name,
                "licence_status": s.licence_status,
                "credit_text": s.credit_text,
            }
            for s in items
        ],
        "pending_count": sum(1 for s in items if s.licence_status != "approved"),
    }
