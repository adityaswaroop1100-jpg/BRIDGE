"""Teacher assignments/worksheets PDF, Content CMS with review/licence gate, Guardian summaries/reminders & Research exports."""

from __future__ import annotations

import csv
from datetime import datetime, timedelta, timezone
import hashlib
import io
import json
import secrets
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import Response, StreamingResponse
from fpdf import FPDF
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.auth import require_roles, require_user
from app.db import get_db
from app.engine.bugs import BUG_BY_ID, BUG_RULES
from app.engine.pdf_notes import pdf_safe
from app.engine.templates import ALL_TEMPLATES, TEMPLATE_BY_ID, generate_variant, list_templates_for_bug
from app.engine.visual_spec import VisualSpec, validate_visual_spec
from app.models import (
    Attempt,
    BugDefinition,
    BugRecord,
    Cohort,
    Consent,
    ContentReview,
    ContentSource,
    Enrollment,
    ExperimentFlag,
    GuardianLink,
    GuardianSummary,
    LessonRecord,
    PracticeItem,
    PracticeSession,
    ReminderPreference,
    RetestResult,
    SchoolClass,
    UsageCount,
    User,
    VisualSpecRecord,
    Worksheet,
)

router = APIRouter(prefix="/api", tags=["teacher-cms-guardian-research"])


# ---------------------------------------------------------------------------
# M5: Teacher Assignments, Attention List, 5-Min Reteach Plan & Printable Worksheets PDF
# ---------------------------------------------------------------------------

class AssignPracticeRequest(BaseModel):
    title: str = Field(default="Assigned Algebra Practice", max_length=180)
    bug_ids: list[str] = Field(min_length=1, max_length=6)


class WorksheetCreateRequest(BaseModel):
    title: str = Field(default="Class Algebra Worksheet", max_length=180)
    bug_ids: list[str] = Field(min_length=1, max_length=5)
    language: str = "en"
    large_print: bool = False


@router.post("/classes/{class_id}/assign")
def assign_class_practice(
    class_id: str,
    payload: AssignPracticeRequest,
    teacher: User = Depends(require_roles("teacher", "admin")),
    db: Session = Depends(get_db),
):
    cls = db.query(SchoolClass).filter(SchoolClass.id == class_id, SchoolClass.deleted_at.is_(None)).first()
    if cls is None or (teacher.role != "admin" and cls.teacher_id != teacher.id):
        raise HTTPException(status_code=403, detail="Not authorized for this classroom.")

    student_ids = [e.student_id for e in db.query(Enrollment).filter(Enrollment.class_id == cls.id).all()]
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    created_sessions = 0
    for sid in student_ids:
        sess = PracticeSession(
            id=f"asgn-{uuid.uuid4().hex[:10]}",
            student_id=sid,
            session_date=today,
            status="active",
            assigned_by_teacher_id=teacher.id,
            title=payload.title,
        )
        db.add(sess)
        db.flush()
        for bid in payload.bug_ids:
            tpls = list_templates_for_bug(bid)
            if not tpls:
                continue
            var = generate_variant(tpls[0])
            db.add(
                PracticeItem(
                    id=f"pi-{uuid.uuid4().hex[:10]}",
                    session_id=sess.id,
                    student_id=sid,
                    item_type="assignment",
                    template_id=str(var["template_id"]),
                    bug_id=bid,
                    concept_id=str(var["concept_id"]),
                    prompt_en=str(var["prompt_en"]),
                    prompt_hi=str(var["prompt_hi"]),
                    expr=str(var["expr"]),
                    correct_answer=str(var["correct_answer"]),
                    wrong_answers_json=json.dumps(var["wrong_answers"]),
                    hints_json=json.dumps(var["hints"]),
                )
            )
        created_sessions += 1
    db.commit()
    return {"status": "assigned", "class_id": cls.id, "students_assigned": created_sessions}


@router.get("/classes/{class_id}/attention")
def class_attention_and_reteach(
    class_id: str,
    teacher: User = Depends(require_roles("teacher", "admin")),
    db: Session = Depends(get_db),
):
    cls = db.query(SchoolClass).filter(SchoolClass.id == class_id, SchoolClass.deleted_at.is_(None)).first()
    if cls is None or (teacher.role != "admin" and cls.teacher_id != teacher.id):
        raise HTTPException(status_code=403, detail="Not authorized for this classroom.")

    students = (
        db.query(User)
        .join(Enrollment, Enrollment.student_id == User.id)
        .filter(Enrollment.class_id == cls.id, User.deleted_at.is_(None))
        .all()
    )
    cutoff = datetime.now(timezone.utc) - timedelta(days=7)
    attention = []
    bug_counts: dict[str, int] = {}

    for st in students:
        relapsed = db.query(BugRecord).filter(BugRecord.student_id == st.id, BugRecord.status == "relapsed").all()
        recent_att = db.query(Attempt).filter(Attempt.student_id == st.id, Attempt.created_at >= cutoff).count()
        for r in db.query(BugRecord).filter(BugRecord.student_id == st.id, BugRecord.status.in_(("active", "relapsed"))).all():
            bug_counts[r.bug_id] = bug_counts.get(r.bug_id, 0) + 1
        if relapsed or recent_att == 0:
            attention.append(
                {
                    "student_id": st.id,
                    "name": st.name,
                    "reason": "Relapsed rule(s)" if relapsed else "Inactive > 7 days",
                    "relapsed_bugs": [r.bug_id for r in relapsed],
                }
            )

    top_bug = max(bug_counts, key=lambda k: bug_counts[k]) if bug_counts else "square_of_sum"
    lesson = db.query(LessonRecord).filter(LessonRecord.bug_id == top_bug, LessonRecord.language == "en").first()
    rule = BUG_BY_ID.get(top_bug)
    reteach_plan = {
        "bug_id": top_bug,
        "bug_name": rule.name_en if rule else top_bug,
        "lesson_status": lesson.status if lesson else "draft",
        "activity_5min": (
            f"1. Write board example ({rule.example if rule else ''}) vs common error ({rule.example_wrong if rule else ''}). "
            f"2. Ask class to spot which line broke ({lesson.prerequisite if lesson else ''}). "
            f"3. Work 2 quick board variations aloud together."
        ),
    }
    return {"class_id": cls.id, "students_needing_attention": attention, "reteach_plan": reteach_plan}


@router.post("/classes/{class_id}/worksheets")
def create_worksheet(
    class_id: str,
    payload: WorksheetCreateRequest,
    teacher: User = Depends(require_roles("teacher", "admin")),
    db: Session = Depends(get_db),
):
    cls = db.query(SchoolClass).filter(SchoolClass.id == class_id, SchoolClass.deleted_at.is_(None)).first()
    if cls is None or (teacher.role != "admin" and cls.teacher_id != teacher.id):
        raise HTTPException(status_code=403, detail="Not authorized for this classroom.")

    items = []
    for bid in payload.bug_ids:
        for t in list_templates_for_bug(bid)[:2]:
            var = generate_variant(t)
            items.append(
                {
                    "bug_id": bid,
                    "prompt": var["prompt_hi"] if payload.language == "hi" else var["prompt_en"],
                    "expr": var["expr"],
                    "answer_key": var["correct_answer"],  # SymPy-verified!
                }
            )
    ws = Worksheet(
        id=f"ws-{uuid.uuid4().hex[:10]}",
        teacher_id=teacher.id,
        class_id=cls.id,
        title=payload.title,
        language=payload.language if payload.language in ("en", "hi") else "en",
        large_print=payload.large_print,
        items_json=json.dumps(items),
    )
    db.add(ws)
    db.commit()
    return {"id": ws.id, "title": ws.title, "item_count": len(items), "pdf_url": f"/api/worksheets/{ws.id}.pdf"}


@router.get("/worksheets/{worksheet_id}.pdf")
def download_worksheet_pdf(
    worksheet_id: str,
    teacher: User = Depends(require_roles("teacher", "admin")),
    db: Session = Depends(get_db),
):
    ws = db.query(Worksheet).filter(Worksheet.id == worksheet_id).first()
    if ws is None or (teacher.role != "admin" and ws.teacher_id != teacher.id):
        raise HTTPException(status_code=404, detail="Worksheet not found.")

    items = json.loads(ws.items_json or "[]")
    pdf = FPDF()
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.add_page()
    font_size = 14 if ws.large_print else 10
    pdf.set_font("Helvetica", "B", 16 if ws.large_print else 13)
    pdf.cell(0, 9, pdf_safe(f"{ws.title} ({'Large Print' if ws.large_print else 'Standard'})"), ln=1)
    if ws.language == "hi":
        pdf.set_font("Helvetica", "I", 9)
        pdf.cell(0, 6, "Notice: Hindi text marked NEEDS REVIEW until human reviewer approval.", ln=1)
    pdf.ln(4)

    pdf.set_font("Helvetica", "", font_size)
    for idx, it in enumerate(items, start=1):
        pdf.multi_cell(pdf.epw, 7 if ws.large_print else 5.5, pdf_safe(f"Q{idx}. {it['prompt']}   (Expression: {it['expr']})"))
        pdf.ln(6 if ws.large_print else 4)

    pdf.add_page()
    pdf.set_font("Helvetica", "B", 14)
    pdf.cell(0, 8, "SymPy-Verified Answer Key (Teacher Copy)", ln=1)
    pdf.ln(3)
    pdf.set_font("Helvetica", "", font_size)
    for idx, it in enumerate(items, start=1):
        pdf.multi_cell(pdf.epw, 6, pdf_safe(f"Q{idx}. {it['expr']}  ==>  {it['answer_key']}"))

    return Response(
        content=bytes(pdf.output()),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="worksheet_{ws.id}.pdf"'},
    )


# ---------------------------------------------------------------------------
# M6: Content CMS (Publish blocked unless named reviewer AND cleared source!)
# ---------------------------------------------------------------------------

class CmsPublishRequest(BaseModel):
    item_type: str  # bug | lesson | template | concept
    item_id: str
    target_status: str  # draft | reviewed | live
    reviewer_name: str = ""
    notes: str = ""


@router.get("/cms/items")
def list_cms_items(
    _admin: User = Depends(require_roles("admin", "teacher")),
    db: Session = Depends(get_db),
):
    bugs = db.query(BugDefinition).order_by(BugDefinition.number.asc()).all()
    lessons = db.query(LessonRecord).all()
    visuals = db.query(VisualSpecRecord).order_by(VisualSpecRecord.chapter_code.asc()).all()
    sources = {s.item_id: s.licence_status for s in db.query(ContentSource).all()}
    return {
        "bugs": [
            {"id": b.id, "number": b.number, "name_en": b.name_en, "status": b.status, "reviewed_by": b.reviewed_by}
            for b in bugs
        ],
        "lessons": [
            {
                "id": l.id,
                "bug_id": l.bug_id,
                "language": l.language,
                "title": l.title,
                "status": l.status,
                "review_badge": l.review_badge,
                "reviewed_by": l.reviewed_by,
                "licence_status": sources.get(l.id.rsplit("_", 1)[0], "pending_check"),
            }
            for l in lessons
        ],
        "visuals": [
            {
                "id": v.id,
                "type": v.type,
                "chapter_code": v.chapter_code,
                "title_en": v.title_en,
                "title_hi": v.title_hi,
                "status": v.status,
                "reviewed_by": v.reviewed_by,
                "has_unit_tests": v.has_unit_tests,
                "source": v.source,
                "licence": v.licence,
                "licence_status": sources.get(v.id, "pending_check"),
            }
            for v in visuals
        ],
        "templates_count": len(ALL_TEMPLATES),
    }


@router.post("/cms/publish")
def cms_publish_item(
    payload: CmsPublishRequest,
    _admin: User = Depends(require_roles("admin", "teacher")),
    db: Session = Depends(get_db),
):
    """Transition CMS content status; blocks LIVE publish if reviewer OR approved source is missing."""
    if payload.target_status not in ("draft", "reviewed", "live"):
        raise HTTPException(status_code=400, detail="Invalid status.")

    reviewer = payload.reviewer_name.strip()
    if payload.target_status in ("reviewed", "live") and not reviewer:
        raise HTTPException(status_code=400, detail="Publishing blocked: named reviewer sign-off is required.")

    base_id = (
        payload.item_id[:-3]
        if payload.item_id.endswith(("_en", "_hi"))
        else payload.item_id
    )
    src = db.query(ContentSource).filter(ContentSource.item_id.in_([payload.item_id, base_id])).first()
    if payload.target_status == "live" and (src is None or src.licence_status != "approved"):
        raise HTTPException(
            status_code=400,
            detail="Publishing blocked: content_sources entry must exist with licence_status='approved' before going live.",
        )

    now = datetime.now(timezone.utc)
    if payload.item_type == "bug":
        row = db.query(BugDefinition).filter(BugDefinition.id == payload.item_id).first()
        if not row:
            raise HTTPException(status_code=404, detail="Bug not found.")
        row.status = payload.target_status
        row.reviewed_by = reviewer or row.reviewed_by
        row.reviewed_at = now
    elif payload.item_type == "lesson":
        row = db.query(LessonRecord).filter(LessonRecord.id == payload.item_id).first()
        if not row:
            raise HTTPException(status_code=404, detail="Lesson not found.")
        row.status = payload.target_status
        row.reviewed_by = reviewer or row.reviewed_by
        row.reviewed_at = now
        if payload.target_status in ("reviewed", "live"):
            row.review_badge = f"REVIEWED BY {reviewer}"
    elif payload.item_type == "visual":
        row = db.query(VisualSpecRecord).filter(VisualSpecRecord.id == payload.item_id).first()
        if not row:
            raise HTTPException(status_code=404, detail="VisualSpec not found.")
        spec = VisualSpec.model_validate_json(row.spec_json)
        spec.status = payload.target_status  # type: ignore[assignment]
        spec.reviewed_by = reviewer or row.reviewed_by
        if src and src.licence_status == "approved" and spec.licence == "pending_check":
            spec.licence = "approved_verified"
        errs = validate_visual_spec(spec, target_status=payload.target_status)
        if errs:
            raise HTTPException(status_code=400, detail="; ".join(errs))
        row.status = payload.target_status
        row.reviewed_by = spec.reviewed_by
        row.reviewed_at = now
        row.licence = spec.licence
        row.spec_json = spec.model_dump_json()
        row.updated_at = now
    else:
        raise HTTPException(status_code=400, detail="Unsupported CMS item_type.")

    db.add(
        ContentReview(
            item_type=payload.item_type,
            item_id=payload.item_id,
            reviewer_name=reviewer or "system",
            decision="approved" if payload.target_status != "draft" else "draft",
            notes=payload.notes,
        )
    )
    db.commit()
    return {"status": payload.target_status, "item_id": payload.item_id, "reviewed_by": reviewer}


# ---------------------------------------------------------------------------
# M7: Guardian Weekly Summary & Opt-In Reminder Engine (No hard-coded keys)
# ---------------------------------------------------------------------------

class ReminderSubscribeRequest(BaseModel):
    student_id: str
    channel: str = "email"  # webpush | email | sms | whatsapp
    quiet_start_hour: int = 21
    quiet_end_hour: int = 7
    max_per_week: int = 3


class ReminderChannelAdapter:
    """Abstract reminder sender preserving zero hardcoded provider credentials."""

    def deliver(self, channel: str, student_id: str, message: str) -> dict[str, str]:
        return {"channel": channel, "status": "queued_dry_run", "note": "Configure provider webhook env outside repo"}


_CHANNEL_ADAPTER = ReminderChannelAdapter()


@router.get("/guardian/summary/{student_id}")
def generate_guardian_weekly_summary(
    student_id: str,
    actor: User = Depends(require_user),
    db: Session = Depends(get_db),
):
    """Gentle bilingual summary for guardian or student preview: practice & repaired counts only (no rankings/guilt)."""
    if actor.id != student_id and actor.role not in ("guardian", "admin"):
        raise HTTPException(status_code=403, detail="Guardian role or student owner required.")
    if actor.role == "guardian":
        link = db.query(GuardianLink).filter(GuardianLink.guardian_user_id == actor.id, GuardianLink.student_user_id == student_id).first()
        if link is None:
            raise HTTPException(status_code=403, detail="Not linked to this student.")

    st = db.query(User).filter(User.id == student_id, User.deleted_at.is_(None)).first()
    if st is None:
        raise HTTPException(status_code=404, detail="Student not found.")

    att_count = db.query(Attempt).filter(Attempt.student_id == student_id).count()
    repaired = db.query(BugRecord).filter(BugRecord.student_id == student_id, BugRecord.status == "repaired").count()
    now = datetime.now(timezone.utc)
    start = (now - timedelta(days=7)).strftime("%Y-%m-%d")
    end = now.strftime("%Y-%m-%d")
    summary_en = f"{st.name} checked {att_count} algebra solution(s) recently and strengthened {repaired} core rule(s). Encourage 10 calm minutes of practice together."
    summary_hi = f"{st.name} ने हाल में {att_count} हल जाँचे और {repaired} नियम मज़बूत किए। (NEEDS REVIEW)"

    token = secrets.token_urlsafe(16)
    rec = GuardianSummary(
        guardian_user_id=actor.id,
        student_id=student_id,
        period_start=start,
        period_end=end,
        summary_en=summary_en,
        summary_hi=summary_hi,
        opt_in_token=token,
    )
    db.add(rec)
    db.commit()
    return {
        "summary_id": rec.id,
        "summary_en": summary_en,
        "summary_hi": summary_hi,
        "unsubscribe_url": f"/api/guardian/unsubscribe/{token}",
    }


@router.post("/guardian/unsubscribe/{token}")
def unsubscribe_guardian_summary(token: str, db: Session = Depends(get_db)):
    row = db.query(GuardianSummary).filter(GuardianSummary.opt_in_token == token).first()
    if row is None:
        raise HTTPException(status_code=404, detail="Token not found.")
    row.unsubscribed_at = datetime.now(timezone.utc)
    db.commit()
    return {"status": "unsubscribed"}


@router.post("/reminders/subscribe")
def subscribe_reminders(
    payload: ReminderSubscribeRequest,
    actor: User = Depends(require_user),
    db: Session = Depends(get_db),
):
    consent = (
        db.query(Consent)
        .filter(Consent.user_id == payload.student_id, Consent.withdrawn_at.is_(None))
        .first()
    )
    if consent is None:
        raise HTTPException(status_code=403, detail="Cannot enable reminders without an active Consent record.")

    opt_out = secrets.token_urlsafe(16)
    pref = ReminderPreference(
        user_id=actor.id,
        student_id=payload.student_id,
        channel=payload.channel if payload.channel in ("webpush", "email", "sms", "whatsapp") else "email",
        consent_id=consent.id,
        quiet_start_hour=payload.quiet_start_hour,
        quiet_end_hour=payload.quiet_end_hour,
        max_per_week=max(1, min(payload.max_per_week, 5)),
        opt_out_token=opt_out,
        active=True,
    )
    db.add(pref)
    db.commit()
    return {"id": pref.id, "opt_out_url": f"/api/reminders/opt-out/{opt_out}"}


@router.post("/reminders/send/{pref_id}")
def dispatch_reminder_if_allowed(
    pref_id: str,
    local_hour: int = Query(default=16, ge=0, le=23),
    db: Session = Depends(get_db),
):
    """Send reminder through abstract adapter respecting consent, quiet hours, and weekly cap."""
    pref = db.query(ReminderPreference).filter(ReminderPreference.id == pref_id, ReminderPreference.active.is_(True)).first()
    if pref is None:
        raise HTTPException(status_code=404, detail="Active reminder preference not found.")
    consent = db.query(Consent).filter(Consent.id == pref.consent_id, Consent.withdrawn_at.is_(None)).first()
    if consent is None:
        return {"sent": False, "reason": "consent_missing_or_withdrawn"}
    # Quiet hours check (e.g. 21:00..07:00)
    in_quiet = (
        (local_hour >= pref.quiet_start_hour or local_hour < pref.quiet_end_hour)
        if pref.quiet_start_hour > pref.quiet_end_hour
        else (pref.quiet_start_hour <= local_hour < pref.quiet_end_hour)
    )
    if in_quiet:
        return {"sent": False, "reason": "quiet_hours"}
    if pref.sent_this_week >= pref.max_per_week:
        return {"sent": False, "reason": "frequency_cap_reached"}

    res = _CHANNEL_ADAPTER.deliver(pref.channel, pref.student_id, "Time for a quick 10-minute algebra refresh in BRIDGE.")
    pref.sent_this_week += 1
    pref.last_sent_at = datetime.now(timezone.utc)
    db.commit()
    return {"sent": True, "delivery": res}


# ---------------------------------------------------------------------------
# M9: Research Mode (Cohorts, Experiment Flags, Anonymised Export & Privacy-Safe Counts)
# ---------------------------------------------------------------------------

class CohortCreateRequest(BaseModel):
    name: str
    spacing_days: list[int] = [3, 10, 30]
    auto_fix_enabled: bool = True
    student_ids: list[str] = []


@router.post("/research/cohorts")
def create_research_cohort(
    payload: CohortCreateRequest,
    _admin: User = Depends(require_roles("admin", "teacher")),
    db: Session = Depends(get_db),
):
    coh = Cohort(
        id=f"coh-{uuid.uuid4().hex[:8]}",
        name=payload.name,
        spacing_days_json=json.dumps(payload.spacing_days),
        auto_fix_enabled=payload.auto_fix_enabled,
    )
    db.add(coh)
    db.flush()
    db.add(ExperimentFlag(cohort_id=coh.id, flag_key="auto_fix_enabled", flag_value=str(payload.auto_fix_enabled).lower()))
    for sid in payload.student_ids:
        st = db.query(User).filter(User.id == sid).first()
        if st:
            st.cohort_id = coh.id
    db.commit()
    return {"cohort_id": coh.id, "spacing_days": payload.spacing_days, "auto_fix_enabled": payload.auto_fix_enabled}


@router.get("/research/export.csv")
def export_anonymised_research_csv(
    cohort_id: str | None = None,
    _admin: User = Depends(require_roles("admin", "teacher")),
    db: Session = Depends(get_db),
):
    """Export consented anonymised CSV with ZERO names, emails, or free text."""
    students_q = db.query(User).filter(User.role == "student", User.deleted_at.is_(None))
    if cohort_id:
        students_q = students_q.filter(User.cohort_id == cohort_id)
    students = students_q.all()

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["anon_student_hash", "cohort_id", "attempts_total", "attempts_correct", "bugs_repaired", "retests_passed"])

    for st in students:
        has_consent = (
            db.query(Consent).filter(Consent.user_id == st.id, Consent.withdrawn_at.is_(None)).first()
            is not None
        )
        if not has_consent:
            continue
        anon_hash = hashlib.sha256(f"bridge-research::{st.id}".encode("utf-8")).hexdigest()[:16]
        atts = db.query(Attempt).filter(Attempt.student_id == st.id).all()
        bugs_rep = db.query(BugRecord).filter(BugRecord.student_id == st.id, BugRecord.status == "repaired").count()
        retest_ok = (
            db.query(RetestResult)
            .join(BugRecord, BugRecord.id == RetestResult.bug_record_id)
            .filter(BugRecord.student_id == st.id, RetestResult.passed.is_(True))
            .count()
        )
        writer.writerow([anon_hash, st.cohort_id or "none", len(atts), sum(1 for a in atts if a.is_correct), bugs_rep, retest_ok])

    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="bridge_research_anonymised.csv"'},
    )


@router.get("/research/usage")
def get_privacy_safe_usage_counts(
    _admin: User = Depends(require_roles("admin", "teacher")),
    db: Session = Depends(get_db),
):
    rows = db.query(UsageCount).order_by(UsageCount.metric_date.desc()).all()
    return {
        "metrics": [
            {"date": r.metric_date, "key": r.metric_key, "cohort_id": r.cohort_id, "count": r.count}
            for r in rows
        ]
    }
