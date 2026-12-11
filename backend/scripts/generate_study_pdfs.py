"""Compile syllabus JSON and generate all 6 complete Class-Board Master PDF study books into /study_docs."""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BACKEND_DIR = ROOT / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.engine.pdf_notes import build_class_board_pdf_bytes
from app.seed.build_complete_syllabus import write_syllabus_json


DOCS = [
    ("CBSE", "8", "CBSE_Class_8_Maths_Science_Notes.pdf"),
    ("CBSE", "9", "CBSE_Class_9_Maths_Science_Notes.pdf"),
    ("CBSE", "10", "CBSE_Class_10_Maths_Science_Notes.pdf"),
    ("ICSE", "8", "ICSE_Class_8_Maths_Physics_Chemistry_Biology_Notes.pdf"),
    ("ICSE", "9", "ICSE_Class_9_Maths_Physics_Chemistry_Biology_Notes.pdf"),
    ("ICSE", "10", "ICSE_Class_10_Maths_Physics_Chemistry_Biology_Notes.pdf"),
]


def main() -> None:
    json_path, sec_count, ch_count = write_syllabus_json()
    print(f"Compiled {sec_count} sections, {ch_count} chapters -> {json_path}")
    sections = json.loads(json_path.read_text(encoding="utf-8"))

    docs_dir = ROOT / "study_docs"
    docs_dir.mkdir(parents=True, exist_ok=True)

    for board, grade, filename in DOCS:
        matching = [s for s in sections if s["board"] == board and s["grade"] == grade]
        pdf_bytes = build_class_board_pdf_bytes(board, grade, matching)
        out = docs_dir / filename
        out.write_bytes(pdf_bytes)
        print(f"Generated {out} ({len(pdf_bytes):,} bytes, {len(matching)} subjects, {sum(len(s['chapters']) for s in matching)} chapters)")


if __name__ == "__main__":
    main()
