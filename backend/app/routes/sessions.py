"""Daily 10-minute practice sessions, 2-step hint ladder, auto-fix flow, 3/10/30 spaced retests, concept graph & preferences."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
import json
import random
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.auth import enforce_student_access, ensure_active_consent, get_optional_user
from app.config import get_settings
from app.db import get_db
from app.engine.bugs import BUG_BY_ID
from app.engine.concept_graph import (
    CONCEPT_BY_ID,
    CONCEPTS,
    prerequisite_chain,
    route_to_lowest_failing_prerequisite,
    validate_acyclic,
)
from app.engine.parser import parse_step, steps_equivalent
from app.engine.spoken_math import to_spoken
from app.engine.steps import locate_and_match
from app.engine.templates import (
    ALL_TEMPLATES,
    TEMPLATE_BY_ID,
    generate_variant,
    list_templates_for_bug,
    list_templates_for_concept,
)
from app.models import (
    BugRecord,
    Cohort,
    LessonRecord,
    PracticeItem,
    PracticeSession,
    RetestResult,
    RetestSchedule,
    UnmatchedCandidate,
    UsageCount,
    User,
)

router = APIRouter(prefix="/api", tags=["sessions-and-learning"])


class SessionAnswerRequest(BaseModel):
    steps_text: str = Field(min_length=1, max_length=2000)


class RedoAnswerRequest(BaseModel):
    student_answer: str = Field(min_length=1, max_length=250)


class ScheduleRetestAnswerRequest(BaseModel):
    answer: str = Field(min_length=1, max_length=250)
    client_event_id: str | None = None
    answered_at: str | None = None


class FoundationCheckRequest(BaseModel):
    target_concept_id: str
    answers: dict[str, str]  # concept_id -> answer_or_score ("pass" / "fail" / expression)


class PreferencesUpdateRequest(BaseModel):
    language: str | None = None
    dyslexia_font: bool | None = None
    line_spacing: str | None = None
    line_length: str | None = None
    high_contrast: bool | None = None
    reading_level: str | None = None
    voice_speed: float | None = None
    streaks_opt_in: bool | None = None


def _inc_usage(db: Session, metric_key: str, cohort_id: str | None = None) -> None:
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    row = (
        db.query(UsageCount)
        .filter(UsageCount.metric_date == today, UsageCount.metric_key == metric_key, UsageCount.cohort_id == cohort_id)
        .first()
    )
    if row is None:
        db.add(UsageCount(metric_date=today, metric_key=metric_key, cohort_id=cohort_id, count=1))
    else:
        row.count += 1


def _get_student_intervals(student: User, db: Session) -> tuple[list[int], bool]:
    if student.cohort_id:
        coh = db.query(Cohort).filter(Cohort.id == student.cohort_id).first()
        if coh:
            try:
                days = [int(x) for x in json.loads(coh.spacing_days_json)]
                return (days or [3, 10, 30]), bool(coh.auto_fix_enabled)
            except Exception:
                return [3, 10, 30], bool(coh.auto_fix_enabled)
    return [3, 10, 30], True


def _serialize_item(it: PracticeItem, lang: str = "en") -> dict[str, object]:
    hints = json.loads(it.hints_json or "[]")
    try:
        spoken_expr = to_spoken(it.expr, lang=lang)
    except Exception:
        spoken_expr = it.expr
    return {
        "id": it.id,
        "item_type": it.item_type,
        "bug_id": it.bug_id,
        "concept_id": it.concept_id,
        "prompt": it.prompt_hi if lang == "hi" else it.prompt_en,
        "prompt_en": it.prompt_en,
        "prompt_hi": it.prompt_hi,
        "expr": it.expr,
        "spoken_expr": spoken_expr,
        "hints_used": it.hints_used,
        "max_hints": len(hints),
        "is_correct": it.is_correct,
        "fix_opened": it.fix_opened,
        "redo_completed": it.redo_completed,
        "student_answer": it.student_answer,
    }


@router.get("/sessions/daily")
def get_or_create_daily_session(
    student_id: str = Query(...),
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Build or resume today's Daily 10-Minute Session: due retests -> targeted bugs -> new/foundation."""
    enforce_student_access(student_id, actor, db)
    student = db.query(User).filter(User.id == student_id, User.deleted_at.is_(None)).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found.")

    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    existing = (
        db.query(PracticeSession)
        .filter(
            PracticeSession.student_id == student_id,
            PracticeSession.session_date == today,
            PracticeSession.assigned_by_teacher_id.is_(None),
        )
        .order_by(PracticeSession.created_at.desc())
        .first()
    )

    if existing is not None:
        items = db.query(PracticeItem).filter(PracticeItem.session_id == existing.id).all()
        return {
            "session": {
                "id": existing.id,
                "title": existing.title,
                "status": existing.status,
                "session_date": existing.session_date,
                "completed_count": sum(1 for it in items if it.is_correct or it.redo_completed),
                "total_count": len(items),
            },
            "items": [_serialize_item(it, lang=student.language) for it in items],
        }

    now = datetime.now(timezone.utc)
    sess = PracticeSession(
        id=f"sess-{uuid.uuid4().hex[:10]}",
        student_id=student_id,
        cohort_id=student.cohort_id,
        session_date=today,
        status="active",
        title="Today's 10-Minute Plan" if student.language == "en" else "आज का 10-मिनट अभ्यास",
    )
    db.add(sess)
    db.flush()

    planned: list[tuple[str, dict[str, object]]] = []
    seen_exprs: set[str] = set()

    # 1. Due spaced retests first
    due_schedules = (
        db.query(RetestSchedule)
        .filter(
            RetestSchedule.student_id == student_id,
            RetestSchedule.completed_at.is_(None),
            RetestSchedule.due_at <= now,
        )
        .limit(2)
        .all()
    )
    for sched in due_schedules:
        tpls = list_templates_for_bug(sched.bug_id)
        if tpls:
            var = generate_variant(tpls[0], seed=random.randint(1, 9999), avoid_exprs=seen_exprs)
            seen_exprs.add(str(var["expr"]))
            planned.append(("retest", var))

    # 2. Targeted active / relapsed bug practice
    weak_bugs = (
        db.query(BugRecord)
        .filter(BugRecord.student_id == student_id, BugRecord.status.in_(("active", "relapsed")))
        .limit(2)
        .all()
    )
    for rec in weak_bugs:
        tpls = list_templates_for_bug(rec.bug_id)
        if tpls:
            chosen = random.choice(tpls)
            var = generate_variant(chosen, seed=random.randint(1, 9999), avoid_exprs=seen_exprs)
            seen_exprs.add(str(var["expr"]))
            planned.append(("targeted_bug", var))

    # 3. Fill up to 4 items with foundation / new work
    foundation_pool = [t for t in ALL_TEMPLATES if t.is_foundation]
    new_pool = [t for t in ALL_TEMPLATES if not t.is_foundation]
    if foundation_pool and len(planned) < 4:
        var = generate_variant(random.choice(foundation_pool), seed=random.randint(1, 9999), avoid_exprs=seen_exprs)
        seen_exprs.add(str(var["expr"]))
        planned.append(("foundation", var))

    while len(planned) < 4 and new_pool:
        var = generate_variant(random.choice(new_pool), seed=random.randint(1, 9999), avoid_exprs=seen_exprs)
        seen_exprs.add(str(var["expr"]))
        planned.append(("new_topic", var))

    item_rows: list[PracticeItem] = []
    for item_type, var in planned:
        it = PracticeItem(
            id=f"pi-{uuid.uuid4().hex[:10]}",
            session_id=sess.id,
            student_id=student_id,
            item_type=item_type,
            template_id=str(var["template_id"]),
            bug_id=str(var["bug_id"]) if var.get("bug_id") else None,
            concept_id=str(var["concept_id"]) if var.get("concept_id") else None,
            prompt_en=str(var["prompt_en"]),
            prompt_hi=str(var["prompt_hi"]),
            expr=str(var["expr"]),
            correct_answer=str(var["correct_answer"]),
            wrong_answers_json=json.dumps(var["wrong_answers"]),
            hints_json=json.dumps(var["hints"]),
        )
        db.add(it)
        item_rows.append(it)

    _inc_usage(db, "daily_session_opened", student.cohort_id)
    db.commit()
    return {
        "session": {
            "id": sess.id,
            "title": sess.title,
            "status": sess.status,
            "session_date": sess.session_date,
            "completed_count": 0,
            "total_count": len(item_rows),
        },
        "items": [_serialize_item(it, lang=student.language) for it in item_rows],
    }


@router.post("/sessions/{session_id}/items/{item_id}/hint")
def request_item_hint(
    session_id: str,
    item_id: str,
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Progressive 2-step Hint Ladder: Hint 1 -> Hint 2 -> Worked Solution (never permanently withheld)."""
    item = db.query(PracticeItem).filter(PracticeItem.id == item_id, PracticeItem.session_id == session_id).first()
    if item is None:
        raise HTTPException(status_code=404, detail="Session item not found.")
    enforce_student_access(item.student_id, actor, db)

    hints = json.loads(item.hints_json or "[]")
    # Never block worked solution after at least 1 real attempt; before any attempt stop at Hint 2
    had_attempt = item.student_answer is not None
    max_unlock = len(hints) if had_attempt else min(2, len(hints))
    idx = min(item.hints_used, max(0, max_unlock - 1))
    item.hints_used = min(len(hints), item.hints_used + 1)
    db.commit()
    return {
        "item_id": item.id,
        "hint_step": idx + 1,
        "hint_text": hints[idx] if hints else f"Correct target: {item.correct_answer}",
        "worked_unlocked": had_attempt and idx >= 2,
    }


@router.post("/sessions/{session_id}/items/{item_id}/answer")
def answer_session_item(
    session_id: str,
    item_id: str,
    payload: SessionAnswerRequest,
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Evaluate student working with SymPy; on wrong step, auto-trigger 60s fix + immediate twin redo."""
    item = db.query(PracticeItem).filter(PracticeItem.id == item_id, PracticeItem.session_id == session_id).first()
    if item is None:
        raise HTTPException(status_code=404, detail="Session item not found.")
    enforce_student_access(item.student_id, actor, db)
    ensure_active_consent(item.student_id, db)

    student = db.query(User).filter(User.id == item.student_id).first()
    lang = student.language if student else "en"

    raw_lines = [ln.strip() for ln in payload.steps_text.splitlines() if ln.strip()]
    if not raw_lines:
        raise HTTPException(status_code=400, detail="Enter at least one answer line.")

    last_line = raw_lines[-1]
    p_ans = parse_step(last_line, evaluate=False)
    p_cor = parse_step(item.correct_answer, evaluate=False)
    is_cor = bool(p_ans and p_cor and steps_equivalent(p_ans, p_cor))

    item.attempt_steps_json = json.dumps(raw_lines)
    item.student_answer = last_line
    item.is_correct = is_cor
    item.answered_at = datetime.now(timezone.utc)

    # Check step breakdown & matched rule on full lines (prepend item.expr if 1 line only)
    diag_lines = raw_lines if len(raw_lines) >= 2 else [item.expr, last_line]
    diag = locate_and_match(diag_lines)

    _, auto_fix_enabled = _get_student_intervals(student, db) if student else ([3, 10, 30], True)

    if is_cor:
        all_items = db.query(PracticeItem).filter(PracticeItem.session_id == session_id).all()
        if all(x.is_correct or x.redo_completed for x in all_items):
            sess = db.query(PracticeSession).filter(PracticeSession.id == session_id).first()
            if sess:
                sess.status = "completed"
                sess.completed_at = datetime.now(timezone.utc)
        db.commit()
        return {
            "is_correct": True,
            "correct_answer": item.correct_answer,
            "auto_fix": None,
            "redo_question": None,
        }

    # Wrong answer: auto-trigger fix inside practice flow (unless cohort research flag sets manual_help)
    matched_bug_id = diag.matching_bug_ids[0] if diag.matching_bug_ids else None
    if matched_bug_id and auto_fix_enabled:
        item.fix_opened = True
        _inc_usage(db, "auto_fix_opened", student.cohort_id if student else None)
        rule = BUG_BY_ID.get(matched_bug_id)
        lesson = (
            db.query(LessonRecord)
            .filter(LessonRecord.bug_id == matched_bug_id, LessonRecord.language == lang)
            .first()
        )
        # Ensure BugRecord exists
        rec = (
            db.query(BugRecord)
            .filter(BugRecord.student_id == item.student_id, BugRecord.bug_id == matched_bug_id)
            .first()
        )
        if rec is None:
            rec = BugRecord(
                id=f"br-{uuid.uuid4().hex[:10]}",
                student_id=item.student_id,
                bug_id=matched_bug_id,
                status="active",
                hits=1,
                applicable_count=1,
                evidence_attempt_ids="[]",
                found_at=datetime.now(timezone.utc),
            )
            db.add(rec)
        else:
            rec.hits += 1
            rec.applicable_count += 1

        # Generate an immediate Twin Redo variant for the same rule
        tpls = list_templates_for_bug(matched_bug_id)
        redo_var = generate_variant(
            tpls[0] if tpls else ALL_TEMPLATES[0],
            seed=random.randint(100, 99999),
            avoid_exprs={item.expr},
        )
        db.commit()

        return {
            "is_correct": False,
            "broken_step_index": diag.broken_step_index,
            "correct_answer": item.correct_answer,
            "matched_bug": {
                "bug_id": matched_bug_id,
                "name": rule.name_hi if (rule and lang == "hi") else (rule.name_en if rule else matched_bug_id),
                "proof_sentence": (
                    f"Step {(diag.broken_step_index or 0) + 1} matches '{rule.name_en if rule else matched_bug_id}'."
                    if lang == "en"
                    else f"चरण {(diag.broken_step_index or 0) + 1} नियम '{rule.name_hi if rule else matched_bug_id}' से मेल खाता है। (NEEDS REVIEW)"
                ),
            },
            "auto_fix": {
                "title": lesson.title if lesson else (rule.name_en if rule else ""),
                "body": lesson.body if lesson else (rule.prerequisite_en if rule else ""),
                "example": lesson.example if lesson else "",
                "review_badge": lesson.review_badge if lesson else "NEEDS REVIEW",
            },
            "redo_question": {
                "prompt": redo_var["prompt_hi"] if lang == "hi" else redo_var["prompt_en"],
                "expr": redo_var["expr"],
                "expected_answer": redo_var["correct_answer"],
            },
        }

    # Honest "no match" for unmatched/unverified wrong answers
    db.add(
        UnmatchedCandidate(
            id=f"um-{uuid.uuid4().hex[:10]}",
            attempt_id=f"sess-item-{item.id}",
            student_id=item.student_id,
            prev_line=diag.prev_line or item.expr,
            broken_line=diag.broken_line or last_line,
            suggested_rule_en="UNVERIFIED: No listed misconception rule matched cleanly.",
            suggested_rule_hi="असत्यापित: कोई सूचीबद्ध नियम मेल नहीं खाया। (NEEDS REVIEW)",
            review_status="pending",
        )
    ) if db.query(UnmatchedCandidate).filter(UnmatchedCandidate.id == item.id).first() is None else None
    db.commit()

    return {
        "is_correct": False,
        "broken_step_index": diag.broken_step_index,
        "correct_answer": item.correct_answer,
        "matched_bug": None,
        "honest_no_match": True,
        "message": (
            "No listed algebra rule matched this step — queued for teacher review. Try Hint 1 or compare against the target answer."
            if lang == "en"
            else "कोई सूचीबद्ध नियम मेल नहीं खाया — शिक्षक समीक्षा के लिए भेजा गया। (NEEDS REVIEW)"
        ),
        "auto_fix": None,
        "redo_question": None,
    }


@router.post("/sessions/{session_id}/items/{item_id}/redo")
def complete_item_redo(
    session_id: str,
    item_id: str,
    payload: RedoAnswerRequest,
    redo_expr: str = Query(...),
    bug_id: str = Query(...),
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Verify immediate twin redo via SymPy; marks bug repaired and schedules spaced retest (3/10/30d)."""
    item = db.query(PracticeItem).filter(PracticeItem.id == item_id, PracticeItem.session_id == session_id).first()
    if item is None:
        raise HTTPException(status_code=404, detail="Session item not found.")
    enforce_student_access(item.student_id, actor, db)

    student = db.query(User).filter(User.id == item.student_id).first()
    intervals, _ = _get_student_intervals(student, db) if student else ([3, 10, 30], True)

    from app.engine.templates import _solve_expected

    expected = _solve_expected(redo_expr)
    p_ans = parse_step(payload.student_answer, evaluate=False)
    p_cor = parse_step(expected, evaluate=False)
    passed = bool(p_ans and p_cor and steps_equivalent(p_ans, p_cor))

    if not passed:
        return {"passed": False, "expected_answer": expected, "scheduled_retest_days": None}

    item.redo_completed = True
    _inc_usage(db, "redo_completed", student.cohort_id if student else None)

    rec = (
        db.query(BugRecord)
        .filter(BugRecord.student_id == item.student_id, BugRecord.bug_id == bug_id)
        .first()
    )
    first_days = intervals[0] if intervals else 3
    now = datetime.now(timezone.utc)
    due_dt = now + timedelta(days=first_days)
    if rec is not None:
        rec.status = "repaired"
        rec.retest_due = due_dt
        rec.repaired_at = None
        db.add(
            RetestSchedule(
                id=f"rs-{uuid.uuid4().hex[:10]}",
                student_id=item.student_id,
                bug_record_id=rec.id,
                bug_id=bug_id,
                cohort_id=student.cohort_id if student else None,
                interval_index=0,
                intervals_json=json.dumps(intervals),
                due_at=due_dt,
                grace_until=due_dt + timedelta(hours=48),
            )
        )
    db.commit()
    return {"passed": True, "expected_answer": expected, "scheduled_retest_days": first_days, "due_at": due_dt.isoformat()}


@router.post("/retests/schedule/{schedule_id}/answer")
def answer_spaced_retest_schedule(
    schedule_id: str,
    payload: ScheduleRetestAnswerRequest,
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Idempotent spaced retest evaluation advancing 3d -> 10d -> 30d or resetting on relapse."""
    if payload.client_event_id:
        dup = db.query(RetestResult).filter(RetestResult.client_event_id == payload.client_event_id).first()
        if dup is not None:
            return {"deduplicated": True, "passed": dup.passed}

    sched = db.query(RetestSchedule).filter(RetestSchedule.id == schedule_id).first()
    if sched is None:
        raise HTTPException(status_code=404, detail="Retest schedule not found.")
    enforce_student_access(sched.student_id, actor, db)

    tpls = list_templates_for_bug(sched.bug_id)
    var = generate_variant(tpls[0] if tpls else ALL_TEMPLATES[0], seed=42)
    p_ans = parse_step(payload.answer, evaluate=False)
    p_cor = parse_step(str(var["correct_answer"]), evaluate=False)
    passed = bool(p_ans and p_cor and steps_equivalent(p_ans, p_cor))

    intervals = [int(x) for x in json.loads(sched.intervals_json or "[3, 10, 30]")]
    rec = db.query(BugRecord).filter(BugRecord.id == sched.bug_record_id).first()
    now = datetime.now(timezone.utc)
    if payload.answered_at:
        try:
            now = datetime.fromisoformat(payload.answered_at.replace("Z", "+00:00"))
        except Exception:
            pass

    if passed:
        next_idx = sched.interval_index + 1
        if next_idx < len(intervals):
            next_days = intervals[next_idx]
            sched.interval_index = next_idx
            sched.due_at = now + timedelta(days=next_days)
            sched.grace_until = sched.due_at + timedelta(hours=48)
            status_out = "scheduled_next_interval"
        else:
            sched.completed_at = now
            if rec:
                rec.status = "repaired"
                rec.repaired_at = now
                rec.retest_due = None
            status_out = "mastered"
    else:
        sched.interval_index = 0
        sched.relapsed_count += 1
        reset_days = intervals[0] if intervals else 3
        sched.due_at = now + timedelta(days=reset_days)
        sched.grace_until = sched.due_at + timedelta(hours=48)
        if rec:
            rec.status = "relapsed"
            rec.repaired_at = None
            rec.retest_due = sched.due_at
        status_out = "relapsed_reset"

    db.add(
        RetestResult(
            id=f"rr-{uuid.uuid4().hex[:10]}",
            bug_record_id=sched.bug_record_id,
            question_id="free-homework",
            client_event_id=payload.client_event_id,
            passed=passed,
            answered_at=now,
        )
    )
    db.commit()
    return {
        "deduplicated": False,
        "passed": passed,
        "schedule_status": status_out,
        "interval_index": sched.interval_index,
        "next_due_at": None if sched.completed_at else sched.due_at.isoformat(),
    }


@router.post("/dev/advance-schedule")
def dev_advance_schedule(student_id: str, days: int = 3, db: Session = Depends(get_db)):
    """Dev-only time-travel helper for spaced scheduler testing."""
    if not get_settings().demo_mode:
        raise HTTPException(status_code=403, detail="Dev helper disabled when DEMO_MODE=false.")
    rows = (
        db.query(RetestSchedule)
        .filter(RetestSchedule.student_id == student_id, RetestSchedule.completed_at.is_(None))
        .all()
    )
    for r in rows:
        r.due_at = r.due_at - timedelta(days=days)
        r.grace_until = r.grace_until - timedelta(days=days)
    db.commit()
    return {"shifted": len(rows), "days": days}


@router.get("/concepts")
def get_concept_graph():
    """Return validated acyclic Class 6-10 concept graph with 3-question mini-checks."""
    validate_acyclic()
    return {
        "acyclic": True,
        "concepts": [
            {
                "id": c.id,
                "grade": c.grade,
                "topic": c.topic,
                "title_en": c.title_en,
                "title_hi": c.title_hi,
                "prerequisites": list(c.prerequisites),
                "bug_ids": list(c.bug_ids),
                "mini_check": [{"expr": e, "answer": a} for e, a in c.mini_check],
                "template_count": len(list_templates_for_concept(c.id)),
            }
            for c in CONCEPTS
        ],
    }


@router.post("/concepts/diagnose-foundation")
def route_foundation_gap(payload: FoundationCheckRequest):
    """Route student to the lowest failing Class 6-8 prerequisite concept in the acyclic graph."""
    if payload.target_concept_id not in CONCEPT_BY_ID:
        raise HTTPException(status_code=404, detail="Unknown concept ID.")
    failing: set[str] = set()
    for cid, status in payload.answers.items():
        if status.strip().lower() in ("fail", "wrong", "false", "0"):
            failing.add(cid)
    lowest = route_to_lowest_failing_prerequisite(payload.target_concept_id, failing)
    chain = [n.id for n in prerequisite_chain(payload.target_concept_id)]
    return {
        "target_concept_id": payload.target_concept_id,
        "chain": chain,
        "recommended_foundation": {
            "id": lowest.id,
            "grade": lowest.grade,
            "title_en": lowest.title_en,
            "title_hi": lowest.title_hi,
            "mini_check": [{"expr": e, "answer": a} for e, a in lowest.mini_check],
        },
    }


@router.get("/students/{student_id}/preferences")
def get_preferences(
    student_id: str,
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    enforce_student_access(student_id, actor, db)
    u = db.query(User).filter(User.id == student_id, User.deleted_at.is_(None)).first()
    if u is None:
        raise HTTPException(status_code=404, detail="Student not found.")
    return {
        "student_id": u.id,
        "language": u.language,
        "dyslexia_font": u.dyslexia_font,
        "line_spacing": u.line_spacing,
        "line_length": u.line_length,
        "high_contrast": u.high_contrast,
        "reading_level": u.reading_level,
        "voice_speed": u.voice_speed,
        "streaks_opt_in": u.streaks_opt_in,
    }


@router.patch("/students/{student_id}/preferences")
def update_preferences(
    student_id: str,
    payload: PreferencesUpdateRequest,
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    enforce_student_access(student_id, actor, db)
    u = db.query(User).filter(User.id == student_id, User.deleted_at.is_(None)).first()
    if u is None:
        raise HTTPException(status_code=404, detail="Student not found.")
    if payload.language in ("en", "hi"):
        u.language = payload.language
    if payload.dyslexia_font is not None:
        u.dyslexia_font = payload.dyslexia_font
    if payload.line_spacing in ("normal", "relaxed", "wide"):
        u.line_spacing = payload.line_spacing
    if payload.line_length in ("standard", "narrow"):
        u.line_length = payload.line_length
    if payload.high_contrast is not None:
        u.high_contrast = payload.high_contrast
    if payload.reading_level in ("standard", "simple"):
        u.reading_level = payload.reading_level
    if payload.voice_speed is not None and 0.5 <= payload.voice_speed <= 2.0:
        u.voice_speed = payload.voice_speed
    if payload.streaks_opt_in is not None:
        u.streaks_opt_in = payload.streaks_opt_in
    db.commit()
    return {"status": "saved", "student_id": u.id}
