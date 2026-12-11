"""60-second bilingual lesson and Catch the Bug routes."""

from datetime import datetime, timezone
import json
from pathlib import Path
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.ai.gemini import write_lesson_ai
from app.auth import enforce_student_access, get_optional_user
from app.db import get_db
from app.engine.bugs import BUG_BY_ID, BUG_RULES
from app.engine.retest import schedule_retest
from app.engine.spoken_math import to_spoken
from app.models import BugRecord, User
from app.seed.loader import load_lessons

router = APIRouter(prefix="/api", tags=["learning"])
STUDY_MATERIALS_PATH = Path(__file__).resolve().parent.parent / "seed" / "study_materials.json"
SYLLABUS_PATH = Path(__file__).resolve().parent.parent / "seed" / "syllabus_cbse_icse.json"


CATCH_EXAMPLES: dict[str, dict[str, object]] = {
    "square_of_sum": {
        "prompt_en": "Find the wrong line in Rohit's solution for expanding (x + 4)^2:",
        "prompt_hi": "रोहित के (x + 4)^2 के हल में गलत पंक्ति पहचानिए:",
        "lines": ["(x + 4)^2", "x^2 + 16", "x^2 + 16"],
        "bug_line_index": 1,
        "explanation_en": "Line 2 dropped the middle term 2*x*4 = 8*x. Correct step: x^2 + 8*x + 16.",
        "explanation_hi": "दूसरी पंक्ति में बीच का पद 2*x*4 = 8*x छूट गया। सही चरण: x^2 + 8*x + 16।",
    },
    "sign_not_flipped_on_transposition": {
        "prompt_en": "Find the wrong line in this equation solution:",
        "prompt_hi": "इस समीकरण के हल में गलत पंक्ति पहचानिए:",
        "lines": ["4*x + 5 = 21", "4*x = 21 + 5", "4*x = 26", "x = 13/2"],
        "bug_line_index": 1,
        "explanation_en": "Moving +5 across = must flip it to -5: 4*x = 21 - 5 = 16, so x = 4.",
        "explanation_hi": "बराबर (=) के पार जाने पर +5 को -5 होना चाहिए: 4*x = 21 - 5 = 16, यानी x = 4।",
    },
    "negative_not_distributed": {
        "prompt_en": "Find the wrong line in simplifying 6*x - (2*x + 5):",
        "prompt_hi": "6*x - (2*x + 5) को सरल करने में गलत पंक्ति पहचानिए:",
        "lines": ["6*x - (2*x + 5)", "6*x - 2*x + 5", "4*x + 5"],
        "bug_line_index": 1,
        "explanation_en": "The minus sign outside flips +5 to -5 as well: 6*x - 2*x - 5 = 4*x - 5.",
        "explanation_hi": "बाहर के ऋण चिह्न से अंदर का +5 भी -5 हो जाएगा: 6*x - 2*x - 5 = 4*x - 5।",
    },
    "cancel_across_addition": {
        "prompt_en": "Find the wrong line in simplifying (x + 8)/x:",
        "prompt_hi": "(x + 8)/x को सरल करने में गलत पंक्ति पहचानिए:",
        "lines": ["(x + 8)/x", "8"],
        "bug_line_index": 1,
        "explanation_en": "You cannot cancel x across a + sign. Correct form: 1 + 8/x.",
        "explanation_hi": "जोड़ (+) के चिह्न के पार x को काटा नहीं जा सकता। सही रूप: 1 + 8/x।",
    },
    "distribute_to_first_term_only": {
        "prompt_en": "Find the wrong line in expanding 4*(x + 3):",
        "prompt_hi": "4*(x + 3) का विस्तार करने में गलत पंक्ति पहचानिए:",
        "lines": ["4*(x + 3)", "4*x + 3"],
        "bug_line_index": 1,
        "explanation_en": "Multiply 4 with 3 as well: 4*x + 12.",
        "explanation_hi": "4 की गुणा 3 से भी होनी चाहिए: 4*x + 12।",
    },
    "add_unlike_terms": {
        "prompt_en": "Find the wrong line in simplifying 3*x + 4*y:",
        "prompt_hi": "3*x + 4*y को सरल करने में गलत पंक्ति पहचानिए:",
        "lines": ["3*x + 4*y", "7*x*y"],
        "bug_line_index": 1,
        "explanation_en": "3*x and 4*y are unlike terms and cannot combine into 7*x*y.",
        "explanation_hi": "3*x और 4*y असमान पद हैं, इन्हें जोड़कर 7*x*y नहीं बनाया जा सकता।",
    },
    "coefficient_not_squared": {
        "prompt_en": "Find the wrong line in simplifying (3*x)^2:",
        "prompt_hi": "(3*x)^2 को सरल करने में गलत पंक्ति पहचानिए:",
        "lines": ["(3*x)^2", "3*x^2"],
        "bug_line_index": 1,
        "explanation_en": "Both 3 and x must be squared: 3^2 * x^2 = 9*x^2.",
        "explanation_hi": "3 और x दोनों का वर्ग होना चाहिए: 3^2 * x^2 = 9*x^2।",
    },
    "sqrt_of_sum": {
        "prompt_en": "Find the wrong line in simplifying sqrt(9 + 16):",
        "prompt_hi": "sqrt(9 + 16) को सरल करने में गलत पंक्ति पहचानिए:",
        "lines": ["sqrt(9 + 16)", "3 + 4", "7"],
        "bug_line_index": 1,
        "explanation_en": "Add inside the square root first: sqrt(25) = 5, not 3 + 4.",
        "explanation_hi": "पहले वर्गमूल के अंदर जोड़ें: sqrt(25) = 5, न कि 3 + 4।",
    },
    "divide_one_term_only": {
        "prompt_en": "Find the wrong line in simplifying (6*x + 4)/2:",
        "prompt_hi": "(6*x + 4)/2 को सरल करने में गलत पंक्ति पहचानिए:",
        "lines": ["(6*x + 4)/2", "3*x + 4"],
        "bug_line_index": 1,
        "explanation_en": "Divide both 6*x and 4 by 2: 3*x + 2.",
        "explanation_hi": "6*x और 4 दोनों को 2 से भाग दें: 3*x + 2।",
    },
    "zero_product_misuse": {
        "prompt_en": "Find the wrong line in solving (x - 1)*(x - 4) = 4:",
        "prompt_hi": "(x - 1)*(x - 4) = 4 हल करने में गलत पंक्ति पहचानिए:",
        "lines": ["(x - 1)*(x - 4) = 4", "x - 1 = 4 or x - 4 = 4", "x = 5 or x = 8"],
        "bug_line_index": 1,
        "explanation_en": "The right-hand side is 4, not 0, so you must expand first: x^2 - 5*x = 0 -> x = 0 or x = 5.",
        "explanation_hi": "दाईं ओर 0 नहीं बल्कि 4 है, इसलिए पहले विस्तार करें: x^2 - 5*x = 0 -> x = 0 या x = 5।",
    },
    "negative_times_negative": {
        "prompt_en": "Find the wrong line in simplifying (-2)*(-5*x):",
        "prompt_hi": "(-2)*(-5*x) को सरल करने में गलत पंक्ति पहचानिए:",
        "lines": ["(-2)*(-5*x)", "-10*x"],
        "bug_line_index": 1,
        "explanation_en": "Negative times negative is positive: +10*x.",
        "explanation_hi": "ऋण गुणा ऋण हमेशा धन होता है: +10*x।",
    },
    "root_sign_flip": {
        "prompt_en": "Find the wrong line in solving (x - 4)*(x - 1) = 0:",
        "prompt_hi": "(x - 4)*(x - 1) = 0 हल करने में गलत पंक्ति पहचानिए:",
        "lines": ["(x - 4)*(x - 1) = 0", "x = -4 or x = -1"],
        "bug_line_index": 1,
        "explanation_en": "Set each factor to 0: x - 4 = 0 gives x = 4, and x - 1 = 0 gives x = 1.",
        "explanation_hi": "हर गुणनखंड को 0 रखें: x - 4 = 0 से x = 4 और x - 1 = 0 से x = 1 मिलता है।",
    },
    "quadratic_formula_b_sign": {
        "prompt_en": "Find the wrong line when using the quadratic formula for x^2 + 5*x + 6 = 0:",
        "prompt_hi": "x^2 + 5*x + 6 = 0 में द्विघात सूत्र लगाते समय गलत पंक्ति पहचानिए:",
        "lines": ["x^2 + 5*x + 6 = 0", "x = (5 +- sqrt(25 - 24))/2", "x = 3 or x = 2"],
        "bug_line_index": 1,
        "explanation_en": "The formula begins with -b = -5, not +5.",
        "explanation_hi": "सूत्र की शुरुआत -b = -5 से होती है, +5 से नहीं।",
    },
    "exponents_multiplied_not_added": {
        "prompt_en": "Find the wrong line in simplifying x^3 * x^4:",
        "prompt_hi": "x^3 * x^4 को सरल करने में गलत पंक्ति पहचानिए:",
        "lines": ["x^3 * x^4", "x^12"],
        "bug_line_index": 1,
        "explanation_en": "Add exponents when multiplying same bases: x^(3 + 4) = x^7.",
        "explanation_hi": "समान आधार गुणा होने पर घातांक जुड़ते हैं: x^(3 + 4) = x^7।",
    },
    "fraction_add_across": {
        "prompt_en": "Find the wrong line in adding 1/2 + 1/4:",
        "prompt_hi": "1/2 + 1/4 को जोड़ने में गलत पंक्ति पहचानिए:",
        "lines": ["1/2 + 1/4", "(1 + 1)/(2 + 4)", "2/6"],
        "bug_line_index": 1,
        "explanation_en": "Use a common denominator (4): 2/4 + 1/4 = 3/4.",
        "explanation_hi": "समान हर (4) लें: 2/4 + 1/4 = 3/4।",
    },
}


class CatchAnswerRequest(BaseModel):
    student_id: str
    bug_id: str
    selected_line_index: int


@router.get("/bugs")
def list_all_bugs():
    """Return metadata for all 15 algebra misconception rules."""
    return {
        "bugs": [
            {
                "id": r.id,
                "number": r.number,
                "name_en": r.name_en,
                "name_hi": r.name_hi,
                "prerequisite_en": r.prerequisite_en,
                "prerequisite_hi": r.prerequisite_hi,
                "example": r.example,
                "example_wrong": r.example_wrong,
                "lesson_id": r.lesson_id,
            }
            for r in BUG_RULES
        ]
    }


@router.get("/lesson/{bug_id}")
def get_lesson(bug_id: str, lang: str = Query(default="en")):
    """Return the 60-second micro-lesson for a bug in Hindi or English."""
    rule = BUG_BY_ID.get(bug_id)
    if rule is None:
        raise HTTPException(status_code=404, detail="Bug not found")

    lessons = {l["bug_id"]: l for l in load_lessons()}
    lesson = lessons.get(bug_id)
    if lesson is not None:
        if lang == "hi":
            return {
                "bug_id": bug_id,
                "lesson_id": lesson["id"],
                "lang": "hi",
                "title": lesson["title_hi"],
                "prerequisite": lesson["prerequisite_hi"],
                "body": lesson["body_hi"],
                "example": lesson["example_hi"],
                "spoken_text": f"{lesson['title_hi']}। {lesson['body_hi']} {lesson['example_hi']}",
            }
        return {
            "bug_id": bug_id,
            "lesson_id": lesson["id"],
            "lang": "en",
            "title": lesson["title_en"],
            "prerequisite": lesson["prerequisite_en"],
            "body": lesson["body_en"],
            "example": lesson["example_en"],
            "spoken_text": f"{lesson['title_en']}. {lesson['body_en']} {lesson['example_en']}",
        }

    ai_lesson = write_lesson_ai(
        bug_id=bug_id,
        bug_name=rule.name_hi if lang == "hi" else rule.name_en,
        prerequisite=rule.prerequisite_hi if lang == "hi" else rule.prerequisite_en,
        lang=lang,
    )
    if ai_lesson:
        return {"bug_id": bug_id, "lesson_id": rule.lesson_id, "lang": lang, **ai_lesson}
    raise HTTPException(status_code=404, detail="Lesson not found")


@router.get("/catch/{bug_id}")
def get_catch_the_bug(bug_id: str, lang: str = Query(default="en")):
    """Return a solved example containing exactly the specified bug."""
    if bug_id not in BUG_BY_ID or bug_id not in CATCH_EXAMPLES:
        raise HTTPException(status_code=404, detail="Catch example not found for bug")
    ex = CATCH_EXAMPLES[bug_id]
    lines: list[str] = list(ex["lines"])  # type: ignore[arg-type]
    spoken_lines = []
    for ln in lines:
        try:
            spoken_lines.append(to_spoken(ln, lang=lang))
        except Exception:
            spoken_lines.append(ln)
    return {
        "bug_id": bug_id,
        "prompt": ex["prompt_hi"] if lang == "hi" else ex["prompt_en"],
        "prompt_en": ex["prompt_en"],
        "prompt_hi": ex["prompt_hi"],
        "lines": lines,
        "spoken_lines": spoken_lines,
        "bug_line_index": ex["bug_line_index"],
    }


@router.post("/catch/answer")
def submit_catch_answer(
    payload: CatchAnswerRequest,
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Check whether the student spotted the broken line; if yes, schedule 3-day retest."""
    enforce_student_access(payload.student_id, actor, db)
    ex = CATCH_EXAMPLES.get(payload.bug_id)
    if ex is None:
        raise HTTPException(status_code=404, detail="Bug not found")

    expected_idx = int(ex["bug_line_index"])  # type: ignore[arg-type]
    correct = payload.selected_line_index == expected_idx

    record = (
        db.query(BugRecord)
        .filter(BugRecord.student_id == payload.student_id, BugRecord.bug_id == payload.bug_id)
        .first()
    )

    retest_due_iso = None
    status = record.status if record else "active"
    if correct:
        now = datetime.now(timezone.utc)
        if record is None:
            record = BugRecord(
                id=f"br-{uuid.uuid4().hex[:10]}",
                student_id=payload.student_id,
                bug_id=payload.bug_id,
                status="repaired",
                hits=2,
                applicable_count=2,
                evidence_attempt_ids=json.dumps([]),
                found_at=now,
            )
            db.add(record)
        schedule_retest(record, days=3, now=now)
        db.commit()
        db.refresh(record)
        status = "repaired_pending_retest"
        retest_due_iso = record.retest_due.isoformat() if record.retest_due else None

    return {
        "correct": correct,
        "expected_line_index": expected_idx,
        "explanation_en": ex["explanation_en"],
        "explanation_hi": ex["explanation_hi"],
        "bug_status": status,
        "retest_due": retest_due_iso,
    }


@router.get("/study-materials")
def list_study_materials(grade: str = Query(default="all")):
    """Return Class 8, 9, and 10 bilingual study guides with verified YouTube explanations and mini-quizzes."""
    items = json.loads(STUDY_MATERIALS_PATH.read_text(encoding="utf-8"))
    if grade in ("8", "9", "10"):
        items = [item for item in items if str(item.get("grade")) == grade]
    return {"materials": items, "total": len(items), "grades": ["8", "9", "10"]}


@router.get("/syllabus")
def list_cbse_icse_syllabus(
    board: str = Query(default="all"),
    grade: str = Query(default="all"),
    subject: str = Query(default="all"),
):
    """Return complete CBSE (Maths & Science) and ICSE (Maths, Physics, Chemistry, Biology) Class 8-10 syllabus."""
    sections = json.loads(SYLLABUS_PATH.read_text(encoding="utf-8"))
    if board.upper() in ("CBSE", "ICSE"):
        sections = [s for s in sections if s["board"] == board.upper()]
    if grade in ("8", "9", "10"):
        sections = [s for s in sections if s["grade"] == grade]
    if subject == "Science":
        sections = [s for s in sections if s["subject"] in ("Science", "Physics", "Chemistry", "Biology")]
    elif subject in ("Mathematics", "Physics", "Chemistry", "Biology"):
        sections = [s for s in sections if s["subject"] == subject]
    total_chapters = sum(len(s.get("chapters", [])) for s in sections)
    return {"sections": sections, "total_sections": len(sections), "total_chapters": total_chapters}


@router.get("/syllabus/chapter/{chapter_id}/notes.pdf")
def download_chapter_notes_pdf(chapter_id: str):
    """Generate and stream downloadable PDF notes + YouTube link + 5 important questions for a chapter."""
    from fastapi import HTTPException
    from fastapi.responses import Response
    from app.engine.pdf_notes import build_chapter_pdf_bytes

    sections = json.loads(SYLLABUS_PATH.read_text(encoding="utf-8"))
    for sec in sections:
        for ch in sec.get("chapters", []):
            if ch.get("id") == chapter_id:
                pdf_bytes = build_chapter_pdf_bytes(sec, ch)
                safe_name = f"{sec['board']}_Class_{sec['grade']}_{sec['subject']}_Ch{ch['no']}_Notes.pdf".replace(" ", "_")
                return Response(
                    content=pdf_bytes,
                    media_type="application/pdf",
                    headers={"Content-Disposition": f'attachment; filename="{safe_name}"'},
                )
    raise HTTPException(status_code=404, detail=f"Syllabus chapter '{chapter_id}' not found")


@router.get("/syllabus/document/{board}/{grade}.pdf")
def download_class_board_pdf(board: str, grade: str):
    """Download complete Master Class-Board PDF compendium (Syllabus + Deep Notes + YouTube Links + 5 Qs/Chapter)."""
    from fastapi import HTTPException
    from fastapi.responses import Response
    from app.engine.pdf_notes import build_class_board_pdf_bytes

    board_u = board.upper()
    if board_u not in ("CBSE", "ICSE") or grade not in ("8", "9", "10"):
        raise HTTPException(status_code=404, detail="Invalid board or grade")

    doc_map = {
        ("CBSE", "8"): "CBSE_Class_8_Maths_Science_Notes.pdf",
        ("CBSE", "9"): "CBSE_Class_9_Maths_Science_Notes.pdf",
        ("CBSE", "10"): "CBSE_Class_10_Maths_Science_Notes.pdf",
        ("ICSE", "8"): "ICSE_Class_8_Maths_Physics_Chemistry_Biology_Notes.pdf",
        ("ICSE", "9"): "ICSE_Class_9_Maths_Physics_Chemistry_Biology_Notes.pdf",
        ("ICSE", "10"): "ICSE_Class_10_Maths_Physics_Chemistry_Biology_Notes.pdf",
    }
    filename = doc_map[(board_u, grade)]
    prebaked = Path(__file__).resolve().parents[3] / "study_docs" / filename
    if prebaked.is_file():
        pdf_bytes = prebaked.read_bytes()
    else:
        sections = json.loads(SYLLABUS_PATH.read_text(encoding="utf-8"))
        matching = [s for s in sections if s["board"] == board_u and s["grade"] == grade]
        pdf_bytes = build_class_board_pdf_bytes(board_u, grade, matching)

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
