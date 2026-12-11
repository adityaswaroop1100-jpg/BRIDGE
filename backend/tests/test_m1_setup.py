"""Milestone 1 tests: DB initialization, seed data integrity, and health route."""

from datetime import datetime, timezone
import json

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db import Base, get_db
from app.main import app
from app.models import Attempt, BugRecord, PastPaperLink, Question, RetestResult, Student
from app.seed.loader import ALL_BUG_IDS, load_lessons, reset_db, seed_db


def _make_test_client():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
        future=True,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, future=True)
    Base.metadata.create_all(bind=engine)

    db = TestingSessionLocal()
    seed_db(db)
    db.close()

    def override_get_db():
        session = TestingSessionLocal()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app), TestingSessionLocal


def test_health_route():
    client, _ = _make_test_client()
    try:
        resp = client.get("/api/health")
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "ok"
        assert data["database"] == "connected"
        assert data["counts"]["students"] == 42  # 2 demo + 40 synthetic class
        assert data["counts"]["questions"] >= 15
        assert data["counts"]["attempts"] >= 40
        assert data["counts"]["past_paper_links"] >= 6
        assert data["counts"]["lessons"] == 15
    finally:
        app.dependency_overrides.clear()


def test_seed_data_requirements():
    _, SessionLocal = _make_test_client()
    db = SessionLocal()
    try:
        # 40+ wrong attempts across all 15 bugs
        attempts = db.query(Attempt).all()
        assert len(attempts) >= 40
        covered_bugs = {a.expected_bug_id for a in attempts if a.expected_bug_id}
        assert set(ALL_BUG_IDS) == covered_bugs

        # Demo student: 5 wrong attempts mostly bugs 1 and 3, plus repaired, relapsed, and due retest
        demo = db.query(Student).filter(Student.id == "demo-aarav").first()
        assert demo is not None
        demo_attempts = db.query(Attempt).filter(Attempt.student_id == "demo-aarav").all()
        assert len(demo_attempts) == 5
        demo_bug_ids = [a.expected_bug_id for a in demo_attempts]
        assert demo_bug_ids.count("square_of_sum") == 3
        assert demo_bug_ids.count("negative_not_distributed") == 2

        demo_records = db.query(BugRecord).filter(BugRecord.student_id == "demo-aarav").all()
        statuses = {r.bug_id: r for r in demo_records}
        assert statuses["distribute_to_first_term_only"].status == "repaired"
        assert statuses["distribute_to_first_term_only"].repaired_at is not None
        assert statuses["coefficient_not_squared"].status == "relapsed"

        due_record = statuses["sign_not_flipped_on_transposition"]
        assert due_record.retest_due is not None
        due_dt = due_record.retest_due
        if due_dt.tzinfo is None:
            due_dt = due_dt.replace(tzinfo=timezone.utc)
        assert due_dt <= datetime.now(timezone.utc)

        # 15 lessons in Hindi and English
        lessons = load_lessons()
        assert len(lessons) == 15
        assert {l["bug_id"] for l in lessons} == set(ALL_BUG_IDS)
        for lesson in lessons:
            assert lesson["title_en"] and lesson["title_hi"]
            assert lesson["body_en"] and lesson["body_hi"]
            assert len(lesson["body_en"].split()) <= 120

        # 6+ past paper links
        links = db.query(PastPaperLink).all()
        assert len(links) >= 6

        # Synthetic class of 40 students
        class_students = db.query(Student).filter(Student.id.like("class-%")).all()
        assert len(class_students) == 40

        # Idempotent re-seed and reset
        counts_before = seed_db(db)
        counts_after_reset = reset_db(db)
        assert counts_before == counts_after_reset
        assert db.query(RetestResult).count() == 2
        # Verify steps_json is valid JSON list
        for att in attempts:
            parsed = json.loads(att.steps_json)
            assert isinstance(parsed, list) and len(parsed) >= 2
    finally:
        db.close()
        app.dependency_overrides.clear()
