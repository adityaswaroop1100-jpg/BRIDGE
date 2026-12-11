"""Integration tests for M3-M9 API routes: parse, confirm, diagnose, twins, lesson, catch, DNA, retest, heatmap, reset."""

import base64
import time

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.ai import gemini as gemini_mod
from app.db import Base, get_db
from app.engine.bugs import BUG_RULES
from app.engine.steps import locate_and_match
from app.main import app
from app.seed.loader import seed_db


def _make_client():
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
    return TestClient(app)


def test_parse_typed_dictated_and_preset():
    client = _make_client()
    try:
        # 1. Typed multiline
        r1 = client.post("/api/attempts/parse", json={"text": "(x + 3)^2\nx^2 + 9", "lang": "en"})
        assert r1.status_code == 200
        d1 = r1.json()
        assert len(d1["lines"]) == 2
        assert d1["lines"][0]["latex"] == "(x + 3)^2"
        assert "open bracket" in d1["lines"][0]["spoken"]

        # 2. Dictated voice text
        r2 = client.post(
            "/api/attempts/parse",
            json={"dictated_text": "open bracket x plus 2 close bracket squared", "lang": "en"},
        )
        assert r2.status_code == 200
        d2 = r2.json()
        assert d2["input_type"] == "voice"
        assert "(x + 2)^2" in d2["lines"][0]["latex"]

        # 3. Cached handwriting preset
        r3 = client.post("/api/attempts/parse", json={"preset_id": "sample_square_of_sum", "lang": "hi"})
        assert r3.status_code == 200
        d3 = r3.json()
        assert d3["source"] == "cached_preset"
        assert len(d3["lines"]) == 2

        # 4. Real PNG image bytes offline fallback (no GEMINI_API_KEY)
        import io
        from PIL import Image

        buf = io.BytesIO()
        Image.new("RGB", (8, 8), color=(255, 255, 255)).save(buf, format="PNG")
        valid_png_bytes = buf.getvalue()

        fake_png = base64.b64encode(valid_png_bytes).decode("ascii")
        r4 = client.post("/api/attempts/parse", json={"image_base64": fake_png, "lang": "en"})
        assert r4.status_code == 200
        assert len(r4.json()["lines"]) >= 2

        # 5. Multipart file upload fallback & corrupt image rejection
        r5 = client.post(
            "/api/attempts/parse",
            files={"file": ("work.png", valid_png_bytes, "image/png")},
            data={"lang": "hi"},
        )
        assert r5.status_code == 200
        assert r5.json()["input_type"] == "photo"
        assert len(r5.json()["lines"]) >= 2

        r_bad = client.post(
            "/api/attempts/parse",
            files={"file": ("bad.png", b"not-a-real-image", "image/png")},
            data={"lang": "en"},
        )
        assert r_bad.status_code == 400
    finally:
        app.dependency_overrides.clear()


def test_gemini_timeout_falls_back_cleanly(monkeypatch):
    def slow_gemini(*args, **kwargs):
        time.sleep(0.3)
        return "should timeout"

    monkeypatch.setenv("GEMINI_API_KEY", "fake-key-for-timeout-test")
    monkeypatch.setattr(gemini_mod, "_call_gemini_sync", slow_gemini)
    res = gemini_mod.call_gemini_with_timeout("hello", timeout_seconds=0.05)
    assert res is None


def test_full_universal_loop_end_to_end():
    client = _make_client()
    try:
        # 1. Fetch students & questions
        students = client.get("/api/students").json()["students"]
        assert any(s["id"] == "demo-aarav" for s in students)

        qs = client.get("/api/questions?topic=brackets_and_signs&limit=5").json()["questions"]
        assert len(qs) == 5

        # 2. Confirm a student-corrected attempt
        conf = client.post(
            "/api/attempts/confirm",
            json={
                "student_id": "demo-aarav",
                "question_id": "q-bs-1",
                "input_type": "typed",
                "steps": ["(x + 3)^2", "x^2 + 9"],
            },
        )
        assert conf.status_code == 200
        cd = conf.json()
        assert cd["is_correct"] is False
        assert cd["broken_step_index"] == 1
        assert "square_of_sum" in cd["matching_bug_ids"]

        # 3. Diagnose demo-aarav
        diag = client.post("/api/diagnose/demo-aarav")
        assert diag.status_code == 200
        dd = diag.json()
        assert dd["verdict_engine"] == "SymPy"
        verified_ids = [v["bug_id"] for v in dd["verified"]]
        assert "square_of_sum" in verified_ids
        assert "negative_not_distributed" in verified_ids

        # 4. Twins generation & scoring
        twins_resp = client.post(
            "/api/twins/demo-aarav",
            json={"bug_a_id": "negative_not_distributed", "bug_b_id": "distribute_to_first_term_only"},
        )
        assert twins_resp.status_code == 200
        tq = twins_resp.json()["questions"]
        assert len(tq) >= 2

        # 5. Lesson in Hindi and English
        lesson_hi = client.get("/api/lesson/square_of_sum?lang=hi").json()
        assert lesson_hi["lang"] == "hi"
        assert lesson_hi["title"] and lesson_hi["body"]

        # 6. Catch the Bug -> schedules 3-day retest
        catch_data = client.get("/api/catch/square_of_sum?lang=en").json()
        catch_ans = client.post(
            "/api/catch/answer",
            json={
                "student_id": "demo-aarav",
                "bug_id": "square_of_sum",
                "selected_line_index": catch_data["bug_line_index"],
            },
        ).json()
        assert catch_ans["correct"] is True
        assert catch_ans["bug_status"] == "repaired_pending_retest"
        assert catch_ans["retest_due"] is not None

        # 7. Skip 3 days -> retest becomes due in Knowledge DNA
        client.post("/api/dev/skip-days", json={"student_id": "demo-aarav", "days": 3})
        dna = client.get("/api/students/demo-aarav/dna").json()
        sq_card = next(c for c in dna["cards"] if c["bug_id"] == "square_of_sum")
        assert sq_card["is_retest_due"] is True
        assert sq_card["due_retest"] is not None

        # 8. Pass the retest -> bug becomes repaired
        retest_resp = client.post(
            f"/api/retest/{sq_card['id']}/answer",
            json={
                "question_id": sq_card["due_retest"]["question_id"],
                "answer": "x^2 + 10*x + 25",
            },
        ).json()
        assert retest_resp["passed"] is True
        assert retest_resp["status"] == "repaired"

        # 9. Teacher heatmap
        hm = client.get("/api/teacher/heatmap").json()
        assert hm["total_students"] == 42
        assert len(hm["bugs"]) == 15

        # 10. Demo reset restores initial counts
        reset = client.post("/api/dev/reset").json()
        assert reset["status"] == "reset_complete"
        assert reset["counts"]["students"] == 42
    finally:
        app.dependency_overrides.clear()


def test_all_15_catch_examples_match_their_own_bug():
    client = _make_client()
    try:
        for rule in BUG_RULES:
            resp = client.get(f"/api/catch/{rule.id}?lang=en")
            assert resp.status_code == 200
            data = resp.json()
            diag = locate_and_match(data["lines"])
            assert diag.broken_step_index == data["bug_line_index"], f"Mismatch for {rule.id}"
            assert rule.id in diag.matching_bug_ids, f"Bug {rule.id} did not match its catch example"
    finally:
        app.dependency_overrides.clear()


def test_single_step_prepend_comma_roots_and_catalog_endpoints():
    client = _make_client()
    try:
        # Single-line wrong answer auto-prepends question's step 0
        conf = client.post(
            "/api/attempts/confirm",
            json={
                "student_id": "demo-meera",
                "question_id": "q-bs-1",
                "input_type": "typed",
                "steps": ["x^2 + 9"],
            },
        )
        assert conf.status_code == 200
        cd = conf.json()
        assert cd["broken_step_index"] == 1
        assert "square_of_sum" in cd["matching_bug_ids"]

        # Comma-separated roots accepted on root_sign_flip question
        conf_comma = client.post(
            "/api/attempts/confirm",
            json={
                "student_id": "demo-meera",
                "question_id": "q-qd-2",
                "input_type": "typed",
                "steps": ["(x - 2)*(x - 3) = 0", "x = -2, -3"],
            },
        )
        assert conf_comma.status_code == 200
        assert "root_sign_flip" in conf_comma.json()["matching_bug_ids"]

        # Catalog & presets & evidence endpoints
        assert len(client.get("/api/bugs").json()["bugs"]) == 15
        assert len(client.get("/api/questions?topic=all").json()["questions"]) == 18
        assert len(client.get("/api/attempts/presets").json()["presets"]) == 8

        dna = client.get("/api/students/demo-aarav/dna").json()
        assert len(dna["all_rules"]) == 15

        hm = client.get("/api/teacher/heatmap").json()
        assert hm["evidence"]["benchmark_matched"] == 45
        assert hm["evidence"]["benchmark_accuracy_pct"] == 100.0

        # Database explorer and create endpoints
        db_ov = client.get("/api/db/overview").json()
        assert db_ov["counts"]["students"] == 42
        assert len(db_ov["tables"]["questions"]) >= 18

        created_st = client.post(
            "/api/students",
            json={"name": "Priya", "language": "hi", "mode": "universal"},
        )
        assert created_st.status_code == 200
        assert created_st.json()["name"] == "Priya"
        assert any(s["name"] == "Priya" for s in client.get("/api/students").json()["students"])

        created_q = client.post(
            "/api/questions",
            json={
                "topic": "brackets_and_signs",
                "text": "Expand: (x + 6)^2",
                "correct_answer": "x^2 + 12*x + 36",
                "solution_steps": ["(x + 6)^2", "x^2 + 12*x + 36"],
            },
        )
        assert created_q.status_code == 200
        assert client.get("/api/db/overview").json()["counts"]["questions"] == 19

        fb_student = client.post(
            "/api/students/firebase",
            json={
                "uid": "google-uid-123456",
                "email": "adityaswaroop1100@gmail.com",
                "display_name": "Aditya",
                "language": "en",
                "mode": "universal",
            },
        )
        assert fb_student.status_code == 200
        assert fb_student.json()["id"] == "fb-google-uid-123456"
    finally:
        app.dependency_overrides.clear()
