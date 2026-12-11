"""Tests for Production Phases 1-7: config, security, SymPy bounds, RBAC, consent, privacy, offline sync, and eval harness."""

from datetime import datetime, timedelta, timezone
import os
from pathlib import Path
import subprocess
import sys

from fastapi.testclient import TestClient
import pytest
from sqlalchemy import create_engine, inspect
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.ai import gemini as gemini_mod
from app.config import Settings, get_settings
from app.db import Base, get_db
from app.engine.parser import parse_sympy_expr
from app.main import app
from app.models import Attempt, BugRecord, Question, User
from app.seed.loader import seed_db
from scripts.evaluate_real import evaluate_csv
from scripts.retention_job import run_retention


def _make_client():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
        future=True,
    )
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, future=True)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    seed_db(db, force_demo=True)
    db.close()

    def override_get_db():
        s = SessionLocal()
        try:
            yield s
        finally:
            s.close()

    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app), SessionLocal


def test_phase1_config_validation_and_sympy_bounds():
    with pytest.raises(ValueError):
        Settings(environment="production", demo_mode=True, database_url="postgresql://x", session_secret="a" * 40)
    with pytest.raises(ValueError):
        Settings(environment="production", demo_mode=False, database_url="sqlite:///./a.db", session_secret="a" * 40)
    with pytest.raises(ValueError):
        Settings(environment="production", demo_mode=False, database_url="postgresql://x", session_secret="short")
    with pytest.raises(ValueError):
        Settings(cors_origins=["*"])

    # SymPy safety bounds
    with pytest.raises(ValueError):
        parse_sympy_expr("x" * 300)
    with pytest.raises(ValueError):
        parse_sympy_expr("__import__('os').system('ls')")
    with pytest.raises(ValueError):
        parse_sympy_expr("9^999")


def test_phase1_security_headers_and_readiness():
    client, _ = _make_client()
    try:
        r = client.get("/api/ready")
        assert r.status_code == 200
        assert r.json()["ready"] is True
        assert r.headers["x-content-type-options"] == "nosniff"
        assert r.headers["x-frame-options"] == "DENY"
        assert "content-security-policy" in r.headers
    finally:
        app.dependency_overrides.clear()


def test_phase3_and_phase7_teacher_isolation_and_student_pin_consent():
    client, _ = _make_client()
    try:
        # Register Teacher A and Teacher B
        ta = client.post(
            "/api/auth/register-teacher",
            json={"name": "Teacher A", "email": "ta@school.org", "password": "StrongPassword1!"},
        )
        assert ta.status_code == 200
        ta_token = ta.json()["access_token"]

        tb = client.post(
            "/api/auth/register-teacher",
            json={"name": "Teacher B", "email": "tb@school.org", "password": "StrongPassword2!"},
        )
        assert tb.status_code == 200
        tb_token = tb.json()["access_token"]

        # Teacher A creates a class
        cls_resp = client.post(
            "/api/classes",
            json={"name": "Class 9B", "grade": "Class 9"},
            headers={"Authorization": f"Bearer {ta_token}"},
        )
        assert cls_resp.status_code == 200
        cls_id = cls_resp.json()["id"]
        class_code = cls_resp.json()["class_code"]

        # Student joins with nickname + PIN + guardian consent (no email)
        join = client.post(
            "/api/auth/join-class",
            json={
                "class_code": class_code,
                "nickname": "Riya",
                "pin": "432100",
                "given_by": "guardian",
                "guardian_name": "Riya Mother",
            },
        )
        assert join.status_code == 200
        student_id = join.json()["user"]["id"]
        student_token = join.json()["access_token"]

        # Teacher A can see roster, heatmap, CSV, and reset PIN
        assert client.get(f"/api/classes/{cls_id}/roster", headers={"Authorization": f"Bearer {ta_token}"}).status_code == 200
        assert client.get(f"/api/classes/{cls_id}/heatmap", headers={"Authorization": f"Bearer {ta_token}"}).status_code == 200
        assert client.get(f"/api/classes/{cls_id}/export.csv", headers={"Authorization": f"Bearer {ta_token}"}).status_code == 200

        # Teacher B MUST get 403 on Teacher A's class
        assert client.get(f"/api/classes/{cls_id}/roster", headers={"Authorization": f"Bearer {tb_token}"}).status_code == 403
        assert client.get(f"/api/classes/{cls_id}/heatmap", headers={"Authorization": f"Bearer {tb_token}"}).status_code == 403
        assert client.get(f"/api/classes/{cls_id}/export.csv", headers={"Authorization": f"Bearer {tb_token}"}).status_code == 403

        # Student can export & soft-delete own data
        exp = client.get(f"/api/privacy/export/{student_id}", headers={"Authorization": f"Bearer {student_token}"})
        assert exp.status_code == 200
        assert exp.json()["user"]["name"] == "Riya"

        # Teacher B cannot export Teacher A's student's data
        assert client.get(f"/api/privacy/export/{student_id}", headers={"Authorization": f"Bearer {tb_token}"}).status_code == 403

        del_resp = client.delete(f"/api/privacy/delete/{student_id}", headers={"Authorization": f"Bearer {student_token}"})
        assert del_resp.status_code == 200
        assert del_resp.json()["status"] == "soft_deleted"
    finally:
        app.dependency_overrides.clear()


def test_phase3_login_lockout():
    client, _ = _make_client()
    try:
        for _ in range(5):
            r = client.post(
                "/api/auth/login-teacher",
                json={"email": "teacher@demo.bridge.local", "password": "WrongPassword"},
            )
            assert r.status_code == 401
        locked = client.post(
            "/api/auth/login-teacher",
            json={"email": "teacher@demo.bridge.local", "password": "DemoTeacher#2026"},
        )
        assert locked.status_code == 423
    finally:
        app.dependency_overrides.clear()


def test_phase4_privacy_notices_content_sources_and_guardian():
    client, _ = _make_client()
    try:
        hi = client.get("/api/privacy/notices?lang=hi").json()
        assert "NEEDS HUMAN REVIEW" in hi["review_badge"]
        assert hi["grievance_email"]

        cs = client.get("/api/content-sources").json()
        assert len(cs["sources"]) >= 20

        g_login = client.post(
            "/api/auth/login-teacher",
            json={"email": "guardian@demo.bridge.local", "password": "DemoGuardian#2026"},
        )
        assert g_login.status_code == 200
        g_tok = g_login.json()["access_token"]
        kids = client.get("/api/guardian/students", headers={"Authorization": f"Bearer {g_tok}"}).json()
        assert len(kids["children"]) == 1
        assert kids["children"][0]["id"] == "demo-aarav"
    finally:
        app.dependency_overrides.clear()


def test_phase5_background_job_circuit_breaker_and_idempotent_retest(monkeypatch):
    client, _ = _make_client()
    try:
        # 1. Background async photo parse job
        job_resp = client.post("/api/attempts/parse-async", data={"preset_id": "sample_square_of_sum", "lang": "en"})
        assert job_resp.status_code == 200
        job_id = job_resp.json()["job_id"]
        poll = client.get(f"/api/attempts/jobs/{job_id}").json()
        assert poll["status"] in ("pending", "done")

        # 2. Circuit breaker opens after 3 consecutive failures
        gemini_mod.reset_circuit_for_tests()
        monkeypatch.setenv("GEMINI_API_KEY", "fake-key")
        from app.config import get_settings
        get_settings.cache_clear()

        def fail_call(*args, **kwargs):
            raise RuntimeError("boom")

        monkeypatch.setattr(gemini_mod, "_call_gemini_sync", fail_call)
        gemini_mod.call_gemini_with_timeout("hi", max_retries=0)
        gemini_mod.call_gemini_with_timeout("hi", max_retries=0)
        gemini_mod.call_gemini_with_timeout("hi", max_retries=0)
        assert gemini_mod.get_circuit_status()["state"] == "open"
        gemini_mod.reset_circuit_for_tests()
        get_settings.cache_clear()

        # 3. Idempotent offline retest sync
        dna = client.get("/api/students/demo-aarav/dna").json()
        due_card = next(c for c in dna["cards"] if c["due_retest"])
        event_id = "offline-evt-001"
        r1 = client.post(
            f"/api/retest/{due_card['id']}/answer",
            json={
                "question_id": due_card["due_retest"]["question_id"],
                "answer": "x = 4",
                "client_event_id": event_id,
                "answered_at": "2026-12-10T10:00:00Z",
            },
        ).json()
        assert r1["passed"] is True
        assert r1["deduplicated"] is False

        r2 = client.post(
            f"/api/retest/{due_card['id']}/answer",
            json={
                "question_id": due_card["due_retest"]["question_id"],
                "answer": "x = 999",
                "client_event_id": event_id,
            },
        ).json()
        assert r2["deduplicated"] is True
        assert r2["passed"] is True

        # 4. Ops cost dashboard
        ops = client.get("/api/ops/costs").json()
        assert "daily_spend_cap_usd" in ops
        assert "circuit_breaker" in ops
    finally:
        app.dependency_overrides.clear()


def test_phase6_eval_harness_and_feedback_triage():
    report = evaluate_csv(Path(__file__).resolve().parent.parent / "app" / "seed" / "real_labeled.csv")
    assert report["total"] >= 8
    assert report["accuracy"] == 1.0
    assert "writing_tool" in report["slices"]

    client, _ = _make_client()
    try:
        fb = client.post(
            "/api/feedback",
            json={"report_type": "access_problem", "note": "Button label unclear on mobile"},
        )
        assert fb.status_code == 200

        t_login = client.post(
            "/api/auth/login-teacher",
            json={"email": "admin@demo.bridge.local", "password": "DemoAdmin#2026"},
        )
        tok = t_login.json()["access_token"]
        triage = client.get("/api/admin/triage", headers={"Authorization": f"Bearer {tok}"}).json()
        assert any(t["priority"] == "high" for t in triage["support_tickets"])
    finally:
        app.dependency_overrides.clear()


def test_phase2_retention_job():
    _, SessionLocal = _make_client()
    db = SessionLocal()
    try:
        old_user = User(
            id="old-inactive-student",
            role="student",
            name="Old Learner",
            is_demo=False,
            created_at=datetime.now(timezone.utc) - timedelta(days=400),
        )
        db.add(old_user)
        db.commit()
        res = run_retention(db, retention_days=365)
        assert res["soft_deleted"] >= 1
        db.refresh(old_user)
        assert old_user.deleted_at is not None
    finally:
        db.close()
        app.dependency_overrides.clear()


def test_phase8_spoken_endpoint_and_firebase_pii_omission():
    client, _ = _make_client()
    try:
        sp_en = client.post("/api/attempts/spoken", json={"expr": "(x + 3)^2", "lang": "en"})
        assert sp_en.status_code == 200
        assert "squared" in sp_en.json()["spoken"]

        sp_hi = client.post("/api/attempts/spoken", json={"expr": "(x + 3)^2", "lang": "hi"})
        assert sp_hi.status_code == 200
        assert len(sp_hi.json()["spoken"]) > 0

        synced = client.post(
            "/api/students/firebase",
            json={
                "uid": "firebase-uid-1234567890",
                "email": "minor.student@example.com",
                "display_name": "Kiran",
                "language": "hi",
                "mode": "universal",
            },
        )
        assert synced.status_code == 200
        assert "example.com" not in synced.json()["name"]
        assert synced.json()["name"] == "Kiran"
    finally:
        app.dependency_overrides.clear()


def test_phase2_alembic_upgrade_downgrade_roundtrip(tmp_path):
    db_file = tmp_path / "alembic_roundtrip.db"
    backend_dir = Path(__file__).resolve().parent.parent
    alembic_bin = Path(sys.executable).parent / "alembic"
    env = {**os.environ, "DATABASE_URL": f"sqlite:///{db_file}"}

    subprocess.run([str(alembic_bin), "upgrade", "head"], cwd=str(backend_dir), env=env, check=True)
    eng = create_engine(f"sqlite:///{db_file}")
    tables_up = set(inspect(eng).get_table_names())
    assert {"users", "auth_credentials", "schools_classes", "consents", "ai_cost_events"}.issubset(tables_up)
    assert len(tables_up) >= 19

    subprocess.run([str(alembic_bin), "downgrade", "base"], cwd=str(backend_dir), env=env, check=True)
    eng_down = create_engine(f"sqlite:///{db_file}")
    tables_down = set(inspect(eng_down).get_table_names()) - {"alembic_version"}
    assert len(tables_down) == 0

    subprocess.run([str(alembic_bin), "upgrade", "head"], cwd=str(backend_dir), env=env, check=True)
    eng_reup = create_engine(f"sqlite:///{db_file}")
    assert len(set(inspect(eng_reup).get_table_names())) >= 19


def test_phase3_strict_prod_rbac_when_demo_false(monkeypatch):
    client, _ = _make_client()
    monkeypatch.setenv("DEMO_MODE", "false")
    monkeypatch.setenv("SESSION_SECRET", "prod-test-secret-at-least-32-characters-long")
    get_settings.cache_clear()
    try:
        assert client.get("/api/students").status_code == 401
        assert client.get("/api/students/stu-x/dna").status_code == 401
        assert client.get("/api/teacher/heatmap").status_code == 401
        assert client.get("/api/db/overview").status_code == 401
        assert client.post("/api/diagnose/stu-x").status_code == 401
        assert (
            client.post(
                "/api/catch/answer",
                json={"student_id": "stu-x", "bug_id": "square_of_sum", "selected_line_index": 1},
            ).status_code
            == 401
        )
    finally:
        monkeypatch.delenv("DEMO_MODE", raising=False)
        monkeypatch.delenv("SESSION_SECRET", raising=False)
        get_settings.cache_clear()
        app.dependency_overrides.clear()


def test_phase3_class_preview_for_login(monkeypatch):
    client, _ = _make_client()
    try:
        j = client.post(
            "/api/auth/join-class",
            json={
                "class_code": "BRDG9A",
                "nickname": "Kiran-Preview",
                "pin": "554433",
                "language": "en",
                "mode": "universal",
                "given_by": "guardian",
                "guardian_name": "Parent",
            },
        )
        assert j.status_code == 200

        prev_demo = client.get("/api/auth/classes/BRDG9A/preview")
        assert prev_demo.status_code == 200
        data_demo = prev_demo.json()
        assert data_demo["class_code"] == "BRDG9A"
        assert any(s["name"] == "Kiran-Preview" for s in data_demo["students"])

        monkeypatch.setenv("DEMO_MODE", "false")
        monkeypatch.setenv("SESSION_SECRET", "prod-test-secret-at-least-32-characters-long")
        get_settings.cache_clear()
        prev_prod = client.get("/api/auth/classes/BRDG9A/preview")
        assert prev_prod.status_code == 200
        assert prev_prod.json()["students"] == []
    finally:
        monkeypatch.delenv("DEMO_MODE", raising=False)
        monkeypatch.delenv("SESSION_SECRET", raising=False)
        get_settings.cache_clear()
        app.dependency_overrides.clear()


def test_study_materials_grades_and_youtube_links():
    client, _ = _make_client()
    try:
        all_resp = client.get("/api/study-materials")
        assert all_resp.status_code == 200
        all_items = all_resp.json()["materials"]
        assert len(all_items) >= 12
        for item in all_items:
            assert item["grade"] in ("8", "9", "10")
            assert item["youtube_url"].startswith("https://www.youtube.com/watch?v=")
            assert len(item["youtube_id"]) >= 8
            assert item["quiz"]["answer"] in item["quiz"]["options"]

        for grade in ("8", "9", "10"):
            resp = client.get(f"/api/study-materials?grade={grade}")
            assert resp.status_code == 200
            items = resp.json()["materials"]
            assert len(items) >= 3
            assert all(m["grade"] == grade for m in items)
    finally:
        app.dependency_overrides.clear()


def test_complete_cbse_and_icse_syllabus_and_most_asked():
    client, _ = _make_client()
    try:
        all_resp = client.get("/api/syllabus")
        assert all_resp.status_code == 200
        payload = all_resp.json()
        sections = payload["sections"]
        # CBSE: 3 classes * 2 subjects (Maths, Science) = 6 sections
        # ICSE: 3 classes * 4 subjects (Maths, Physics, Chemistry, Biology) = 12 sections => Total 18
        assert len(sections) == 18
        assert payload["total_chapters"] >= 140

        for sec in sections:
            assert sec["board"] in ("CBSE", "ICSE")
            assert sec["grade"] in ("8", "9", "10")
            if sec["board"] == "CBSE":
                assert sec["subject"] in ("Mathematics", "Science")
            else:
                assert sec["subject"] in ("Mathematics", "Physics", "Chemistry", "Biology")
            assert len(sec["chapters"]) >= 3
            assert len(sec["most_asked_questions"]) == len(sec["chapters"])
            assert sec["playlist_url"].startswith("https://www.youtube.com/")
            for ch in sec["chapters"]:
                assert ch["id"]
                assert ch["youtube_url"].startswith("https://www.youtube.com/")
                assert ch["notes"]["core_concept"]
                assert len(ch["notes"]["formulas_laws"]) >= 1
                assert ch["notes"]["worked_example"]
                assert len(ch["important_questions"]) == 5

        icse10 = client.get("/api/syllabus?board=ICSE&grade=10").json()["sections"]
        assert len(icse10) == 4
        assert [s["subject"] for s in icse10] == ["Mathematics", "Physics", "Chemistry", "Biology"]

        icse9_bio = client.get("/api/syllabus?board=ICSE&grade=9&subject=Biology").json()["sections"]
        assert len(icse9_bio) == 1
        assert icse9_bio[0]["subject"] == "Biology"

        # Verify chapter-level PDF generation & valid %PDF- signature
        ch_pdf = client.get("/api/syllabus/chapter/icse-10-p-01/notes.pdf")
        assert ch_pdf.status_code == 200
        assert ch_pdf.headers["content-type"].startswith("application/pdf")
        assert ch_pdf.content.startswith(b"%PDF-")

        # Verify complete Class-Board Master PDF books
        for board, grade in (("CBSE", "8"), ("CBSE", "10"), ("ICSE", "9"), ("ICSE", "10")):
            doc_pdf = client.get(f"/api/syllabus/document/{board}/{grade}.pdf")
            assert doc_pdf.status_code == 200
            assert doc_pdf.headers["content-type"].startswith("application/pdf")
            assert doc_pdf.content.startswith(b"%PDF-")
            assert len(doc_pdf.content) > 15000
    finally:
        app.dependency_overrides.clear()


def test_student_freeform_solver_drills_summary_and_class_join():
    client, db = _make_client()
    try:
        # 1. Create a student + teacher classroom
        st = client.post("/api/students", json={"name": "Riya", "language": "en", "mode": "universal"}).json()
        sid = st["id"]

        # 2. Free-form homework SymPy check: broken step detected + target solved + saved
        hw_bad = client.post(
            "/api/check-homework",
            json={"student_id": sid, "steps_text": "(2*x + 3)^2\n4*x^2 + 9", "lang": "en", "save": True},
        )
        assert hw_bad.status_code == 200
        body = hw_bad.json()
        assert body["is_valid"] is False
        assert body["broken_step_index"] == 1
        assert "12*x" in body["expected_answer"]
        assert body["matched_bugs"][0]["bug_id"] == "square_of_sum"

        # 3. Free-form equation verification: completely valid linear steps
        hw_good = client.post(
            "/api/check-homework",
            json={"student_id": sid, "steps_text": "3*x + 5 = 17\n3*x = 12\nx = 4", "lang": "en", "save": True},
        )
        assert hw_good.status_code == 200
        assert hw_good.json()["is_valid"] is True
        assert "x = 4" in hw_good.json()["expected_answer"]

        # 4. On-demand rule drill generation & grading (updates mastery when solved right)
        drill = client.post(
            "/api/practice/rule-drill",
            json={"student_id": sid, "bug_a_id": "square_of_sum", "count": 3, "lang": "en"},
        ).json()
        assert len(drill["questions"]) == 3
        submit = client.post(
            "/api/practice/submit-drill",
            json={
                "student_id": sid,
                "bug_a_id": drill["bug_a"]["id"],
                "bug_b_id": drill["bug_b"]["id"],
                "items": [
                    {
                        "expr": q["expr"],
                        "correct_answer": q["correct_answer"],
                        "bug_a_answer": q["bug_a_answer"],
                        "bug_b_answer": q["bug_b_answer"],
                        "student_answer": q["correct_answer"],
                    }
                    for q in drill["questions"]
                ],
            },
        )
        assert submit.status_code == 200
        s_data = submit.json()
        assert s_data["correct_count"] == 3
        assert s_data["mastery_updated"] is True

        # 5. Student activity summary & joining class BRDG9A
        join = client.post(f"/api/students/{sid}/join-class", json={"class_code": "BRDG9A"})
        assert join.status_code == 200
        summary = client.get(f"/api/students/{sid}/summary").json()
        assert summary["total_attempts"] == 2
        assert summary["correct_attempts"] == 1
        assert summary["accuracy_pct"] == 50
        assert any(c["class_code"] == "BRDG9A" for c in summary["enrolled_classes"])

        # 6. Unknown /api route must return 404 JSON rather than SPA index.html
        not_found = client.get("/api/does-not-exist")
        assert not_found.status_code == 404
    finally:
        app.dependency_overrides.clear()


def test_real_tesseract_ocr_from_rendered_math_image():
    import io
    import shutil
    from PIL import Image, ImageDraw, ImageFont

    if not shutil.which("tesseract"):
        return

    img = Image.new("RGB", (640, 200), color=(255, 255, 255))
    draw = ImageDraw.Draw(img)
    font = ImageFont.load_default(size=42)
    draw.text((28, 24), "2*x + 6 = 18", fill=(0, 0, 0), font=font)
    draw.text((28, 100), "2*x = 12", fill=(0, 0, 0), font=font)
    buf = io.BytesIO()
    img.save(buf, format="PNG")

    client, _ = _make_client()
    try:
        resp = client.post(
            "/api/attempts/parse",
            files={"file": ("homework.png", buf.getvalue(), "image/png")},
            data={"lang": "en"},
        )
        assert resp.status_code == 200
        data = resp.json()
        assert data["source"] in ("tesseract_ocr", "cache")
        joined = " ".join(line["latex"] for line in data["lines"])
        assert "18" in joined and "12" in joined
    finally:
        app.dependency_overrides.clear()
