"""Delayed retest scheduling, skip-days demo helper, and retest evaluation."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
import json
import uuid

from sqlalchemy.orm import Session

from app.engine.parser import ParsedStep, parse_step, steps_equivalent
from app.models import BugRecord, Question, RetestResult


def _ensure_utc(dt: datetime | None) -> datetime | None:
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt


def schedule_retest(record: BugRecord, days: int = 3, now: datetime | None = None) -> BugRecord:
    """Mark a bug record as repaired (retest pending) due in `days` days."""
    current = now or datetime.now(timezone.utc)
    record.status = "repaired"
    record.retest_due = current + timedelta(days=days)
    record.repaired_at = None
    return record


def is_retest_due(record: BugRecord, now: datetime | None = None) -> bool:
    """Return True if the bug record has a retest due at or before `now`."""
    if record.retest_due is None or record.repaired_at is not None:
        return False
    current = now or datetime.now(timezone.utc)
    return _ensure_utc(record.retest_due) <= current


def skip_days(db: Session, student_id: str, days: int = 3) -> list[BugRecord]:
    """Demo helper: shift all pending retest_due timestamps earlier by `days` days."""
    records = (
        db.query(BugRecord)
        .filter(BugRecord.student_id == student_id, BugRecord.retest_due.isnot(None))
        .all()
    )
    delta = timedelta(days=days)
    for rec in records:
        if rec.retest_due is not None:
            rec.retest_due = _ensure_utc(rec.retest_due) - delta
    db.commit()
    for rec in records:
        db.refresh(rec)
    return records


def check_answer_correct(question: Question, student_answer: str) -> bool:
    """Use SymPy equivalence to check whether a student's retest answer is correct."""
    try:
        expected = parse_step(question.correct_answer, evaluate=False)
        actual = parse_step(student_answer, evaluate=False)
        return steps_equivalent(expected, actual)
    except Exception:
        return student_answer.strip().lower() == question.correct_answer.strip().lower()


def submit_retest_answer(
    db: Session,
    bug_record: BugRecord,
    question: Question,
    student_answer: str,
    now: datetime | None = None,
) -> tuple[bool, BugRecord, RetestResult]:
    """Evaluate a delayed retest answer: pass -> repaired, fail -> relapsed."""
    current = now or datetime.now(timezone.utc)
    passed = check_answer_correct(question, student_answer)

    result = RetestResult(
        id=f"rr-{uuid.uuid4().hex[:10]}",
        bug_record_id=bug_record.id,
        question_id=question.id,
        passed=passed,
        answered_at=current,
    )
    db.add(result)

    if passed:
        bug_record.status = "repaired"
        bug_record.repaired_at = current
        bug_record.retest_due = None
    else:
        bug_record.status = "relapsed"
        bug_record.repaired_at = None
        bug_record.retest_due = None

    db.commit()
    db.refresh(bug_record)
    db.refresh(result)
    return passed, bug_record, result
