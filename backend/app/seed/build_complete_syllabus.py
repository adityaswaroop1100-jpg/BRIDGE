"""Compile complete CBSE (Class 8-10 Maths & Science) and CISCE ICSE (Class 8-10 Maths, Physics, Chemistry, Biology) syllabus JSON."""

from __future__ import annotations

import json
from pathlib import Path

from .curriculum.cbse_maths import get_cbse_maths_sections
from .curriculum.cbse_science import get_cbse_science_sections
from .curriculum.icse_maths import get_icse_maths_sections
from .curriculum.icse_physics_chem import (
    get_icse_chemistry_sections,
    get_icse_physics_sections,
)
from .curriculum.icse_biology import get_icse_biology_sections


SUBJECT_ORDER = {
    "Mathematics": 1,
    "Science": 2,
    "Physics": 2,
    "Chemistry": 3,
    "Biology": 4,
}


def compile_syllabus() -> list[dict]:
    sections = (
        get_cbse_maths_sections()
        + get_cbse_science_sections()
        + get_icse_maths_sections()
        + get_icse_physics_sections()
        + get_icse_chemistry_sections()
        + get_icse_biology_sections()
    )

    # Order cleanly by board -> grade (8, 9, 10) -> subject (Maths, Physics, Chemistry, Biology)
    sections.sort(
        key=lambda s: (
            0 if s["board"] == "CBSE" else 1,
            int(s["grade"]),
            SUBJECT_ORDER.get(s["subject"], 99),
        )
    )

    seen_chapter_ids: set[str] = set()
    for section in sections:
        most_asked: list[dict] = []
        chapters = section["chapters"]
        assert len(chapters) >= 3, f"Section {section['board']} {section['grade']} {section['subject']} too small"
        for ch in chapters:
            cid = ch["id"]
            assert cid not in seen_chapter_ids, f"Duplicate chapter id: {cid}"
            seen_chapter_ids.add(cid)
            qs = ch.get("important_questions", [])
            assert len(qs) == 5, f"Chapter {cid} must have 5 important questions, got {len(qs)}"
            notes = ch.get("notes", {})
            assert notes.get("core_concept") and notes.get("formulas_laws") and notes.get("worked_example"), (
                f"Chapter {cid} missing deep notes"
            )
            assert ch.get("youtube_url", "").startswith("https://www.youtube.com/"), (
                f"Invalid YouTube URL in {cid}"
            )
            # Pick highest-mark exam question per chapter into section's Most Asked Questions feed
            top_q = max(
                enumerate(qs, start=1),
                key=lambda item: (int(item[1]["marks"][0]) if item[1]["marks"][0].isdigit() else 2, item[0]),
            )[1]
            most_asked.append(
                {
                    "id": top_q["id"],
                    "chapter": f"Ch {ch['no']}: {ch['title_en']}",
                    "marks": top_q["marks"],
                    "frequency": f"{section['board']} Exam Essential",
                    "question_en": top_q["question"],
                    "question_hi": f"{ch['title_hi']} — परीक्षा महत्वपूर्ण प्रश्न ({top_q['marks']})",
                    "hint_en": top_q["hint"],
                    "solution": top_q["solution"],
                }
            )
        section["most_asked_questions"] = most_asked
    return sections


def write_syllabus_json(target: Path | None = None) -> tuple[Path, int, int]:
    out_path = target or (Path(__file__).resolve().parent / "syllabus_cbse_icse.json")
    sections = compile_syllabus()
    out_path.write_text(json.dumps(sections, ensure_ascii=False, indent=2), encoding="utf-8")
    total_chapters = sum(len(s["chapters"]) for s in sections)
    return out_path, len(sections), total_chapters


if __name__ == "__main__":
    path, sec_count, ch_count = write_syllabus_json()
    print(f"Wrote {sec_count} sections, {ch_count} chapters ({ch_count * 5} important questions) -> {path}")
