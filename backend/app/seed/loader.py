"""Database seeding and reset utilities for BRIDGE."""

import json
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from sqlalchemy.orm import Session

from app.config import get_settings
from app.engine.biology_visuals import BIOLOGY_STAR_VISUALS
from app.engine.bugs import BUG_RULES
from app.engine.chemistry_visuals import CHEMISTRY_STAR_VISUALS
from app.engine.physics_visuals import PHYSICS_STAR_VISUALS
from app.models import (
    Attempt,
    AuthCredential,
    BugDefinition,
    BugRecord,
    Consent,
    ContentSource,
    Enrollment,
    GuardianLink,
    LessonRecord,
    PastPaperLink,
    Question,
    RetestResult,
    SchoolClass,
    Student,
    VisualSpecRecord,
)

SEED_DIR = Path(__file__).resolve().parent

ALL_BUG_IDS = [
    "square_of_sum",
    "sign_not_flipped_on_transposition",
    "negative_not_distributed",
    "cancel_across_addition",
    "distribute_to_first_term_only",
    "add_unlike_terms",
    "coefficient_not_squared",
    "sqrt_of_sum",
    "divide_one_term_only",
    "zero_product_misuse",
    "negative_times_negative",
    "root_sign_flip",
    "quadratic_formula_b_sign",
    "exponents_multiplied_not_added",
    "fraction_add_across",
]


def _read_json(filename: str) -> Any:
    return json.loads((SEED_DIR / filename).read_text(encoding="utf-8"))


def load_lessons() -> list[dict[str, Any]]:
    """Return the 15 bilingual lessons from lessons.json."""
    return _read_json("lessons.json")


def ensure_visual_specs_seeded(db: Session) -> None:
    """Idempotently seed CBSE Class 10 VisualSpecs and remove the old V1 placeholder."""
    changed = False
    deleted_spec = db.query(VisualSpecRecord).filter(VisualSpecRecord.id == "v1-beam-balance-ref").delete()
    deleted_src = (
        db.query(ContentSource)
        .filter(ContentSource.item_type == "visual", ContentSource.item_id == "v1-beam-balance-ref")
        .delete()
    )
    if deleted_spec or deleted_src:
        changed = True

    for spec in [*CHEMISTRY_STAR_VISUALS, *BIOLOGY_STAR_VISUALS, *PHYSICS_STAR_VISUALS]:
        existing = db.query(VisualSpecRecord).filter(VisualSpecRecord.id == spec.id).first()
        if existing is None:
            db.add(
                VisualSpecRecord(
                    id=spec.id,
                    type=spec.type,
                    chapter_code=spec.chapter_code,
                    title_en=spec.title_en,
                    title_hi=spec.title_hi,
                    spec_json=spec.model_dump_json(),
                    source=spec.source,
                    licence=spec.licence,
                    status=spec.status,
                    reviewed_by=spec.reviewed_by,
                    has_unit_tests=spec.has_unit_tests,
                )
            )
            changed = True
        src = (
            db.query(ContentSource)
            .filter(ContentSource.item_type == "visual", ContentSource.item_id == spec.id)
            .first()
        )
        if src is None:
            db.add(
                ContentSource(
                    item_type="visual",
                    item_id=spec.id,
                    source_name=spec.source,
                    licence_status="pending_check",
                    credit_text=f"Original BRIDGE VisualSpec ({spec.chapter_code}, needs science-teacher review)",
                )
            )
            changed = True

    if changed:
        db.commit()


def seed_db(db: Session, force_demo: bool | None = None) -> dict[str, int]:
    """Populate database with curriculum & (in dev/demo mode) demo/class data.

    In production (DEMO_MODE=false), demo students and synthetic class data are NEVER inserted.
    """
    settings = get_settings()
    include_demo = settings.demo_mode if force_demo is None else force_demo

    if db.query(Question).first() is not None:
        ensure_visual_specs_seeded(db)
        return {
            "students": db.query(Student).filter(Student.role == "student", Student.deleted_at.is_(None)).count(),
            "questions": db.query(Question).count(),
            "attempts": db.query(Attempt).count(),
            "bug_records": db.query(BugRecord).count(),
            "past_paper_links": db.query(PastPaperLink).count(),
        }

    now = datetime.now(timezone.utc)

    # 0. Bug library definitions & bilingual lessons & content sources
    for rule in BUG_RULES:
        db.add(
            BugDefinition(
                id=rule.id,
                number=rule.number,
                name_en=rule.name_en,
                name_hi=rule.name_hi,
                prerequisite_en=rule.prerequisite_en,
                prerequisite_hi=rule.prerequisite_hi,
                lesson_id=rule.lesson_id,
                status="draft",
                version="1.0",
                reviewed_by=None,
            )
        )

    for les in load_lessons():
        src_id = f"src-{les['id']}"
        db.add(
            ContentSource(
                id=src_id,
                item_type="lesson",
                item_id=les["id"],
                source_name="BRIDGE Original Authoring (Seed)",
                licence_status="pending_check",
                credit_text="Original draft for BRIDGE MVP; pending human Hindi/pedagogy review.",
            )
        )
        for lang in ("en", "hi"):
            db.add(
                LessonRecord(
                    id=f"{les['id']}_{lang}",
                    bug_id=les["bug_id"],
                    language=lang,
                    title=les[f"title_{lang}"],
                    prerequisite=les[f"prerequisite_{lang}"],
                    body=les[f"body_{lang}"],
                    example=les[f"example_{lang}"],
                    status="draft",
                    review_badge="NEEDS REVIEW",
                    version="1.0",
                    source_id=src_id,
                )
            )

    # 1. Questions
    questions_data = _read_json("questions.json")
    for q in questions_data:
        q_src = f"src-{q['id']}"
        db.add(
            ContentSource(
                id=q_src,
                item_type="question",
                item_id=q["id"],
                source_name="NCERT-aligned Class 9-10 Algebra Practice",
                licence_status="approved",
                credit_text="Original practice item aligned with NCERT Class 9-10 Algebra.",
            )
        )
        db.add(
            Question(
                id=q["id"],
                topic=q["topic"],
                text=q["text"],
                text_hi=q.get("text_hi"),
                correct_answer=q["correct_answer"],
                solution_steps=json.dumps(q["solution_steps"], ensure_ascii=False),
                source_id=q_src,
            )
        )

    # 2. Past paper links
    papers_data = _read_json("past_papers.json")
    for p in papers_data:
        p_src = f"src-{p['id']}"
        db.add(
            ContentSource(
                id=p_src,
                item_type="past_paper",
                item_id=p["id"],
                source_name=p["paper"],
                licence_status="pending_check",
                credit_text=f"Reference metadata: {p['paper']} ({p['question_ref']}). Verify exam board reuse policy.",
            )
        )
        db.add(
            PastPaperLink(
                id=p["id"],
                bug_id=p["bug_id"],
                paper=p["paper"],
                question_ref=p["question_ref"],
                marks=p["marks"],
                source_id=p_src,
            )
        )

    # Register extra syllabus & video study cards in content_sources as pending_check (no invented licences)
    study_path = SEED_DIR / "study_materials.json"
    if study_path.exists():
        for sm in json.loads(study_path.read_text(encoding="utf-8")):
            db.add(
                ContentSource(
                    id=f"src-sm-{sm['id']}",
                    item_type="study_material",
                    item_id=sm["id"],
                    source_name=f"{sm.get('video_channel', 'External Video')} ({sm.get('chapter_en', '')})",
                    licence_status="pending_check",
                    credit_text="YouTube embed/link & study hook; human content-rights check pending (HT-06).",
                )
            )

    syl_path = SEED_DIR / "syllabus_cbse_icse.json"
    if syl_path.exists():
        for sec in json.loads(syl_path.read_text(encoding="utf-8")):
            for ch in sec.get("chapters", []):
                db.add(
                    ContentSource(
                        id=f"src-syl-{ch['id']}",
                        item_type="syllabus_chapter",
                        item_id=ch["id"],
                        source_name=f"{sec['board']} Class {sec['grade']} {sec['subject']} Ch {ch['no']}: {ch['title_en']}",
                        licence_status="pending_check",
                        credit_text="Summary study notes, PDF compendium & 5 practice questions; board reference check pending (HT-06).",
                    )
                )

    if not include_demo:
        ensure_visual_specs_seeded(db)
        db.commit()
        return {
            "students": db.query(Student).filter(Student.role == "student", Student.deleted_at.is_(None)).count(),
            "questions": db.query(Question).count(),
            "attempts": db.query(Attempt).count(),
            "bug_records": db.query(BugRecord).count(),
            "past_paper_links": db.query(PastPaperLink).count(),
        }

    # 3. Demo users (ONLY in DEMO_MODE=true / dev & staging)
    from argon2 import PasswordHasher

    ph = PasswordHasher()

    db.add(
        Student(
            id="demo-aarav",
            role="student",
            name="Aarav (Demo)",
            language="hi",
            mode="universal",
            is_demo=True,
        )
    )
    db.add(
        Student(
            id="demo-meera",
            role="student",
            name="Meera (Voice Demo)",
            language="en",
            mode="voice",
            is_demo=True,
        )
    )
    db.add(
        Student(
            id="demo-teacher",
            role="teacher",
            name="Demo Teacher",
            email="teacher@demo.bridge.local",
            language="hi",
            mode="universal",
            is_demo=True,
        )
    )
    db.add(
        Student(
            id="demo-guardian",
            role="guardian",
            name="Demo Guardian",
            email="guardian@demo.bridge.local",
            language="hi",
            mode="universal",
            is_demo=True,
        )
    )
    db.add(
        Student(
            id="demo-admin",
            role="admin",
            name="Demo Admin",
            email="admin@demo.bridge.local",
            language="en",
            mode="universal",
            is_demo=True,
        )
    )
    db.flush()

    # Demo credentials (6-digit PIN 123456 for demo students, demo password for demo teacher/admin)
    db.add(AuthCredential(user_id="demo-aarav", method="class_pin", secret_hash=ph.hash("123456")))
    db.add(AuthCredential(user_id="demo-meera", method="class_pin", secret_hash=ph.hash("123456")))
    db.add(AuthCredential(user_id="demo-teacher", method="password", secret_hash=ph.hash("DemoTeacher#2026")))
    db.add(AuthCredential(user_id="demo-guardian", method="password", secret_hash=ph.hash("DemoGuardian#2026")))
    db.add(AuthCredential(user_id="demo-admin", method="password", secret_hash=ph.hash("DemoAdmin#2026")))

    # Demo class + enrollments + guardian link + consents
    demo_cls = SchoolClass(
        id="cls-demo-9a",
        teacher_id="demo-teacher",
        name="Class 9-A Demo",
        class_code="BRDG9A",
        grade="Class 9",
    )
    db.add(demo_cls)
    db.flush()
    db.add(Enrollment(class_id=demo_cls.id, student_id="demo-aarav"))
    db.add(Enrollment(class_id=demo_cls.id, student_id="demo-meera"))
    db.add(GuardianLink(guardian_user_id="demo-guardian", student_user_id="demo-aarav", relationship_label="Mother"))
    db.add(Consent(user_id="demo-aarav", given_by="guardian", guardian_name="Demo Guardian", notice_version="v1.0"))
    db.add(Consent(user_id="demo-meera", given_by="school", guardian_name="Demo School", notice_version="v1.0"))

    # 4. Synthetic class of 40 students for the teacher heatmap
    for idx in range(1, 41):
        sid = f"class-{idx:02d}"
        lang = "hi" if idx % 3 != 0 else "en"
        mode = "voice" if idx % 10 == 0 else "universal"
        db.add(
            Student(
                id=sid,
                role="student",
                name=f"Learner {idx:02d}",
                language=lang,
                mode=mode,
                is_demo=False,
            )
        )
        db.add(Enrollment(class_id=demo_cls.id, student_id=sid))
        db.add(Consent(user_id=sid, given_by="school", guardian_name="Synthetic Pilot", notice_version="v1.0"))

    db.flush()

    # 5. Wrong attempts (45 total across the 15 bugs, including 5 for demo-aarav)
    attempts_data = _read_json("wrong_attempts.json")
    for idx, att in enumerate(attempts_data):
        db.add(
            Attempt(
                id=att["id"],
                student_id=att["student_id"],
                question_id=att["question_id"],
                input_type=att.get("input_type", "seed"),
                steps_json=json.dumps(att["steps"], ensure_ascii=False),
                final_answer=att["final_answer"],
                is_correct=att.get("is_correct", False),
                expected_bug_id=att.get("expected_bug_id"),
                created_at=now - timedelta(minutes=60 - idx),
            )
        )

    # 5b. Realistic solved practice attempts for demo-aarav (so Mistake Profile shows ~69% accuracy instead of 0%)
    demo_solved_samples = [
        ("q-1", ["3*(x + 2) = 15", "3*x + 6 = 15", "3*x = 9", "x = 3"], "x = 3"),
        ("q-2", ["(x + 3)^2", "x^2 + 6*x + 9"], "x^2 + 6*x + 9"),
        ("q-3", ["2*x - 5 = 11", "2*x = 16", "x = 8"], "x = 8"),
        ("q-4", ["4*(x - 2) = 12", "4*x - 8 = 12", "4*x = 20", "x = 5"], "x = 5"),
        ("q-5", ["(a - 5)^2", "a^2 - 10*a + 25"], "a^2 - 10*a + 25"),
        ("q-6", ["5*x + 7 = 22", "5*x = 15", "x = 3"], "x = 3"),
        ("q-7", ["(2*x)^2", "4*x^2"], "4*x^2"),
        ("q-8", ["x^2 - 9", "(x - 3)*(x + 3)"], "(x - 3)*(x + 3)"),
        ("q-9", ["3*x - 4 = 2*x + 5", "x = 9"], "x = 9"),
        ("q-10", ["-(x - 4) = 6", "-x + 4 = 6", "x = -2"], "x = -2"),
        ("q-11", ["2*(3*x + 1) = 14", "6*x + 2 = 14", "x = 2"], "x = 2"),
    ]
    for s_idx, (qid, steps, ans) in enumerate(demo_solved_samples):
        db.add(
            Attempt(
                id=f"att-demo-ok-{s_idx + 1}",
                student_id="demo-aarav",
                question_id=qid,
                input_type="practice",
                steps_json=json.dumps(steps, ensure_ascii=False),
                final_answer=ans,
                is_correct=True,
                expected_bug_id=None,
                created_at=now - timedelta(hours=24 - s_idx),
            )
        )

    # 6. Pre-loaded BugRecords for demo-aarav:
    #    - one repaired bug (distribute_to_first_term_only)
    #    - one relapsed bug (coefficient_not_squared)
    #    - one retest that is due (sign_not_flipped_on_transposition)
    repaired_record = BugRecord(
        id="br-demo-repaired",
        student_id="demo-aarav",
        bug_id="distribute_to_first_term_only",
        status="repaired",
        hits=2,
        applicable_count=2,
        evidence_attempt_ids=json.dumps([]),
        found_at=now - timedelta(days=8),
        retest_due=None,
        repaired_at=now - timedelta(days=5),
    )
    relapsed_record = BugRecord(
        id="br-demo-relapsed",
        student_id="demo-aarav",
        bug_id="coefficient_not_squared",
        status="relapsed",
        hits=2,
        applicable_count=3,
        evidence_attempt_ids=json.dumps([]),
        found_at=now - timedelta(days=6),
        retest_due=None,
        repaired_at=None,
    )
    due_retest_record = BugRecord(
        id="br-demo-due",
        student_id="demo-aarav",
        bug_id="sign_not_flipped_on_transposition",
        status="repaired",
        hits=3,
        applicable_count=3,
        evidence_attempt_ids=json.dumps([]),
        found_at=now - timedelta(days=4),
        retest_due=now - timedelta(hours=1),
        repaired_at=None,
    )
    db.add_all([repaired_record, relapsed_record, due_retest_record])
    db.flush()

    db.add(
        RetestResult(
            id="rr-demo-1",
            bug_record_id=repaired_record.id,
            question_id="q-bs-4",
            passed=True,
            answered_at=now - timedelta(days=5),
        )
    )
    db.add(
        RetestResult(
            id="rr-demo-2",
            bug_record_id=relapsed_record.id,
            question_id="q-bs-5",
            passed=False,
            answered_at=now - timedelta(days=1),
        )
    )

    # Give demo-meera an active bug record so Voice-First demo also has immediate context
    db.add(
        BugRecord(
            id="br-meera-active",
            student_id="demo-meera",
            bug_id="square_of_sum",
            status="active",
            hits=2,
            applicable_count=2,
            evidence_attempt_ids=json.dumps([]),
            found_at=now - timedelta(days=1),
        )
    )

    # 7. Synthetic class bug records for the 40 students (deterministic distribution)
    statuses = ["active", "active", "repaired", "relapsed"]
    for idx in range(1, 41):
        sid = f"class-{idx:02d}"
        primary_bug = ALL_BUG_IDS[(idx - 1) % len(ALL_BUG_IDS)]
        secondary_bug = ALL_BUG_IDS[(idx + 4) % len(ALL_BUG_IDS)]
        for offset, bug_id in enumerate([primary_bug, secondary_bug]):
            status = statuses[(idx + offset) % len(statuses)]
            db.add(
                BugRecord(
                    id=f"br-{sid}-{offset}",
                    student_id=sid,
                    bug_id=bug_id,
                    status=status,
                    hits=2 + (idx % 2),
                    applicable_count=3,
                    evidence_attempt_ids=json.dumps([]),
                    found_at=now - timedelta(days=3 + offset),
                    retest_due=(now + timedelta(days=2)) if status == "repaired" else None,
                    repaired_at=(now - timedelta(days=1)) if status == "repaired" else None,
                )
            )

    ensure_visual_specs_seeded(db)
    db.commit()

    return {
        "students": db.query(Student).filter(Student.role == "student", Student.deleted_at.is_(None)).count(),
        "questions": db.query(Question).count(),
        "attempts": db.query(Attempt).count(),
        "bug_records": db.query(BugRecord).count(),
        "past_paper_links": db.query(PastPaperLink).count(),
    }


def reset_db(db: Session) -> dict[str, int]:
    """Delete all rows and re-seed from scratch (dev/demo only)."""
    for model in (
        RetestResult,
        BugRecord,
        Attempt,
        Consent,
        GuardianLink,
        Enrollment,
        SchoolClass,
        AuthCredential,
        PastPaperLink,
        Question,
        LessonRecord,
        BugDefinition,
        VisualSpecRecord,
        ContentSource,
        Student,
    ):
        db.query(model).delete()
    db.commit()
    return seed_db(db)
