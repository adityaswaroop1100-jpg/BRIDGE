"""Tests for grounded AI Tutor endpoint (/api/ai/explain)."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_ai_explain_science_visual_grounded():
    resp = client.post(
        "/api/ai/explain",
        json={
            "mode": "science_visual",
            "question": "What common mistake should I avoid in board exams?",
            "lang": "en",
            "context": {
                "title": "Balancing Chemical Equations",
                "short_desc": "Atoms are conserved on both sides.",
                "formula": "Atoms(LHS) = Atoms(RHS)",
                "common_mistake": "Never change chemical subscripts like H2O to H2O2.",
            },
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["grounded_in"] == "VisualSpec"
    assert data["engine"] in ("gemini-2.5-flash", "grounded-offline-engine")
    assert "subscript" in data["answer"].lower() or len(data["answer"]) > 20


def test_ai_explain_algebra_step_grounded():
    resp = client.post(
        "/api/ai/explain",
        json={
            "mode": "algebra_step",
            "question": "Give me a simple analogy for this mistake",
            "lang": "en",
            "context": {
                "broken_line": "x^2 + 9",
                "expected_answer": "x^2 + 6*x + 9",
                "bug_name": "Missing middle term 2ab",
                "feedback": "Remember (a + b)^2 = a^2 + 2ab + b^2.",
            },
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["grounded_in"] == "SymPy Verification Proof"
    assert "x^2 + 6*x + 9" in data["answer"] or len(data["answer"]) > 20
