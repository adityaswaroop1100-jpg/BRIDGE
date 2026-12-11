"""Clean PDF generator (via fpdf2) for individual chapter study notes and complete class-board master books."""

from __future__ import annotations

from datetime import date
from fpdf import FPDF


_UNICODE_REPLACEMENTS = {
    "\u2192": "->",
    "\u21d2": "=>",
    "\u2194": "<->",
    "\u21cc": "<=>",
    "\u2264": "<=",
    "\u2265": ">=",
    "\u2260": "!=",
    "\u2248": "~=",
    "\u221e": "infinity",
    "\u221a": "sqrt",
    "\u00b0": " deg",
    "\u00d7": " x ",
    "\u00f7": " / ",
    "\u00b2": "^2",
    "\u00b3": "^3",
    "\u03c0": "pi",
    "\u03b8": "theta",
    "\u03b1": "alpha",
    "\u03b2": "beta",
    "\u03b3": "gamma",
    "\u03bb": "lambda",
    "\u03bc": "mu",
    "\u03b7": "eta",
    "\u03c1": "rho",
    "\u03a9": "Ohm",
    "\u0394": "delta ",
    "\u2206": "delta ",
    "\u2013": "-",
    "\u2014": "--",
    "\u2018": "'",
    "\u2019": "'",
    "\u201c": '"',
    "\u201d": '"',
    "\u2022": "*",
    "\u2208": "in",
    "\u222a": "U",
    "\u2229": "intersect",
    "\u22a5": "perp",
    "\u20b9": "Rs ",
}


def pdf_safe(text: str) -> str:
    """Normalize unicode math/currency symbols into crisp Latin-1 safe text for Helvetica PDF fonts."""
    if not text:
        return ""
    out = str(text)
    for src, dst in _UNICODE_REPLACEMENTS.items():
        out = out.replace(src, dst)
    # Strip any remaining non-latin-1 glyphs (e.g., Devanagari Hindi titles inside English PDF body)
    return out.encode("latin-1", "replace").decode("latin-1")


class BridgeStudyPDF(FPDF):
    def __init__(self, doc_title: str) -> None:
        super().__init__(orientation="P", unit="mm", format="A4")
        self.doc_title = pdf_safe(doc_title)
        self.set_auto_page_break(auto=True, margin=16)
        self.set_margins(15, 16, 15)

    def header(self) -> None:
        if self.page_no() == 1:
            return
        self.set_font("Helvetica", "I", 8)
        self.set_text_color(100, 116, 139)
        self.cell(0, 6, f"BRIDGE Study Notes | {self.doc_title}", align="L")
        self.ln(7)

    def footer(self) -> None:
        self.set_y(-12)
        self.set_font("Helvetica", "I", 8)
        self.set_text_color(100, 116, 139)
        self.cell(0, 6, f"Page {self.page_no()}/{{nb}}  |  Generated {date.today().isoformat()}  |  BRIDGE Learning", align="C")


def _write_wrapped(pdf: FPDF, text: str, line_h: float = 5.2) -> None:
    pdf.set_x(pdf.l_margin)
    pdf.multi_cell(pdf.epw, line_h, pdf_safe(text))


def _render_chapter_block(pdf: BridgeStudyPDF, section: dict, ch: dict) -> None:
    board = section["board"]
    grade = section["grade"]
    subject = section["subject"]

    # Chapter header banner
    pdf.set_fill_color(238, 242, 255)
    pdf.set_text_color(30, 41, 59)
    pdf.set_font("Helvetica", "B", 13)
    pdf.set_x(pdf.l_margin)
    pdf.multi_cell(
        pdf.epw,
        7,
        pdf_safe(f"{board} Class {grade} {subject}  |  Ch {ch['no']}: {ch['title_en']}"),
        fill=True,
    )
    pdf.ln(1.5)

    pdf.set_font("Helvetica", "I", 9)
    pdf.set_text_color(71, 85, 105)
    _write_wrapped(pdf, f"Unit: {ch['unit']}   |   Topics: {', '.join(ch.get('topics', []))}")
    pdf.ln(1)

    # Video Lecture Link
    pdf.set_font("Helvetica", "B", 9.5)
    pdf.set_text_color(79, 70, 229)
    pdf.set_x(pdf.l_margin)
    yt = ch.get("youtube_url", "")
    pdf.cell(pdf.epw, 5.5, pdf_safe(f"YouTube Lecture Link: {yt}"), link=yt if yt.startswith("http") else "")
    pdf.ln(6.5)

    notes = ch.get("notes", {})

    # 1. Core Concept
    pdf.set_font("Helvetica", "B", 10.5)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(pdf.epw, 5.5, "1. Core Concept & Theory Notes")
    pdf.ln(5.5)
    pdf.set_font("Helvetica", "", 9.5)
    pdf.set_text_color(51, 65, 85)
    _write_wrapped(pdf, notes.get("core_concept", ""))
    pdf.ln(2)

    # 2. Key Formulas, Laws & Rules
    pdf.set_font("Helvetica", "B", 10.5)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(pdf.epw, 5.5, "2. Key Formulas, Laws & Equations")
    pdf.ln(5.5)
    pdf.set_font("Helvetica", "", 9.5)
    pdf.set_text_color(51, 65, 85)
    for item in notes.get("formulas_laws", []):
        _write_wrapped(pdf, f"  * {item}")
    pdf.ln(2)

    # 3. Worked Example
    pdf.set_font("Helvetica", "B", 10.5)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(pdf.epw, 5.5, "3. Worked Exam Example")
    pdf.ln(5.5)
    pdf.set_font("Helvetica", "", 9.5)
    pdf.set_text_color(30, 64, 175)
    _write_wrapped(pdf, notes.get("worked_example", ""))
    pdf.ln(2)

    # 4. Common Mistakes to Avoid
    pdf.set_font("Helvetica", "B", 10.5)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(pdf.epw, 5.5, "4. Common Student Mistakes to Avoid")
    pdf.ln(5.5)
    pdf.set_font("Helvetica", "", 9.5)
    pdf.set_text_color(180, 83, 9)
    for err in notes.get("common_mistakes", []):
        _write_wrapped(pdf, f"  ! {err}")
    pdf.ln(3)

    # 5. Top 5 Important Practice Questions
    pdf.set_font("Helvetica", "B", 11)
    pdf.set_text_color(67, 56, 202)
    pdf.cell(pdf.epw, 6, "5. Five Must-Practice Exam Questions (with Hints & Step Solutions)")
    pdf.ln(6)

    for idx, q in enumerate(ch.get("important_questions", []), start=1):
        pdf.set_font("Helvetica", "B", 9.5)
        pdf.set_text_color(15, 23, 42)
        _write_wrapped(pdf, f"Q{idx} [{q['marks']}]: {q['question']}")
        pdf.set_font("Helvetica", "I", 9)
        pdf.set_text_color(71, 85, 105)
        _write_wrapped(pdf, f"   Hint: {q['hint']}")
        pdf.set_font("Helvetica", "", 9)
        pdf.set_text_color(21, 128, 61)
        _write_wrapped(pdf, f"   Solution: {q['solution']}")
        pdf.ln(1.8)


def build_chapter_pdf_bytes(section: dict, chapter: dict) -> bytes:
    """Render a standalone printable PDF sheet for one CBSE/ICSE chapter."""
    title = f"{section['board']} Class {section['grade']} {section['subject']} - Ch {chapter['no']}: {chapter['title_en']}"
    pdf = BridgeStudyPDF(title)
    pdf.alias_nb_pages()
    pdf.add_page()
    _render_chapter_block(pdf, section, chapter)
    return bytes(pdf.output())


def build_class_board_pdf_bytes(board: str, grade: str, class_sections: list[dict]) -> bytes:
    """Render a complete printable Class & Board master study compendium (Syllabus + Notes + YouTube Links + 5 Qs/Ch)."""
    board_u = board.upper()
    title = f"{board_u} Class {grade} Complete Syllabus, PDF Notes & 5 Important Questions/Chapter"
    pdf = BridgeStudyPDF(title)
    pdf.alias_nb_pages()

    # Cover Page
    pdf.add_page()
    pdf.set_fill_color(30, 27, 75)
    pdf.rect(0, 0, 210, 72, style="F")
    pdf.set_text_color(255, 255, 255)
    pdf.set_y(20)
    pdf.set_font("Helvetica", "B", 22)
    pdf.cell(0, 10, f"BRIDGE  |  {board_u} CLASS {grade} MASTER STUDY BOOK", align="C")
    pdf.ln(12)
    pdf.set_font("Helvetica", "", 12)
    subjects_str = ", ".join(s["subject"] for s in class_sections)
    pdf.cell(0, 7, pdf_safe(f"Subjects Included: {subjects_str}"), align="C")
    pdf.ln(8)
    total_ch = sum(len(s["chapters"]) for s in class_sections)
    pdf.cell(0, 7, f"{total_ch} Chapters  |  Deep Revision Notes  |  YouTube Lectures  |  {total_ch * 5} Exam Questions", align="C")

    pdf.set_y(85)
    pdf.set_text_color(15, 23, 42)
    pdf.set_font("Helvetica", "B", 13)
    pdf.cell(0, 8, "Table of Contents & Subject Playlists")
    pdf.ln(9)

    for sec in class_sections:
        pdf.set_font("Helvetica", "B", 11)
        pdf.set_text_color(67, 56, 202)
        pdf.cell(0, 6.5, pdf_safe(f"{sec['subject']} ({len(sec['chapters'])} Chapters)"))
        pdf.ln(6)
        pdf.set_font("Helvetica", "I", 8.5)
        pdf.set_text_color(71, 85, 105)
        pl_url = sec.get("playlist_url", "")
        pdf.cell(0, 5, pdf_safe(f"Subject Playlist: {pl_url}"), link=pl_url if pl_url.startswith("http") else "")
        pdf.ln(5.5)
        pdf.set_font("Helvetica", "", 9.2)
        pdf.set_text_color(30, 41, 59)
        for ch in sec["chapters"]:
            _write_wrapped(pdf, f"   Ch {ch['no']:>2}: {ch['title_en']} ({ch['unit']})", line_h=4.6)
        pdf.ln(3)

    # Subject & Chapter pages
    for sec in class_sections:
        for ch in sec["chapters"]:
            pdf.add_page()
            _render_chapter_block(pdf, sec, ch)

    return bytes(pdf.output())
