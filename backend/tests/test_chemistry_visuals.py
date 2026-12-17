"""Unit & API tests for Batch 1: Chemistry (Ch 1-4) priority ★ VisualSpecs."""

from fastapi.testclient import TestClient

from app.engine.chemistry_visuals import CHEMISTRY_STAR_VISUALS
from app.engine.visual_spec import explain_visual_question, validate_visual_spec
from app.main import app


def test_all_chemistry_star_visuals_valid_and_bilingual():
    assert len(CHEMISTRY_STAR_VISUALS) == 8
    ids = {spec.id for spec in CHEMISTRY_STAR_VISUALS}
    assert ids == {
        "ch1-balancing-equations",
        "ch1-types-of-reactions",
        "ch2-ph-scale-indicators",
        "ch3-reactivity-displacement",
        "ch3-ionic-bond-formation",
        "ch4-covalent-bonds",
        "ch4-hydrocarbons-homologous",
        "ch4-soaps-detergents",
    }
    for spec in CHEMISTRY_STAR_VISUALS:
        errors = validate_visual_spec(spec)
        assert errors == [], f"{spec.id} failed validation: {errors}"
        assert spec.has_unit_tests is True
        assert "(NEEDS REVIEW)" in spec.title_hi


def test_chemistry_visuals_seeded_and_placeholder_removed():
    with TestClient(app) as client:
        res = client.get("/api/science-lab/visuals?include_drafts=true")
        assert res.status_code == 200
        payload = res.json()
        returned_ids = {v["id"] for v in payload["visuals"]}
        assert "v1-beam-balance-ref" not in returned_ids
        for spec in CHEMISTRY_STAR_VISUALS:
            assert spec.id in returned_ids


def test_grounded_explainer_on_chemistry_visuals():
    ph_spec = next(s for s in CHEMISTRY_STAR_VISUALS if s.id == "ch2-ph-scale-indicators")
    ans = explain_visual_question(ph_spec, "What do the 4 lab indicators show?", lang="en")
    assert ans["in_diagram"] is True
    assert "Litmus" in ans["answer"]

    off_topic = explain_visual_question(ph_spec, "Explain photosynthesis in chloroplasts", lang="en")
    assert off_topic["in_diagram"] is False
    assert off_topic["answer"] == "It is not in this diagram."
