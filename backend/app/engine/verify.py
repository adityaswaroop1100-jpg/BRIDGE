"""SymPy-backed student verification engine."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
import json
import uuid

from sqlalchemy.orm import Session

from app.config import get_settings
from app.engine.bugs import BUG_BY_ID
from app.engine.steps import StepDiagnosis, locate_and_match, normalize_steps_with_question
from app.engine.twins import TwinQuestion, generate_twin_questions
from app.models import Attempt, BugRecord, Question, UnmatchedCandidate


@dataclass
class ProofObject:
    bug_id: str
    name_en: str
    name_hi: str
    prerequisite_en: str
    prerequisite_hi: str
    lesson_id: str
    hits: int
    applicable_count: int
    score: float
    evidence_attempt_ids: list[str]
    matching_steps: list[dict[str, object]]


@dataclass
class VerificationReport:
    student_id: str
    verified: list[ProofObject] = field(default_factory=list)
    needs_twins: bool = False
    twin_pair: tuple[str, str] | None = None
    twin_questions: list[TwinQuestion] = field(default_factory=list)
    unmatched_attempts: list[dict[str, object]] = field(default_factory=list)
    step_diagnoses: list[dict[str, object]] = field(default_factory=list)


def _offline_unverified_suggestion(prev_line: str | None, broken_line: str | None) -> tuple[str, str]:
    en = (
        f"Unverified pattern: step changed '{prev_line}' to '{broken_line}' in an unexpected way."
        if prev_line and broken_line
        else "Unverified mistake pattern not yet in the 15-rule library."
    )
    hi = (
        f"असत्यापित पैटर्न: छात्र ने '{prev_line}' को '{broken_line}' में अनपेक्षित रूप से बदला।"
        if prev_line and broken_line
        else "यह त्रुटि अभी 15 नियमों की लाइब्रेरी में सत्यापित नहीं है।"
    )
    return en, hi


def verify_student(
    db: Session,
    student_id: str,
    persist: bool = True,
    ai_suggester=None,
) -> VerificationReport:
    """Verify misconceptions across all wrong attempts for a student."""
    wrong_attempts = (
        db.query(Attempt)
        .filter(Attempt.student_id == student_id, Attempt.is_correct.is_(False))
        .order_by(Attempt.created_at.asc())
        .all()
    )

    hits_by_bug: dict[str, int] = {}
    applicable_by_bug: dict[str, int] = {}
    evidence_by_bug: dict[str, list[str]] = {}
    steps_by_bug: dict[str, list[dict[str, object]]] = {}
    unmatched: list[dict[str, object]] = []
    step_diagnoses: list[dict[str, object]] = []

    for att in wrong_attempts:
        try:
            lines = json.loads(att.steps_json)
        except Exception:
            lines = []

        q_obj = db.query(Question).filter(Question.id == att.question_id).first()
        if q_obj is not None:
            try:
                q_steps = json.loads(q_obj.solution_steps)
                if q_steps:
                    lines = normalize_steps_with_question(lines, q_steps[0])
            except Exception:
                pass

        diag: StepDiagnosis = locate_and_match(lines)
        step_diagnoses.append(
            {
                "attempt_id": att.id,
                "question_id": att.question_id,
                "steps": lines,
                "broken_step_index": diag.broken_step_index,
                "prev_line": diag.prev_line,
                "broken_line": diag.broken_line,
                "matching_bug_ids": diag.matching_bug_ids,
                "applicable_bug_ids": diag.applicable_bug_ids,
            }
        )

        for bug_id in diag.applicable_bug_ids:
            applicable_by_bug[bug_id] = applicable_by_bug.get(bug_id, 0) + 1

        for bug_id in diag.matching_bug_ids:
            hits_by_bug[bug_id] = hits_by_bug.get(bug_id, 0) + 1
            evidence_by_bug.setdefault(bug_id, []).append(att.id)
            steps_by_bug.setdefault(bug_id, []).append(
                {
                    "attempt_id": att.id,
                    "question_id": att.question_id,
                    "broken_step_index": diag.broken_step_index,
                    "prev_line": diag.prev_line,
                    "broken_line": diag.broken_line,
                }
            )

        if diag.broken_step_index is not None and not diag.matching_bug_ids:
            note_en, note_hi = (
                ai_suggester(lines, diag.broken_step_index)
                if ai_suggester is not None
                else _offline_unverified_suggestion(diag.prev_line, diag.broken_line)
            )
            unmatched.append(
                {
                    "attempt_id": att.id,
                    "question_id": att.question_id,
                    "broken_step_index": diag.broken_step_index,
                    "prev_line": diag.prev_line,
                    "broken_line": diag.broken_line,
                    "suggestion_en": note_en,
                    "suggestion_hi": note_hi,
                }
            )

    verified: list[ProofObject] = []
    for bug_id, hits in hits_by_bug.items():
        app_count = max(applicable_by_bug.get(bug_id, 0), hits)
        score = hits / app_count if app_count > 0 else 0.0
        if hits >= 2 and score >= 0.6:
            rule = BUG_BY_ID[bug_id]
            verified.append(
                ProofObject(
                    bug_id=bug_id,
                    name_en=rule.name_en,
                    name_hi=rule.name_hi,
                    prerequisite_en=rule.prerequisite_en,
                    prerequisite_hi=rule.prerequisite_hi,
                    lesson_id=rule.lesson_id,
                    hits=hits,
                    applicable_count=app_count,
                    score=round(score, 4),
                    evidence_attempt_ids=evidence_by_bug.get(bug_id, []),
                    matching_steps=steps_by_bug.get(bug_id, []),
                )
            )

    verified.sort(key=lambda p: (p.score, p.hits), reverse=True)

    needs_twins = False
    twin_pair: tuple[str, str] | None = None
    twin_questions: list[TwinQuestion] = []
    if len(verified) >= 2 and abs(verified[0].score - verified[1].score) <= 0.15:
        pair = (verified[0].bug_id, verified[1].bug_id)
        generated = generate_twin_questions(pair[0], pair[1], count=3)
        if generated:
            needs_twins = True
            twin_pair = pair
            twin_questions = generated

    if persist:
        now = datetime.now(timezone.utc)
        for proof in verified:
            existing = (
                db.query(BugRecord)
                .filter(BugRecord.student_id == student_id, BugRecord.bug_id == proof.bug_id)
                .first()
            )
            if existing is None:
                db.add(
                    BugRecord(
                        id=f"br-{uuid.uuid4().hex[:10]}",
                        student_id=student_id,
                        bug_id=proof.bug_id,
                        status="active",
                        hits=proof.hits,
                        applicable_count=proof.applicable_count,
                        evidence_attempt_ids=json.dumps(proof.evidence_attempt_ids),
                        found_at=now,
                    )
                )
            else:
                existing.hits = proof.hits
                existing.applicable_count = proof.applicable_count
                existing.evidence_attempt_ids = json.dumps(proof.evidence_attempt_ids)
                if existing.status == "unverified":
                    existing.status = "active"

        for um in unmatched:
            cand_bug_id = f"unverified_{um['attempt_id']}"
            existing_um = (
                db.query(BugRecord)
                .filter(BugRecord.student_id == student_id, BugRecord.bug_id == cand_bug_id)
                .first()
            )
            if existing_um is None:
                db.add(
                    BugRecord(
                        id=f"br-{uuid.uuid4().hex[:10]}",
                        student_id=student_id,
                        bug_id=cand_bug_id,
                        status="unverified",
                        hits=1,
                        applicable_count=1,
                        evidence_attempt_ids=json.dumps([um["attempt_id"]]),
                        unverified_note_en=str(um["suggestion_en"]),
                        unverified_note_hi=str(um["suggestion_hi"]),
                        found_at=now,
                    )
                )
            existing_cand = (
                db.query(UnmatchedCandidate)
                .filter(UnmatchedCandidate.attempt_id == str(um["attempt_id"]))
                .first()
            )
            if existing_cand is None:
                db.add(
                    UnmatchedCandidate(
                        id=f"uc-{uuid.uuid4().hex[:10]}",
                        attempt_id=str(um["attempt_id"]),
                        student_id=student_id,
                        prev_line=str(um["prev_line"] or ""),
                        broken_line=str(um["broken_line"] or ""),
                        suggested_rule_en=str(um["suggestion_en"]),
                        suggested_rule_hi=str(um["suggestion_hi"]),
                        review_status="pending",
                    )
                )
        db.commit()

    return VerificationReport(
        student_id=student_id,
        verified=verified,
        needs_twins=needs_twins,
        twin_pair=twin_pair,
        twin_questions=twin_questions,
        unmatched_attempts=unmatched,
        step_diagnoses=step_diagnoses,
    )
