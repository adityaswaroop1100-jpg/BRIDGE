"""Unit & API tests for Batch 3: Physics (Ch 9-12) priority ★ VisualSpecs."""

from fastapi.testclient import TestClient

from app.engine.physics_visuals import PHYSICS_STAR_VISUALS
from app.engine.visual_spec import validate_visual_spec
from app.main import app


def test_all_physics_star_visuals_valid_and_bilingual():
    assert len(PHYSICS_STAR_VISUALS) == 15
    for spec in PHYSICS_STAR_VISUALS:
        errors = validate_visual_spec(spec)
        assert errors == [], f"{spec.id} failed validation: {errors}"
        assert spec.has_unit_tests is True
        assert "(NEEDS REVIEW)" in spec.title_hi


def test_physics_visuals_seeded_in_api():
    with TestClient(app) as client:
        res = client.get("/api/science-lab/visuals?include_drafts=true")
        assert res.status_code == 200
        returned_ids = {v["id"] for v in res.json()["visuals"]}
        for spec in PHYSICS_STAR_VISUALS:
            assert spec.id in returned_ids
