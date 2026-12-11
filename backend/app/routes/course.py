"""Course Pathway API routes (Units 0-8, 49 skills + 4 mastery sets, 31-bug SymPy diagnosis, placement)."""

from __future__ import annotations

from datetime import datetime, timezone
import json
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.auth import enforce_student_access, ensure_active_consent, get_optional_user
from app.config import get_settings
from app.db import get_db
from app.engine.course import (
    CORE_SKILLS_COUNT,
    COURSE_OUTCOMES,
    COURSE_SKILL_BY_CODE,
    COURSE_SKILLS,
    COURSE_UNITS,
    MASTERY_SETS_COUNT,
    PLACEMENT_ITEMS,
    SYLLABUS_MAPPING,
    TERM_BRIDGE,
    check_skill_answer,
    evaluate_placement,
)
from app.engine.course_bugs import (
    list_all_course_bugs,
    match_course_bugs,
)
from app.models import Attempt, BugRecord, Question, User

router = APIRouter(prefix="/api/course", tags=["course-pathway"])


class SkillCheckRequest(BaseModel):
    student_id: str | None = None
    problem_idx: int = Field(ge=0, le=2, default=0)
    steps_text: str = Field(min_length=1, max_length=2000)


class PlacementRequest(BaseModel):
    student_id: str | None = None
    answers: dict[str, str] = Field(default_factory=dict)


def _student_progress_map(db: Session, student_id: str | None) -> tuple[dict[str, str], bool]:
    """Compute per-skill status ('not_started' | 'in_progress' | 'mastered') and whether Unit 0 is unlocked."""
    if not student_id:
        return {}, False
    attempts = (
        db.query(Attempt)
        .filter(Attempt.student_id == student_id)
        .order_by(Attempt.created_at.desc())
        .limit(200)
        .all()
    )
    skill_hits: dict[str, list[bool]] = {}
    unlock_unit_0 = False
    for att in attempts:
        try:
            meta = json.loads(att.steps_json)
        except Exception:
            meta = {}
        if isinstance(meta, dict):
            sc = meta.get("skill_code")
            if sc:
                skill_hits.setdefault(sc, []).append(bool(att.is_correct))
                if not att.is_correct and str(sc).startswith("F"):
                    unlock_unit_0 = True
            if meta.get("unlock_unit_0"):
                unlock_unit_0 = True

    bugs = db.query(BugRecord).filter(BugRecord.student_id == student_id, BugRecord.status == "active").all()
    if any(b.bug_id in {"bug_integer_sign", "bug_fraction_add", "bug_bodmas", "bug_power_as_mul"} for b in bugs):
        unlock_unit_0 = True

    statuses: dict[str, str] = {}
    for code, hits in skill_hits.items():
        if hits and sum(1 for h in hits[:3] if h) >= 2:
            statuses[code] = "mastered"
        else:
            statuses[code] = "in_progress"
    return statuses, unlock_unit_0


@router.get("/pathway")
def get_course_pathway(
    student_id: str | None = Query(default=None),
    lang: str = Query(default="en"),
    show_foundations: bool = Query(default=False),
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    settings = get_settings()
    if student_id:
        enforce_student_access(current_user, student_id, settings)

    statuses, unlocked_from_history = _student_progress_map(db, student_id)
    unit0_visible = bool(show_foundations or unlocked_from_history)

    units_out = []
    for u in COURSE_UNITS:
        if u.hidden_until_needed and not unit0_visible:
            continue
        unit_skills = [
            {
                "code": s.code,
                "unit_id": s.unit_id,
                "title": s.title_hi if lang == "hi" else s.title_en,
                "title_en": s.title_en,
                "title_hi": s.title_hi,
                "can_do": s.can_do_hi if lang == "hi" else s.can_do_en,
                "prerequisites": list(s.prerequisites),
                "bug_codes": list(s.bug_codes),
                "verify_syllabus": s.verify_syllabus,
                "is_mastery_set": s.is_mastery_set,
                "status": statuses.get(s.code, "not_started"),
            }
            for s in COURSE_SKILLS
            if s.unit_id == u.id
        ]
        units_out.append(
            {
                "id": u.id,
                "code": u.code,
                "title": u.title_hi if lang == "hi" else u.title_en,
                "title_en": u.title_en,
                "title_hi": u.title_hi,
                "summary": u.summary_hi if lang == "hi" else u.summary_en,
                "hidden_until_needed": u.hidden_until_needed,
                "skills": unit_skills,
            }
        )

    mastered_count = sum(1 for s in COURSE_SKILLS if statuses.get(s.code) == "mastered")

    all_bugs = list_all_course_bugs()

    return {
        "core_skills_count": CORE_SKILLS_COUNT,
        "mastery_sets_count": MASTERY_SETS_COUNT,
        "total_bugs_count": len(all_bugs),
        "unit_0_unlocked": unit0_visible,
        "mastered_count": mastered_count,
        "outcomes": [
            {
                "id": c.id,
                "title": c.title_hi if lang == "hi" else c.title_en,
                "description": c.description_hi if lang == "hi" else c.description_en,
                "units": list(c.units),
            }
            for c in COURSE_OUTCOMES
        ],
        "units": units_out,
        "term_bridge": TERM_BRIDGE,
        "syllabus_mapping": list(SYLLABUS_MAPPING),
        "placement_items": list(PLACEMENT_ITEMS),
    }


@router.get("/bugs")
def list_course_bugs():
    bugs = list_all_course_bugs()
    return {
        "total": len(bugs),
        "bugs": bugs,
    }


@router.get("/skills/{code}")
def get_course_skill(code: str, lang: str = Query(default="en")):
    skill = COURSE_SKILL_BY_CODE.get(code.upper())
    if not skill:
        raise HTTPException(status_code=404, detail=f"Skill {code} not found")

    return {
        "code": skill.code,
        "unit_id": skill.unit_id,
        "title": skill.title_hi if lang == "hi" else skill.title_en,
        "title_en": skill.title_en,
        "title_hi": skill.title_hi,
        "can_do": skill.can_do_hi if lang == "hi" else skill.can_do_en,
        "prerequisites": list(skill.prerequisites),
        "bug_codes": list(skill.bug_codes),
        "verify_syllabus": skill.verify_syllabus,
        "is_mastery_set": skill.is_mastery_set,
        "lesson_en": skill.lesson_en,
        "lesson_hi": skill.lesson_hi,
        "term_bridge": [TERM_BRIDGE[k] for k in skill.term_bridge_keys if k in TERM_BRIDGE],
        "worked_example": skill.worked_example,
        "faded_example": skill.faded_example,
        "problems": [
            {
                "id": p.id,
                "prompt": p.prompt_hi if lang == "hi" else p.prompt_en,
                "prompt_en": p.prompt_en,
                "prompt_hi": p.prompt_hi,
                "expr": p.expr,
                "hints": list(p.hints),
                "spoken_en": p.spoken_en,
                "spoken_hi": p.spoken_hi,
            }
            for p in skill.problems
        ],
    }


def _ensure_course_question(db: Session) -> str:
    q = db.query(Question).filter(Question.id == "free-homework").first()
    if q:
        return q.id
    q = db.query(Question).filter(Question.id == "course-practice").first()
    if q:
        return q.id
    q = Question(
        id="course-practice",
        topic="course_pathway",
        text="BRIDGE Course Pathway Practice",
        text_hi="BRIDGE पाठ्यक्रम अभ्यास (NEEDS REVIEW)",
        correct_answer="0",
        solution_steps="[]",
        language="bilingual",
    )
    db.add(q)
    db.commit()
    return q.id


@router.post("/skills/{code}/check")
def check_course_skill(
    code: str,
    payload: SkillCheckRequest,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    skill = COURSE_SKILL_BY_CODE.get(code.upper())
    if not skill:
        raise HTTPException(status_code=404, detail=f"Skill {code} not found")

    settings = get_settings()
    student_id = payload.student_id or (current_user.id if current_user else None)
    if student_id:
        enforce_student_access(current_user, student_id, settings)
        ensure_active_consent(db, student_id)

    problem = skill.problems[payload.problem_idx]
    lines = [ln.strip() for ln in payload.steps_text.splitlines() if ln.strip()]
    if not lines:
        raise HTTPException(status_code=422, detail="Enter at least one step or final answer")

    final_line = lines[-1]
    is_correct = check_skill_answer(final_line, problem.expected_answer)

    matched_bugs: list[dict[str, Any]] = []
    if not is_correct:
        prev_line = lines[-2] if len(lines) >= 2 else problem.expr
        matched_bugs = match_course_bugs(prev_line, final_line, skill.bug_codes)
        if not matched_bugs:
            # Also scan all 31 bugs in case student made a general prerequisite slip
            matched_bugs = match_course_bugs(prev_line, final_line)

    prerequisite_route: str | None = None
    if matched_bugs:
        prerequisite_route = matched_bugs[0].get("prerequisite_skill") or (
            skill.prerequisites[0] if skill.prerequisites else None
        )
    elif not is_correct and skill.prerequisites:
        prerequisite_route = skill.prerequisites[0]

    # Persist attempt & bug record if student_id is present
    if student_id:
        qid = _ensure_course_question(db)
        attempt = Attempt(
            student_id=student_id,
            question_id=qid,
            input_type="typed",
            steps_json=json.dumps({"skill_code": skill.code, "problem_id": problem.id, "lines": lines}),
            final_answer=final_line[:200],
            is_correct=is_correct,
            expected_bug_id=matched_bugs[0]["id"] if matched_bugs else None,
        )
        db.add(attempt)
        db.flush()

        for b in matched_bugs[:1]:
            rec = (
                db.query(BugRecord)
                .filter(BugRecord.student_id == student_id, BugRecord.bug_id == b["id"])
                .first()
            )
            if rec:
                rec.hits += 1
                rec.applicable_count += 1
                if rec.status == "repaired":
                    rec.status = "relapsed"
                else:
                    rec.status = "active"
            else:
                rec = BugRecord(
                    student_id=student_id,
                    bug_id=b["id"],
                    status="active",
                    hits=1,
                    applicable_count=1,
                    evidence_attempt_ids=json.dumps([attempt.id]),
                    found_at=datetime.now(timezone.utc),
                )
                db.add(rec)
        db.commit()

    return {
        "skill_code": skill.code,
        "problem_id": problem.id,
        "is_correct": is_correct,
        "expected_answer": problem.expected_answer if not is_correct else final_line,
        "matched_bugs": matched_bugs,
        "prerequisite_route": prerequisite_route,
        "unlock_unit_0": bool(prerequisite_route and prerequisite_route.startswith("F")),
    }


@router.post("/placement")
def run_course_placement(
    payload: PlacementRequest,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    settings = get_settings()
    student_id = payload.student_id or (current_user.id if current_user else None)
    if student_id:
        enforce_student_access(current_user, student_id, settings)
        ensure_active_consent(db, student_id)

    result = evaluate_placement(payload.answers)
    if student_id:
        qid = _ensure_course_question(db)
        attempt = Attempt(
            student_id=student_id,
            question_id=qid,
            input_type="typed",
            steps_json=json.dumps({"placement": True, "unlock_unit_0": result["unlock_unit_0"]}),
            final_answer=f"{result['score']}/{result['total']}",
            is_correct=result["score"] == result["total"],
        )
        db.add(attempt)
        db.commit()

    return result
