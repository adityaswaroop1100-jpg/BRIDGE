"""Teacher class heatmap and evidence summary route."""

import json
from pathlib import Path

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import enforce_roles_in_prod
from app.db import get_db
from app.engine.bugs import BUG_RULES
from app.engine.steps import locate_and_match
from app.models import BugRecord, Enrollment, PastPaperLink, SchoolClass, Student, User

router = APIRouter(prefix="/api/teacher", tags=["teacher"])

WRONG_ATTEMPTS_SEED = Path(__file__).resolve().parent.parent / "seed" / "wrong_attempts.json"


@router.get("/heatmap")
def teacher_heatmap(
    actor: User | None = Depends(enforce_roles_in_prod("teacher", "admin")),
    db: Session = Depends(get_db),
):
    """Aggregate active, repaired, and relapsed misconception counts (scoped to actor's classes for teachers)."""
    if actor is not None and actor.role == "teacher":
        students = (
            db.query(Student)
            .join(Enrollment, Enrollment.student_id == Student.id)
            .join(SchoolClass, SchoolClass.id == Enrollment.class_id)
            .filter(SchoolClass.teacher_id == actor.id, SchoolClass.deleted_at.is_(None), Student.deleted_at.is_(None))
            .all()
        )
        student_ids = [s.id for s in students]
        records = db.query(BugRecord).filter(BugRecord.student_id.in_(student_ids)).all() if student_ids else []
    else:
        students = db.query(Student).filter(Student.role == "student", Student.deleted_at.is_(None)).all()
        records = db.query(BugRecord).all()
    total_students = len(students)
    paper_links = db.query(PastPaperLink).all()

    marks_by_bug: dict[str, int] = {}
    for link in paper_links:
        marks_by_bug[link.bug_id] = marks_by_bug.get(link.bug_id, 0) + link.marks

    stats_by_bug: dict[str, dict[str, int]] = {
        rule.id: {"active": 0, "repaired": 0, "relapsed": 0, "total": 0}
        for rule in BUG_RULES
    }
    unverified_count = 0

    for rec in records:
        if rec.status == "unverified" or rec.bug_id not in stats_by_bug:
            unverified_count += 1
            continue
        bucket = stats_by_bug[rec.bug_id]
        if rec.status in ("active", "repaired", "relapsed"):
            bucket[rec.status] += 1
        bucket["total"] += 1

    rows = []
    for rule in BUG_RULES:
        st = stats_by_bug[rule.id]
        affected = st["active"] + st["relapsed"]
        rows.append(
            {
                "bug_id": rule.id,
                "number": rule.number,
                "name_en": rule.name_en,
                "name_hi": rule.name_hi,
                "active": st["active"],
                "repaired": st["repaired"],
                "relapsed": st["relapsed"],
                "total_records": st["total"],
                "needs_attention_count": affected,
                "affected_pct": round((affected / total_students) * 100, 1) if total_students else 0.0,
                "marks_at_stake": marks_by_bug.get(rule.id, 0),
            }
        )

    rows.sort(key=lambda r: (r["needs_attention_count"], r["marks_at_stake"]), reverse=True)

    # Compute live engine benchmark on the seeded 45 labelled wrong attempts
    seed_attempts = json.loads(WRONG_ATTEMPTS_SEED.read_text(encoding="utf-8"))
    bench_matched = 0
    for att in seed_attempts:
        diag = locate_and_match(att["steps"])
        if diag.broken_step_index is not None and att["expected_bug_id"] in diag.matching_bug_ids:
            bench_matched += 1

    total_active = sum(r["active"] for r in rows)
    total_repaired = sum(r["repaired"] for r in rows)
    total_relapsed = sum(r["relapsed"] for r in rows)
    total_marks = sum(r["marks_at_stake"] for r in rows)

    return {
        "total_students": total_students,
        "unverified_candidates": unverified_count,
        "bugs": rows,
        "evidence": {
            "library_rules": len(BUG_RULES),
            "benchmark_total": len(seed_attempts),
            "benchmark_matched": bench_matched,
            "benchmark_accuracy_pct": round((bench_matched / len(seed_attempts)) * 100, 1)
            if seed_attempts
            else 0.0,
            "class_active": total_active,
            "class_repaired": total_repaired,
            "class_relapsed": total_relapsed,
            "total_past_paper_marks": total_marks,
        },
    }
