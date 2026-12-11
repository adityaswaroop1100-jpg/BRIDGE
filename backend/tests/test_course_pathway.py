"""Tests for the 49-skill BRIDGE Algebra Pathway Course, 31-bug library, placement & API routes."""

from fastapi.testclient import TestClient

from app.engine.course import (
    CORE_SKILLS_COUNT,
    COURSE_OUTCOMES,
    COURSE_SKILLS,
    COURSE_UNITS,
    MASTERY_SETS_COUNT,
    validate_course_acyclic,
)
from app.engine.course_bugs import list_all_course_bugs, match_course_bugs
from app.main import app

client = TestClient(app)


def test_course_structure_counts_and_dag():
    assert validate_course_acyclic() is True
    assert len(COURSE_OUTCOMES) == 8
    assert len(COURSE_UNITS) == 9
    assert CORE_SKILLS_COUNT == 49
    assert MASTERY_SETS_COUNT == 4
    assert len(COURSE_SKILLS) == 53


def test_31_bugs_and_n_rules_matching():
    all_bugs = list_all_course_bugs()
    assert len(all_bugs) == 31
    codes = {b["code"] for b in all_bugs}
    assert "B1" in codes and "B15" in codes
    assert "N1" in codes and "N16" in codes

    # N1: (x + 3)^2 -> x^2 + 3*x + 9 (missing 2)
    m_n1 = match_course_bugs("(x + 3)^2", "x^2 + 3*x + 9", ("N1",))
    assert any(m["code"] == "N1" for m in m_n1)

    # N3: (x - 3)^2 -> x^2 + 6x + 9 (wrong sign on middle term)
    m_n3 = match_course_bugs("(x - 3)^2", "x^2 + 6x + 9", ("N3",))
    assert any(m["code"] == "N3" for m in m_n3)

    # N15: x^2 = 9 -> x = 3 (dropped negative root)
    m_n15 = match_course_bugs("x^2 = 9", "x = 3", ("N15",))
    assert any(m["code"] == "N15" for m in m_n15)

    # N16: degree of x^2 + x + 1 read as 3 terms
    m_n16 = match_course_bugs("x^2 + x + 1", "3", ("N16",))
    assert any(m["code"] == "N16" for m in m_n16)


def test_course_pathway_api_hides_unit_0_until_unlocked():
    res = client.get("/api/course/pathway?lang=en")
    assert res.status_code == 200
    data = res.json()
    assert data["core_skills_count"] == 49
    assert data["mastery_sets_count"] == 4
    assert data["total_bugs_count"] == 31
    assert data["unit_0_unlocked"] is False
    assert [u["id"] for u in data["units"]] == [1, 2, 3, 4, 5, 6, 7, 8]

    res_all = client.get("/api/course/pathway?lang=en&show_foundations=true")
    assert res_all.status_code == 200
    assert [u["id"] for u in res_all.json()["units"]] == [0, 1, 2, 3, 4, 5, 6, 7, 8]


def test_course_bugs_and_skill_detail_endpoints():
    bugs_res = client.get("/api/course/bugs")
    assert bugs_res.status_code == 200
    assert bugs_res.json()["total"] == 31

    skill_res = client.get("/api/course/skills/I1?lang=en")
    assert skill_res.status_code == 200
    sk = skill_res.json()
    assert sk["code"] == "I1"
    assert len(sk["problems"]) == 3
    assert len(sk["term_bridge"]) >= 1


def test_course_placement_and_sympy_check():
    # Failing foundation F1 unlocks Unit 0
    bad_place = client.post(
        "/api/course/placement",
        json={"answers": {"PL1": "-11", "PL2": "3/4", "PL3": "23", "PL4": "17", "PL5": "-2x+10", "PL6": "4"}},
    )
    assert bad_place.status_code == 200
    bp = bad_place.json()
    assert bp["unlock_unit_0"] is True
    assert "F1" in bp["failing_prerequisites"]

    # Passing all placement items keeps Unit 0 hidden and recommends I1
    good_place = client.post(
        "/api/course/placement",
        json={"answers": {"PL1": "-5", "PL2": "3/4", "PL3": "23", "PL4": "17", "PL5": "-2x+10", "PL6": "4"}},
    )
    assert good_place.status_code == 200
    gp = good_place.json()
    assert gp["unlock_unit_0"] is False
    assert gp["recommended_skill"] == "I1"

    # SymPy skill check: correct vs bug match
    ok_res = client.post(
        "/api/course/skills/I1/check",
        json={"problem_idx": 0, "steps_text": "(x+4)^2\nx^2 + 8x + 16"},
    )
    assert ok_res.status_code == 200
    assert ok_res.json()["is_correct"] is True

    err_res = client.post(
        "/api/course/skills/I1/check",
        json={"problem_idx": 0, "steps_text": "(x+4)^2\nx^2 + 16"},
    )
    assert err_res.status_code == 200
    er = err_res.json()
    assert er["is_correct"] is False
    assert any(b["code"] == "B1" for b in er["matched_bugs"])
    assert er["prerequisite_route"] is not None


def test_check_homework_handles_noisy_ocr_without_500():
    noisy = (
        "a Algebra: Expanding. ( x+4)2 = =\n"
        "Note: (x+4) # x?+1@!\n"
        "(x+4)^2\n"
        "x^2 + 16"
    )
    res = client.post("/api/check-homework", json={"steps_text": noisy, "lang": "en", "save": False})
    assert res.status_code == 200
    data = res.json()
    statuses = [lc["status"] for lc in data["line_checks"]]
    assert statuses[0] == "unparsed"
    assert statuses[1] == "unparsed"
    assert statuses[2] == "start"
    assert statuses[3] == "broken"
    assert any(b["bug_id"] == "square_of_sum" for b in data["matched_bugs"])


def test_camera_scan_ocr_to_check_homework_e2e():
    import io
    import shutil
    from PIL import Image, ImageDraw, ImageFont

    if not shutil.which("tesseract"):
        return

    img = Image.new("RGB", (900, 320), color=(255, 255, 255))
    draw = ImageDraw.Draw(img)
    font = ImageFont.load_default(size=36)
    draw.text((28, 24), "Algebra: Expanding", fill=(0, 0, 0), font=font)
    draw.text((28, 96), "(x + 4)^2", fill=(0, 0, 0), font=font)
    draw.text((28, 168), "x^2 + 16", fill=(0, 0, 0), font=font)
    buf = io.BytesIO()
    img.save(buf, format="PNG")

    parse_res = client.post(
        "/api/attempts/parse",
        files={"file": ("camera_scan.png", buf.getvalue(), "image/png")},
        data={"lang": "en"},
    )
    assert parse_res.status_code == 200
    parsed = parse_res.json()
    assert parsed["input_type"] == "photo"
    assert len(parsed["lines"]) >= 2

    all_text = "\n".join(line["latex"] for line in parsed["lines"])
    chk_res = client.post("/api/check-homework", json={"steps_text": all_text, "lang": "en", "save": False})
    assert chk_res.status_code == 200
    chk = chk_res.json()
    assert "line_checks" in chk
    assert len(chk["line_checks"]) >= 2
