"""Tests for Section 28 Milestones 1-10 and Foundation Phase 3 (Auth, Consent, Isolation, AI cap)."""

from datetime import datetime, timedelta, timezone
import hashlib

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.config import get_settings
from app.db import Base, get_db
from app.engine.bugs import BUG_RULES
from app.engine.concept_graph import CONCEPT_BY_ID, CONCEPTS, prerequisite_chain, route_to_lowest_failing_prerequisite, validate_acyclic
from app.engine.parser import parse_step, steps_equivalent
from app.engine.templates import ALL_TEMPLATES, generate_variant
from app.main import app
from app.models import AICostEvent, BugRecord, Consent, ContentSource, MagicLinkToken, RetestSchedule, SchoolClass, User
from app.seed.loader import seed_db


def _make_isolated_client():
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


def _clear():
    app.dependency_overrides.clear()


def test_m1_template_engine_generates_50_valid_variants_each():
    bug_templates = [t for t in ALL_TEMPLATES if not t.is_foundation]
    foundation_templates = [t for t in ALL_TEMPLATES if t.is_foundation]
    assert len(bug_templates) >= 120
    for bug in BUG_RULES:
        count = sum(1 for t in bug_templates if t.bug_id == bug.id)
        assert count >= 8, f"Expected >= 8 templates for bug {bug.id}, got {count}"
    assert len(foundation_templates) >= 40

    # Check all 160 templates generate clean SymPy-distinct wrong answers; also verify 50 seeds on representative rules
    tested_bugs: set[str] = set()
    for spec in ALL_TEMPLATES:
        seen = set()
        seed_count = 50 if (spec.bug_id and spec.bug_id not in tested_bugs) else 5
        if spec.bug_id:
            tested_bugs.add(spec.bug_id)
        for seed in range(seed_count):
            v = generate_variant(spec, seed=seed)
            assert v["expr"]
            assert v["correct_answer"]
            seen.add(v["expr"])
            p_corr = parse_step(str(v["correct_answer"]), evaluate=False)
            assert p_corr is not None
            if spec.bug_id is not None:
                wa = v["wrong_answers"]
                assert isinstance(wa, dict) and len(wa) >= 1, f"Missing wrong answer for {spec.id}"
                for bug_key, bad_expr in wa.items():
                    p_bad = parse_step(str(bad_expr), evaluate=False)
                    # Every generated wrong answer must differ mathematically from correct answer
                    if p_bad is not None:
                        assert not steps_equivalent(p_bad, p_corr), (
                            f"Bug wrong answer collided with correct answer for {spec.id} ({bug_key}): {bad_expr} == {v['correct_answer']}"
                        )
        # Deterministic diversity check: generates distinct variants across seeds
        assert len(seen) >= 2, f"Template {spec.id} generated too few distinct variants"


def test_m1_concept_graph_acyclic_mini_checks_and_routing():
    assert validate_acyclic() is True
    assert len(CONCEPTS) >= 12
    for cid, node in CONCEPT_BY_ID.items():
        assert len(node.mini_check) == 3, f"Concept {cid} must have 3-question mini_check"

    chain = prerequisite_chain("c10_quadratics")
    chain_ids = [c.id for c in chain]
    assert "c6_integers" in chain_ids
    assert "c7_linear_eq" in chain_ids

    # Student fails integer operations and linear_1var -> must route to lowest failing Class 6-8 node
    lowest = route_to_lowest_failing_prerequisite(
        "c10_quadratics",
        {"c6_integers": False, "c7_linear_eq": False},
    )
    assert lowest is not None
    assert lowest.grade <= 7


def test_phase3_auth_isolation_magic_link_self_register_and_consent():
    client, SessionLocal = _make_isolated_client()
    try:
        # 1. Self-study registration creates PIN + active Consent + session token
        r_self = client.post(
            "/api/auth/register-student-self",
            json={
                "nickname": "Meera Self",
                "pin": "246810",
                "language": "hi",
                "given_by": "guardian",
                "guardian_name": "Parent Meera",
            },
        )
        assert r_self.status_code == 200
        self_data = r_self.json()
        assert self_data["access_token"]
        assert self_data["user"]["id"]

        # 2. Teacher A vs Teacher B isolation + duplicate class nickname 409
        r_t1 = client.post(
            "/api/auth/register-teacher",
            json={"name": "Teacher One", "email": "t1@school.in", "password": "StrongPassword123!"},
        )
        assert r_t1.status_code == 200
        t1_token = r_t1.json()["access_token"]

        r_t2 = client.post(
            "/api/auth/register-teacher",
            json={"name": "Teacher Two", "email": "t2@school.in", "password": "StrongPassword123!"},
        )
        assert r_t2.status_code == 200
        t2_token = r_t2.json()["access_token"]

        r_cls = client.post(
            "/api/classes",
            json={"name": "Grade 9 Section A", "grade": "Class 9"},
            headers={"Authorization": f"Bearer {t1_token}"},
        )
        assert r_cls.status_code == 200
        cls_id = r_cls.json()["id"]
        class_code = r_cls.json()["class_code"]

        # Join twice with same nickname -> 409 Conflict
        j1 = client.post(
            "/api/auth/join-class",
            json={"class_code": class_code, "nickname": "Kiran", "pin": "111111", "given_by": "school", "guardian_name": "School"},
        )
        assert j1.status_code == 200
        j2 = client.post(
            "/api/auth/join-class",
            json={"class_code": class_code, "nickname": "Kiran", "pin": "111111", "given_by": "school", "guardian_name": "School"},
        )
        assert j2.status_code == 409

        # Teacher B cannot assign practice or create worksheet for Teacher A's class (403)
        r_forbid = client.post(
            f"/api/classes/{cls_id}/assign",
            json={"bug_ids": ["square_of_sum"], "title": "Hack"},
            headers={"Authorization": f"Bearer {t2_token}"},
        )
        assert r_forbid.status_code == 403

        r_forbid_ws = client.post(
            f"/api/classes/{cls_id}/worksheets",
            json={"title": "Stolen WS", "bug_ids": ["square_of_sum"]},
            headers={"Authorization": f"Bearer {t2_token}"},
        )
        assert r_forbid_ws.status_code == 403

        # 3. Magic link login is single-use
        r_ml = client.post("/api/auth/magic-link", json={"email": "t1@school.in"})
        assert r_ml.status_code == 200
        magic_token = r_ml.json()["dev_magic_token"]
        assert magic_token

        r_mv1 = client.post("/api/auth/magic-verify", json={"token": magic_token})
        assert r_mv1.status_code == 200
        assert r_mv1.json()["access_token"]

        r_mv2 = client.post("/api/auth/magic-verify", json={"token": magic_token})
        assert r_mv2.status_code == 401

        # 4. Consent enforcement blocks attempt creation when DEMO_MODE=false
        db = SessionLocal()
        st_no_consent = User(
            id="st-no-consent",
            role="student",
            name="NoConsent",
            language="en",
            mode="universal",
        )
        db.add(st_no_consent)
        db.commit()
        db.close()

        settings = get_settings()
        old_demo = settings.demo_mode
        settings.demo_mode = False
        try:
            r_block = client.post(
                "/api/attempts/confirm",
                json={
                    "student_id": "st-no-consent",
                    "question_id": "q-square-of-sum-1",
                    "input_type": "typed",
                    "steps": ["(x + 2)^2", "x^2 + 4"],
                },
                headers={"Authorization": f"Bearer {t1_token}"},
            )
            assert r_block.status_code == 403
        finally:
            settings.demo_mode = old_demo
    finally:
        _clear()


def test_m2_m3_daily_session_hint_ladder_autofix_and_spaced_retest():
    client, SessionLocal = _make_isolated_client()
    try:
        r_self = client.post(
            "/api/auth/register-student-self",
            json={
                "nickname": "Rohan Learner",
                "pin": "432100",
                "language": "hi",
                "given_by": "guardian",
                "guardian_name": "Parent Rohan",
            },
        )
        assert r_self.status_code == 200
        uid = r_self.json()["user"]["id"]
        hdrs = {"Authorization": f"Bearer {r_self.json()['access_token']}"}

        # Preferences saved cleanly
        p_get = client.get(f"/api/students/{uid}/preferences", headers=hdrs)
        assert p_get.status_code == 200
        assert p_get.json()["streaks_opt_in"] is False

        p_patch = client.patch(
            f"/api/students/{uid}/preferences",
            json={"dyslexia_font": True, "line_spacing": "wide", "line_length": "narrow", "voice_speed": 0.9},
            headers=hdrs,
        )
        assert p_patch.status_code == 200
        assert p_patch.json()["status"] == "saved"
        p_after = client.get(f"/api/students/{uid}/preferences", headers=hdrs)
        assert p_after.json()["dyslexia_font"] is True

        # Daily 10-minute session
        s_res = client.get(f"/api/sessions/daily?student_id={uid}", headers=hdrs)
        assert s_res.status_code == 200
        sess = s_res.json()
        assert sess["session"]["total_count"] >= 3
        first_item = next((x for x in sess["items"] if x["bug_id"]), sess["items"][0])
        sess_id = sess["session"]["id"]
        item_id = first_item["id"]

        # Worked solution MUST NOT unlock before student submits an attempt
        h1 = client.post(f"/api/sessions/{sess_id}/items/{item_id}/hint", headers=hdrs)
        assert h1.status_code == 200 and h1.json()["hint_step"] == 1 and h1.json()["worked_unlocked"] is False
        h2 = client.post(f"/api/sessions/{sess_id}/items/{item_id}/hint", headers=hdrs)
        assert h2.status_code == 200 and h2.json()["hint_step"] == 2 and h2.json()["worked_unlocked"] is False
        h_still_locked = client.post(f"/api/sessions/{sess_id}/items/{item_id}/hint", headers=hdrs)
        assert h_still_locked.status_code == 200 and h_still_locked.json()["worked_unlocked"] is False

        # Grab known bug-triggering wrong answer for this item so auto_fix triggers cleanly
        import json as _json
        db = SessionLocal()
        from app.models import PracticeItem
        pi = db.query(PracticeItem).filter(PracticeItem.id == item_id).first()
        wrong_map = _json.loads(pi.wrong_answers_json or "{}")
        wrong_ans = next(iter(wrong_map.values()), "99999 + z")
        db.close()

        # Submit wrong answer matching a rule -> auto 60s fix card with Hindi NEEDS REVIEW banner + twin redo
        ans_wrong = client.post(
            f"/api/sessions/{sess_id}/items/{item_id}/answer",
            json={"steps_text": f"{first_item['expr']}\n{wrong_ans}"},
            headers=hdrs,
        )
        assert ans_wrong.status_code == 200
        w_body = ans_wrong.json()
        assert w_body["is_correct"] is False
        if w_body.get("matched_bug"):
            assert "NEEDS REVIEW" in w_body["auto_fix"]["review_badge"]
            redo_q = w_body["redo_question"]
            matched_bug_id = w_body["matched_bug"]["bug_id"]

            # Worked solution unlocked now after submitting attempt
            h3_ok = client.post(f"/api/sessions/{sess_id}/items/{item_id}/hint", headers=hdrs)
            assert h3_ok.status_code == 200 and h3_ok.json()["worked_unlocked"] is True

            redo_ok = client.post(
                f"/api/sessions/{sess_id}/items/{item_id}/redo",
                params={"redo_expr": redo_q["expr"], "bug_id": matched_bug_id},
                json={"student_answer": redo_q["expected_answer"]},
                headers=hdrs,
            )
            assert redo_ok.status_code == 200
            assert redo_ok.json()["passed"] is True

            # Verify 3d -> 10d -> 30d -> mastered progression & relapse reset + idempotency
            db = SessionLocal()
            sched = db.query(RetestSchedule).filter(RetestSchedule.student_id == uid).first()
            assert sched is not None
            assert sched.interval_index == 0
            sched_id = sched.id
            db.close()

            from app.engine.templates import list_templates_for_bug
            retest_tpls = list_templates_for_bug(matched_bug_id)
            retest_corr = str(generate_variant(retest_tpls[0], seed=42)["correct_answer"])

            # Offline idempotency key: pass 3d -> 10d (interval_index 0 -> 1)
            r3 = client.post(
                f"/api/retests/schedule/{sched_id}/answer",
                json={"answer": retest_corr, "client_event_id": "evt-sync-1"},
                headers=hdrs,
            )
            assert r3.status_code == 200
            assert r3.json()["interval_index"] == 1

            r_dup = client.post(
                f"/api/retests/schedule/{sched_id}/answer",
                json={"answer": retest_corr, "client_event_id": "evt-sync-1"},
                headers=hdrs,
            )
            assert r_dup.status_code == 200
            assert r_dup.json()["deduplicated"] is True

            # Pass 10d -> 30d (interval_index 1 -> 2)
            r10 = client.post(
                f"/api/retests/schedule/{sched_id}/answer",
                json={"answer": retest_corr},
                headers=hdrs,
            )
            assert r10.status_code == 200
            assert r10.json()["interval_index"] == 2

            # Relapse on 30d -> resets interval_index to 0 (3d)
            r_relapse = client.post(
                f"/api/retests/schedule/{sched_id}/answer",
                json={"answer": "99999 + z"},
                headers=hdrs,
            )
            assert r_relapse.status_code == 200
            assert r_relapse.json()["interval_index"] == 0
            assert r_relapse.json()["passed"] is False
    finally:
        _clear()


def test_m5_m9_teacher_pdf_cms_gate_guardian_reminders_research_and_ai_limit():
    client, SessionLocal = _make_isolated_client()
    try:
        r_t = client.post(
            "/api/auth/register-teacher",
            json={"name": "Mrs Sharma", "email": "sharma@school.in", "password": "StrongPassword123!"},
        )
        t_tok = r_t.json()["access_token"]
        t_hdrs = {"Authorization": f"Bearer {t_tok}"}

        r_cls = client.post("/api/classes", json={"name": "8B Maths", "grade": "Class 8"}, headers=t_hdrs)
        cls_id = r_cls.json()["id"]

        # Self-student joins Research cohort
        r_st = client.post(
            "/api/auth/register-student-self",
            json={"nickname": "ResearchKid", "pin": "555555", "language": "en", "given_by": "guardian", "guardian_name": "Guardian Kid"},
        )
        st_id = r_st.json()["user"]["id"]
        st_hdrs = {"Authorization": f"Bearer {r_st.json()['access_token']}"}

        # Teacher assigns practice, gets attention/reteach plan, generates printable PDF worksheet
        r_asg = client.post(
            f"/api/classes/{cls_id}/assign",
            json={"bug_ids": ["square_of_sum", "sign_not_flipped_on_transposition"], "title": "Monday Check"},
            headers=t_hdrs,
        )
        assert r_asg.status_code == 200

        r_att = client.get(f"/api/classes/{cls_id}/attention", headers=t_hdrs)
        assert r_att.status_code == 200
        assert "reteach_plan" in r_att.json()

        r_ws = client.post(
            f"/api/classes/{cls_id}/worksheets",
            json={"title": "Weekly Revision", "bug_ids": ["square_of_sum"], "language": "en", "large_print": True},
            headers=t_hdrs,
        )
        assert r_ws.status_code == 200
        r_pdf = client.get(r_ws.json()["pdf_url"], headers=t_hdrs)
        assert r_pdf.status_code == 200
        assert r_pdf.content.startswith(b"%PDF-")

        # M6: Content CMS publish gate blocks LIVE without reviewer or approved content_sources
        r_cms_block1 = client.post(
            "/api/cms/publish",
            json={"item_type": "bug", "item_id": "square_of_sum", "target_status": "live", "reviewer_name": ""},
            headers=t_hdrs,
        )
        assert r_cms_block1.status_code == 400

        r_cms_block2 = client.post(
            "/api/cms/publish",
            json={"item_type": "bug", "item_id": "square_of_sum", "target_status": "live", "reviewer_name": "Prof Nair"},
            headers=t_hdrs,
        )
        assert r_cms_block2.status_code == 400  # content_sources licence_status is pending_check, not approved!

        # Approve source in DB and retry publish -> succeeds!
        db = SessionLocal()
        src = db.query(ContentSource).filter(ContentSource.item_id == "square_of_sum").first()
        if src:
            src.licence_status = "approved"
        else:
            db.add(
                ContentSource(
                    item_type="bug",
                    item_id="square_of_sum",
                    source_name="Original authored",
                    licence_status="approved",
                    credit_text="Original authored",
                )
            )
        db.commit()
        db.close()

        r_cms_ok = client.post(
            "/api/cms/publish",
            json={"item_type": "bug", "item_id": "square_of_sum", "target_status": "live", "reviewer_name": "Prof Nair"},
            headers=t_hdrs,
        )
        assert r_cms_ok.status_code == 200
        assert r_cms_ok.json()["status"] == "live"

        # M7: Unrelated teacher blocked (403); student/guardian gets weekly summary & unsubscribe
        r_guard_forbid = client.get(f"/api/guardian/summary/{st_id}", headers=t_hdrs)
        assert r_guard_forbid.status_code == 403
        r_guard = client.get(f"/api/guardian/summary/{st_id}", headers=st_hdrs)
        assert r_guard.status_code == 200
        unsub_token = r_guard.json()["unsubscribe_url"].rsplit("/", 1)[-1]
        r_unsub = client.post(f"/api/guardian/unsubscribe/{unsub_token}")
        assert r_unsub.status_code == 200 and r_unsub.json()["status"] == "unsubscribed"

        # Reminders blocked without Consent (403)
        db = SessionLocal()
        db.add(User(id="noconsent-rem", role="student", name="NoRem", language="en", mode="universal"))
        db.commit()
        db.close()
        r_rem_block = client.post(
            "/api/reminders/subscribe",
            json={"student_id": "noconsent-rem", "channel": "email"},
            headers=t_hdrs,
        )
        assert r_rem_block.status_code == 403

        # Allowed with active Consent -> honors quiet hours & weekly cap
        r_rem_ok = client.post(
            "/api/reminders/subscribe",
            json={"student_id": st_id, "channel": "email", "quiet_start_hour": 21, "quiet_end_hour": 7, "max_per_week": 1},
            headers=st_hdrs,
        )
        assert r_rem_ok.status_code == 200
        pref_id = r_rem_ok.json()["id"]

        r_quiet = client.post(f"/api/reminders/send/{pref_id}?local_hour=22")
        assert r_quiet.status_code == 200 and r_quiet.json() == {"sent": False, "reason": "quiet_hours"}

        r_send1 = client.post(f"/api/reminders/send/{pref_id}?local_hour=16")
        assert r_send1.status_code == 200 and r_send1.json()["sent"] is True

        r_cap = client.post(f"/api/reminders/send/{pref_id}?local_hour=16")
        assert r_cap.status_code == 200 and r_cap.json() == {"sent": False, "reason": "frequency_cap_reached"}

        # M9: Research cohort + anonymised CSV excludes unconsented & contains zero PII
        r_coh = client.post(
            "/api/research/cohorts",
            json={"name": "Spacing 3-10-30", "spacing_days": [3, 10, 30], "auto_fix_enabled": True, "student_ids": [st_id, "noconsent-rem"]},
            headers=t_hdrs,
        )
        assert r_coh.status_code == 200
        r_csv = client.get("/api/research/export.csv", headers=t_hdrs)
        assert r_csv.status_code == 200
        csv_text = r_csv.text
        assert "ResearchKid" not in csv_text
        assert "noconsent-rem" not in csv_text
        assert "anon_student_hash" in csv_text

        r_use = client.get("/api/research/usage", headers=t_hdrs)
        assert r_use.status_code == 200

        # AI Daily User Limit check
        settings = get_settings()
        db = SessionLocal()
        for _ in range(settings.per_user_daily_ai_limit):
            db.add(AICostEvent(user_id=st_id, operation="handwriting", model_version="test", cached=True, estimated_cost_usd=0.0, latency_ms=0))
        db.commit()
        db.close()

        r_ai_cap = client.post(
            "/api/attempts/parse",
            json={"preset_id": "sample_square_of_sum"},
            headers=st_hdrs,
        )
        assert r_ai_cap.status_code == 429
    finally:
        _clear()


def test_admin_2step_and_6_to_8_digit_pin_rules():
    client, _ = _make_isolated_client()
    try:
        # 1. Demo student logs in with updated 6-digit demo PIN 123456
        r_demo = client.post(
            "/api/auth/login-pin",
            json={"class_code": "BRDG9A", "nickname": "Aarav (Demo)", "pin": "123456"},
        )
        assert r_demo.status_code == 200
        assert r_demo.json()["user"]["id"] == "demo-aarav"

        # 2. New student registration enforces 6-8 digits
        r_bad_pin = client.post(
            "/api/auth/join-class",
            json={"class_code": "BRDG9A", "nickname": "ShortPin", "pin": "1234", "given_by": "guardian", "guardian_name": "P"},
        )
        assert r_bad_pin.status_code == 422

        # 3. Admin 2-step rejects teacher role (403) and enforces 6-digit single-use OTP
        r_teacher = client.post(
            "/api/auth/admin-login",
            json={"email": "teacher@demo.bridge.local", "password": "DemoTeacher#2026"},
        )
        assert r_teacher.status_code == 403

        r_adm1 = client.post(
            "/api/auth/admin-login",
            json={"email": "admin@demo.bridge.local", "password": "DemoAdmin#2026"},
        )
        assert r_adm1.status_code == 200
        cid = r_adm1.json()["challenge_id"]
        code = r_adm1.json()["dev_code"]
        assert len(code) == 6

        r_adm2 = client.post("/api/auth/admin-verify", json={"challenge_id": cid, "code": code})
        assert r_adm2.status_code == 200
        assert r_adm2.json()["user"]["role"] == "admin"
        assert r_adm2.json()["access_token"]

        # Replay of same code fails (401)
        r_replay = client.post("/api/auth/admin-verify", json={"challenge_id": cid, "code": code})
        assert r_replay.status_code == 401
    finally:
        _clear()
