"""Feedback reports ('Report wrong diagnosis'), support tickets, unmatched review queue, and ops cost dashboard."""

from datetime import datetime, timezone
import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.ai.gemini import get_circuit_status
from app.auth import get_optional_user, require_roles
from app.config import get_settings
from app.db import get_db
from app.models import AICostEvent, AuditLog, FeedbackReport, SupportTicket, UnmatchedCandidate, User

router = APIRouter(prefix="/api", tags=["support-and-ops"])


class FeedbackCreateRequest(BaseModel):
    attempt_id: str | None = None
    bug_id: str | None = None
    report_type: str = "wrong_diagnosis"  # wrong_diagnosis | bad_translation | access_problem | bug | other
    note: str = Field(min_length=2, max_length=1000)


class SupportTicketRequest(BaseModel):
    contact_name: str = Field(min_length=1, max_length=120)
    category: str = "other"  # wrong_diagnosis | bad_translation | access_problem | bug | other
    message: str = Field(min_length=2, max_length=2000)


class ReviewDecisionRequest(BaseModel):
    decision: str  # approved | rejected


@router.post("/feedback")
def report_feedback(
    payload: FeedbackCreateRequest,
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Allow students/teachers to report a wrong diagnosis, bad translation, or access problem."""
    if actor is not None:
        uid = actor.id
    elif get_settings().demo_mode:
        fallback = db.query(User).filter(User.id == "demo-aarav").first() or db.query(User).first()
        if fallback is None:
            ticket = SupportTicket(
                id=str(uuid.uuid4()),
                user_id=None,
                contact_name="Guest Student",
                category=payload.report_type if payload.report_type in ("wrong_diagnosis", "bad_translation", "access_problem", "bug", "other") else "other",
                priority="high" if payload.report_type == "access_problem" else "normal",
                message=payload.note.strip(),
                status="open",
            )
            db.add(ticket)
            db.commit()
            return {"id": ticket.id, "status": ticket.status, "report_type": ticket.category}
        uid = fallback.id
    else:
        raise HTTPException(status_code=401, detail="Authentication required to submit feedback.")

    valid_types = ("wrong_diagnosis", "bad_translation", "access_problem", "bug", "other")
    rtype = payload.report_type if payload.report_type in valid_types else "other"

    report = FeedbackReport(
        id=str(uuid.uuid4()),
        user_id=uid,
        attempt_id=payload.attempt_id,
        bug_id=payload.bug_id,
        report_type=rtype,
        note=payload.note.strip(),
        status="open",
    )
    db.add(report)
    if rtype == "access_problem":
        db.add(
            SupportTicket(
                id=str(uuid.uuid4()),
                user_id=uid,
                contact_name=actor.name if actor else "Student",
                category="access_problem",
                priority="high",
                message=payload.note.strip(),
                status="open",
            )
        )
    db.add(AuditLog(actor_id=uid, action="feedback_submitted", target=rtype))
    db.commit()
    return {"id": report.id, "status": report.status, "report_type": rtype}


@router.post("/support/tickets")
def create_support_ticket(
    payload: SupportTicketRequest,
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    valid_cats = ("wrong_diagnosis", "bad_translation", "access_problem", "bug", "other")
    cat = payload.category if payload.category in valid_cats else "other"
    priority = "high" if cat == "access_problem" else "normal"
    ticket = SupportTicket(
        id=str(uuid.uuid4()),
        user_id=actor.id if actor else None,
        contact_name=payload.contact_name.strip(),
        category=cat,
        priority=priority,
        message=payload.message.strip(),
        status="open",
    )
    db.add(ticket)
    db.commit()
    return {"id": ticket.id, "priority": ticket.priority, "status": ticket.status}


@router.get("/admin/triage")
def admin_triage_queue(
    admin: User = Depends(require_roles("admin", "teacher")),
    db: Session = Depends(get_db),
):
    unmatched = (
        db.query(UnmatchedCandidate)
        .order_by(UnmatchedCandidate.created_at.desc())
        .limit(50)
        .all()
    )
    tickets = (
        db.query(SupportTicket)
        .order_by(SupportTicket.priority.asc(), SupportTicket.created_at.desc())
        .limit(50)
        .all()
    )
    feedback = (
        db.query(FeedbackReport)
        .order_by(FeedbackReport.created_at.desc())
        .limit(50)
        .all()
    )
    return {
        "unmatched_candidates": [
            {
                "id": u.id,
                "attempt_id": u.attempt_id,
                "prev_line": u.prev_line,
                "broken_line": u.broken_line,
                "suggested_rule_en": u.suggested_rule_en,
                "suggested_rule_hi": u.suggested_rule_hi,
                "review_status": u.review_status,
            }
            for u in unmatched
        ],
        "support_tickets": [
            {
                "id": t.id,
                "category": t.category,
                "priority": t.priority,
                "contact_name": t.contact_name,
                "message": t.message,
                "status": t.status,
            }
            for t in tickets
        ],
        "feedback_reports": [
            {
                "id": f.id,
                "report_type": f.report_type,
                "bug_id": f.bug_id,
                "note": f.note,
                "status": f.status,
            }
            for f in feedback
        ],
    }


@router.post("/admin/unmatched/{candidate_id}/decision")
def decide_unmatched(
    candidate_id: str,
    payload: ReviewDecisionRequest,
    admin: User = Depends(require_roles("admin", "teacher")),
    db: Session = Depends(get_db),
):
    if payload.decision not in ("approved", "rejected"):
        raise HTTPException(status_code=400, detail="decision must be approved or rejected")
    cand = db.query(UnmatchedCandidate).filter(UnmatchedCandidate.id == candidate_id).first()
    if cand is None:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    cand.review_status = payload.decision
    cand.reviewed_by = admin.id
    db.add(AuditLog(actor_id=admin.id, action=f"unmatched_{payload.decision}", target=candidate_id))
    db.commit()
    return {"id": cand.id, "review_status": cand.review_status}


@router.get("/ops/costs")
def ops_cost_dashboard(db: Session = Depends(get_db)):
    """Privacy-safe Gemini cost, spend cap, and circuit breaker telemetry."""
    settings = get_settings()
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    today_events = db.query(AICostEvent).filter(AICostEvent.created_at >= today_start).all()
    all_events = db.query(AICostEvent).all()

    today_spend = round(sum(e.estimated_cost_usd for e in today_events), 4)
    total_spend = round(sum(e.estimated_cost_usd for e in all_events), 4)
    active_students = max(db.query(User).filter(User.role == "student", User.deleted_at.is_(None)).count(), 1)
    live_calls = sum(1 for e in all_events if not e.cached)
    cached_calls = sum(1 for e in all_events if e.cached)

    return {
        "gemini_model": settings.gemini_model,
        "ai_enabled": settings.ai_enabled,
        "daily_spend_cap_usd": settings.gemini_daily_spend_cap_usd,
        "today_spend_usd": today_spend,
        "estimated_monthly_usd": round(today_spend * 30.0, 2),
        "cost_per_diagnosis_usd": round(total_spend / max(len(all_events), 1), 5),
        "cost_per_active_student_usd": round(total_spend / active_students, 5),
        "live_calls": live_calls,
        "cached_calls": cached_calls,
        "circuit_breaker": get_circuit_status(),
    }
