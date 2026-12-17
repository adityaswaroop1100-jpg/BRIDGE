"""Unit & API tests for V1 Visual Science Lab Framework (VisualSpec, validators, grounded explainer, CMS gate)."""

from fastapi.testclient import TestClient
import pytest
from pydantic import ValidationError

from app.db import SessionLocal, init_db
from app.engine.visual_spec import (
    V1_REFERENCE_VISUAL_SPEC,
    VisualParameter,
    compute_v1_reference_balance,
    explain_visual_question,
    validate_visual_spec,
)
from app.main import app
from app.models import ContentSource
from app.seed.loader import seed_db

client = TestClient(app)


def test_v1_reference_spec_valid_and_computed_balance():
    assert validate_visual_spec(V1_REFERENCE_VISUAL_SPEC) == []
    res = compute_v1_reference_balance(left_mass_g=40.0, left_arm_cm=15.0, right_arm_cm=20.0)
    assert res["left_torque_g_cm"] == 600.0
    assert res["required_right_mass_g"] == 30.0


def test_parameter_range_validation_rejects_bad_bounds():
    with pytest.raises(ValidationError):
        VisualParameter(
            id="bad_param",
            label_en="Bad",
            label_hi="गलत (NEEDS REVIEW)",
            unit="cm",
            min_value=20.0,
            max_value=10.0,
            step=1.0,
            default_value=15.0,
        )

    with pytest.raises(ValidationError):
        VisualParameter(
            id="bad_default",
            label_en="Bad",
            label_hi="गलत (NEEDS REVIEW)",
            unit="cm",
            min_value=5.0,
            max_value=10.0,
            step=1.0,
            default_value=15.0,
        )


def test_validator_catches_missing_bilingual_or_publish_gates():
    spec = V1_REFERENCE_VISUAL_SPEC.model_copy(deep=True)
    spec.title_hi = "   "
    spec.long_desc_en = spec.short_desc_en
    spec.steps[0].highlight_part_ids = ["nonexistent_part"]
    errs = validate_visual_spec(spec)
    assert any("title_hi" in e for e in errs)
    assert any("long_desc_en" in e for e in errs)
    assert any("unknown part id" in e for e in errs)

    # Publish gates
    pub_errs = validate_visual_spec(V1_REFERENCE_VISUAL_SPEC, target_status="live")
    assert any("reviewed_by" in e for e in pub_errs)
    assert any("licence" in e for e in pub_errs)


def test_grounded_explainer_refuses_off_diagram_questions():
    in_diag = explain_visual_question(V1_REFERENCE_VISUAL_SPEC, "What is the fulcrum?", lang="en")
    assert in_diag["in_diagram"] is True
    assert "fulcrum" in in_diag["matched_part_ids"]

    off_diag_en = explain_visual_question(V1_REFERENCE_VISUAL_SPEC, "Explain photosynthesis in chloroplasts", lang="en")
    assert off_diag_en["in_diagram"] is False
    assert off_diag_en["answer"] == "It is not in this diagram."

    off_diag_hi = explain_visual_question(V1_REFERENCE_VISUAL_SPEC, "मानव हृदय का निलय क्या है?", lang="hi")
    assert off_diag_hi["in_diagram"] is False
    assert "आरेख में नहीं है" in off_diag_hi["answer"]


def test_science_lab_v1_endpoints_and_cms_visual_gate():
    init_db()
    db = SessionLocal()
    try:
        seed_db(db)
    finally:
        db.close()

    res = client.get("/api/science-lab/visuals")
    assert res.status_code == 200
    data = res.json()
    assert data["count"] >= 34
    assert any(v["id"] == "ch1-balancing-equations" for v in data["visuals"])

    exp = client.post(
        "/api/science-lab/visuals/ch1-balancing-equations/explain",
        json={"question": "Tell me about nephrons in the kidney", "lang": "en"},
    )
    assert exp.status_code == 200
    assert exp.json()["in_diagram"] is False

    # Teacher login to test CMS visual listing & publish gate
    t_login = client.post(
        "/api/auth/login-teacher",
        json={"email": "teacher@demo.bridge.local", "password": "DemoTeacher#2026"},
    )
    assert t_login.status_code == 200
    token = t_login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    cms_res = client.get("/api/cms/items", headers=headers)
    assert cms_res.status_code == 200
    assert any(v["id"] == "ch1-balancing-equations" for v in cms_res.json()["visuals"])

    # Live publish blocked when ContentSource is pending_check
    blocked = client.post(
        "/api/cms/publish",
        headers=headers,
        json={
            "item_type": "visual",
            "item_id": "ch1-balancing-equations",
            "target_status": "live",
            "reviewer_name": "Dr. Kavita Sharma",
        },
    )
    assert blocked.status_code == 400

    # Can move to reviewed with named reviewer
    reviewed = client.post(
        "/api/cms/publish",
        headers=headers,
        json={
            "item_type": "visual",
            "item_id": "ch1-balancing-equations",
            "target_status": "reviewed",
            "reviewer_name": "Dr. Kavita Sharma",
        },
    )
    assert reviewed.status_code == 200
    assert reviewed.json()["status"] == "reviewed"
