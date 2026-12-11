"""Deep CBSE & CISCE ICSE Class 8-10 curriculum builders."""

from __future__ import annotations


def make_chapter(
    cid: str,
    no: int,
    unit: str,
    title_en: str,
    title_hi: str,
    topics: list[str],
    core_concept: str,
    formulas_laws: list[str],
    worked_example: str,
    common_mistakes: list[str],
    youtube_url: str,
    questions: list[tuple[str, str, str, str]],
    practice_bug: str | None = None,
) -> dict:
    """Build a normalized deeply-detailed syllabus chapter with exactly 5 important questions."""
    assert len(questions) == 5, f"Chapter {cid} must have 5 questions, got {len(questions)}"
    return {
        "id": cid,
        "no": no,
        "unit": unit,
        "title_en": title_en,
        "title_hi": title_hi,
        "topics": topics,
        "youtube_url": youtube_url,
        "practice_bug": practice_bug,
        "notes": {
            "core_concept": core_concept,
            "formulas_laws": formulas_laws,
            "worked_example": worked_example,
            "common_mistakes": common_mistakes,
        },
        "important_questions": [
            {
                "id": f"{cid}-q{i}",
                "marks": marks,
                "question": q_text,
                "hint": hint,
                "solution": sol,
            }
            for i, (marks, q_text, hint, sol) in enumerate(questions, start=1)
        ],
    }
