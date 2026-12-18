"""SymPy diagnosis and Diagnostic Twin routes."""

from __future__ import annotations

from datetime import datetime, timezone
import json
from typing import Any
import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

import sympy as sp

from app.ai.gemini import suggest_unverified_bug
from app.auth import enforce_student_access, ensure_active_consent, get_optional_user
from app.db import get_db
from app.engine.bugs import BUG_BY_ID
from app.engine.parser import parse_step, step_to_string, steps_equivalent
from app.engine.spoken_math import to_spoken
from app.engine.steps import locate_and_match
from app.engine.twins import TwinQuestion, generate_twin_questions, score_twin_answers
from app.engine.verify import verify_student
from app.models import Attempt, BugRecord, Question, Student, User

router = APIRouter(prefix="/api", tags=["diagnosis"])


class TwinsGenerateRequest(BaseModel):
    bug_a_id: str
    bug_b_id: str
    count: int = 3


class TwinAnswerItem(BaseModel):
    expr: str
    correct_answer: str
    bug_a_answer: str
    bug_b_answer: str
    student_answer: str


class TwinsAnswerRequest(BaseModel):
    student_id: str
    bug_a_id: str
    bug_b_id: str
    items: list[TwinAnswerItem]


def _serialize_twin(q: TwinQuestion, lang: str = "en") -> dict[str, object]:
    try:
        spoken_expr = to_spoken(q.expr, lang=lang)
    except Exception:
        spoken_expr = q.expr
    return {
        "id": q.id,
        "expr": q.expr,
        "prompt_en": q.prompt_en,
        "prompt_hi": q.prompt_hi,
        "spoken_expr": spoken_expr,
        "correct_answer": q.correct_answer,
        "bug_a_id": q.bug_a_id,
        "bug_a_answer": q.bug_a_answer,
        "bug_b_id": q.bug_b_id,
        "bug_b_answer": q.bug_b_answer,
        "choices": [q.correct_answer, q.bug_a_answer, q.bug_b_answer],
    }


@router.post("/diagnose/{student_id}")
def diagnose_student(
    student_id: str,
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Run SymPy-verified misconception diagnosis across all wrong attempts of a student."""
    enforce_student_access(student_id, actor, db)
    student = db.query(Student).filter(Student.id == student_id).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    report = verify_student(db, student_id, persist=True, ai_suggester=suggest_unverified_bug)
    return {
        "student_id": report.student_id,
        "verdict_engine": "SymPy",
        "verified": [
            {
                "bug_id": p.bug_id,
                "name_en": p.name_en,
                "name_hi": p.name_hi,
                "prerequisite_en": p.prerequisite_en,
                "prerequisite_hi": p.prerequisite_hi,
                "lesson_id": p.lesson_id,
                "hits": p.hits,
                "applicable_count": p.applicable_count,
                "score": p.score,
                "evidence_attempt_ids": p.evidence_attempt_ids,
                "matching_steps": p.matching_steps,
                "proof_sentence_en": f"This rule explains {p.hits} of {p.applicable_count} applicable wrong steps.",
                "proof_sentence_hi": f"यह नियम आपके {p.applicable_count} में से {p.hits} गलत चरणों की व्याख्या करता है।",
            }
            for p in report.verified
        ],
        "needs_twins": report.needs_twins,
        "twin_pair": list(report.twin_pair) if report.twin_pair else None,
        "twin_questions": [_serialize_twin(q, lang=student.language) for q in report.twin_questions],
        "unmatched_attempts": report.unmatched_attempts,
        "step_diagnoses": report.step_diagnoses,
    }


@router.post("/twins/{student_id}")
def create_twins(student_id: str, payload: TwinsGenerateRequest, db: Session = Depends(get_db)):
    """Generate 2-3 diagnostic twin questions separating two candidate bugs."""
    student = db.query(Student).filter(Student.id == student_id).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")
    if payload.bug_a_id not in BUG_BY_ID or payload.bug_b_id not in BUG_BY_ID:
        raise HTTPException(status_code=400, detail="Unknown bug ID")
    questions = generate_twin_questions(payload.bug_a_id, payload.bug_b_id, count=payload.count)
    return {
        "student_id": student_id,
        "bug_a_id": payload.bug_a_id,
        "bug_b_id": payload.bug_b_id,
        "questions": [_serialize_twin(q, lang=student.language) for q in questions],
    }


@router.post("/twins/answer")
def answer_twins(payload: TwinsAnswerRequest, db: Session = Depends(get_db)):
    """Score diagnostic twin responses using SymPy and return the separated winning bug."""
    student = db.query(Student).filter(Student.id == payload.student_id).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    questions = [
        TwinQuestion(
            id=f"twin-ans-{idx}",
            expr=item.expr,
            prompt_en=item.expr,
            prompt_hi=item.expr,
            correct_answer=item.correct_answer,
            bug_a_id=payload.bug_a_id,
            bug_a_answer=item.bug_a_answer,
            bug_b_id=payload.bug_b_id,
            bug_b_answer=item.bug_b_answer,
        )
        for idx, item in enumerate(payload.items)
    ]
    answers = [item.student_answer for item in payload.items]
    scored = score_twin_answers(payload.bug_a_id, payload.bug_b_id, questions, answers)

    winning = scored["winning_bug_id"]
    if winning:
        rec = (
            db.query(BugRecord)
            .filter(BugRecord.student_id == payload.student_id, BugRecord.bug_id == winning)
            .first()
        )
        if rec is None:
            db.add(
                BugRecord(
                    id=f"br-{uuid.uuid4().hex[:10]}",
                    student_id=payload.student_id,
                    bug_id=str(winning),
                    status="active",
                    hits=max(int(scored["hits_a"]), int(scored["hits_b"]), 2),
                    applicable_count=len(questions),
                    evidence_attempt_ids=json.dumps([]),
                    found_at=datetime.now(timezone.utc),
                )
            )
            db.commit()

    return scored


_SISTER_RULE_MAP: dict[str, str] = {
    "square_of_sum": "coefficient_not_squared",
    "coefficient_not_squared": "square_of_sum",
    "sign_not_flipped_on_transposition": "negative_not_distributed",
    "negative_not_distributed": "distribute_to_first_term_only",
    "distribute_to_first_term_only": "negative_not_distributed",
    "cancel_across_addition": "divide_one_term_only",
    "divide_one_term_only": "cancel_across_addition",
    "zero_product_misuse": "root_sign_flip",
    "root_sign_flip": "quadratic_formula_b_sign",
    "quadratic_formula_b_sign": "root_sign_flip",
    "sqrt_of_sum": "square_of_sum",
    "add_unlike_terms": "exponents_multiplied_not_added",
    "exponents_multiplied_not_added": "add_unlike_terms",
    "negative_times_negative": "negative_not_distributed",
    "fraction_add_across": "cancel_across_addition",
}


class CheckHomeworkRequest(BaseModel):
    student_id: str | None = None
    steps_text: str
    lang: str = "en"
    save: bool = True


class RuleDrillRequest(BaseModel):
    student_id: str | None = None
    bug_a_id: str
    bug_b_id: str | None = None
    count: int = 3
    lang: str = "en"


class DrillAnswerSubmitRequest(BaseModel):
    student_id: str | None = None
    bug_a_id: str
    bug_b_id: str
    items: list[TwinAnswerItem]


def _safe_parse_step(raw_line: str):
    try:
        return parse_step(raw_line)
    except Exception:
        return None


def _compute_sympy_target(raw_first_line: str) -> dict[str, str]:
    parsed = _safe_parse_step(raw_first_line)
    if parsed is None:
        return {"expected": "", "expanded": "", "factored": ""}
    if parsed.kind == "eq" and parsed.eq is not None:
        syms = sorted(parsed.eq.free_symbols, key=lambda s: s.name)
        if syms:
            sols = sp.solve(parsed.eq.lhs - parsed.eq.rhs, syms[0])
            if sols:
                formatted = " or ".join(f"{syms[0].name} = {sp.sstr(val)}" for val in sols[:4])
                return {"expected": formatted, "expanded": "", "factored": ""}
        return {"expected": step_to_string(parsed.eq), "expanded": "", "factored": ""}
    if parsed.kind == "or_eqs" and parsed.eqs:
        return {"expected": step_to_string(parsed.eqs), "expanded": "", "factored": ""}
    if parsed.expr is not None:
        expanded = sp.sstr(sp.expand(parsed.expr)).replace("**", "^")
        factored = sp.sstr(sp.factor(parsed.expr)).replace("**", "^")
        simplified = sp.sstr(sp.simplify(parsed.expr)).replace("**", "^")
        return {"expected": expanded if expanded != raw_first_line else simplified, "expanded": expanded, "factored": factored}
    return {"expected": "", "expanded": "", "factored": ""}


def _build_correct_steps(raw_first_line: str, sympy_info: dict[str, str]) -> list[dict[str, str]]:
    """Generate a deterministic, SymPy-verified step-by-step worked solution for the student."""
    parsed = _safe_parse_step(raw_first_line)
    if parsed is None:
        return []

    steps: list[dict[str, str]] = []
    if parsed.kind == "eq" and parsed.eq is not None:
        lhs_raw = sp.sstr(parsed.eq.lhs).replace("**", "^")
        rhs_raw = sp.sstr(parsed.eq.rhs).replace("**", "^")
        steps.append({"label": "Step 1 (Given Equation)", "expr": f"{lhs_raw} = {rhs_raw}", "note": "Start from the original equation."})

        lhs_exp = sp.expand(parsed.eq.lhs)
        rhs_exp = sp.expand(parsed.eq.rhs)
        lhs_exp_s = sp.sstr(lhs_exp).replace("**", "^")
        rhs_exp_s = sp.sstr(rhs_exp).replace("**", "^")
        if lhs_exp_s != lhs_raw or rhs_exp_s != rhs_raw:
            steps.append({
                "label": f"Step {len(steps) + 1} (Expand & Simplify)",
                "expr": f"{lhs_exp_s} = {rhs_exp_s}",
                "note": "Distribute brackets and combine like terms on each side.",
            })

        diff = sp.expand(lhs_exp - rhs_exp)
        syms = sorted(diff.free_symbols, key=lambda s: s.name)
        if syms:
            var = syms[0]
            poly = sp.Poly(diff, var) if diff.is_polynomial(var) else None
            if poly and poly.degree() == 1:
                a, b = poly.all_coeffs()
                steps.append({
                    "label": f"Step {len(steps) + 1} (Isolate Variable Term)",
                    "expr": f"{sp.sstr(a * var)} = {sp.sstr(-b)}",
                    "note": "Transpose constant terms to the opposite side (remember to flip the sign).",
                })
            elif poly and poly.degree() == 2:
                factored = sp.factor(diff)
                fact_s = sp.sstr(factored).replace("**", "^")
                diff_s = sp.sstr(diff).replace("**", "^")
                if fact_s != diff_s:
                    steps.append({
                        "label": f"Step {len(steps) + 1} (Factorise Standard Form)",
                        "expr": f"{fact_s} = 0",
                        "note": "Move all terms to one side (= 0) and factorise.",
                    })

        if sympy_info.get("expected"):
            steps.append({
                "label": f"Step {len(steps) + 1} (Final Verified Answer)",
                "expr": sympy_info["expected"],
                "note": "Divide / solve for the variable and verify by substitution.",
            })
        return steps

    if parsed.expr is not None:
        raw_s = sp.sstr(parsed.expr).replace("**", "^")
        steps.append({"label": "Step 1 (Given Expression)", "expr": raw_s, "note": "Identify the brackets, powers, or identity to apply."})
        exp_s = sympy_info.get("expanded") or sympy_info.get("expected")
        if exp_s and exp_s != raw_s:
            steps.append({
                "label": "Step 2 (Apply Identity / Expand)",
                "expr": exp_s,
                "note": "Expand every term carefully (don't drop the middle 2ab term or negative signs).",
            })
        fac_s = sympy_info.get("factored")
        if fac_s and fac_s not in (raw_s, exp_s):
            steps.append({
                "label": f"Step {len(steps) + 1} (Factored Form)",
                "expr": fac_s,
                "note": "Equivalent factored form verified by SymPy.",
            })
        return steps

    return []


def _pick_similar_problem(matched_bugs: list[dict[str, Any]], target_line: str) -> dict[str, str]:
    """Return a fresh practice problem matching the diagnosed mistake pattern."""
    bug_id = matched_bugs[0]["bug_id"] if matched_bugs else ""
    presets: dict[str, dict[str, str]] = {
        "square_of_sum": {
            "prompt": "Expand: (x + 5)^2",
            "starter": "(x + 5)^2\n",
            "expected": "x^2 + 10*x + 25",
            "hint": "Use (a + b)^2 = a^2 + 2ab + b^2 — remember the middle term 2·x·5 = 10x.",
        },
        "negative_not_distributed": {
            "prompt": "Solve: 3*(x - 4) + 5 = 14",
            "starter": "3*(x - 4) + 5 = 14\n",
            "expected": "x = 7",
            "hint": "Multiply 3 with BOTH x and −4 first: 3x − 12 + 5 = 14.",
        },
        "distribute_to_first_term_only": {
            "prompt": "Solve: 3*(x - 4) + 5 = 14",
            "starter": "3*(x - 4) + 5 = 14\n",
            "expected": "x = 7",
            "hint": "Multiply 3 with BOTH terms inside the bracket: 3*x - 12.",
        },
        "sign_not_flipped_on_transposition": {
            "prompt": "Solve: 4*x - 9 = 15",
            "starter": "4*x - 9 = 15\n",
            "expected": "x = 6",
            "hint": "Moving −9 to the right side flips it to +9: 4x = 15 + 9 = 24.",
        },
    }
    if bug_id in presets:
        return presets[bug_id]
    if "=" in target_line:
        return {
            "prompt": "Solve: 2*(x + 3) - 4 = 10",
            "starter": "2*(x + 3) - 4 = 10\n",
            "expected": "x = 4",
            "hint": "Expand 2*(x + 3) to 2*x + 6, simplify, then isolate x.",
        }
    return {
        "prompt": "Expand: (x + 6)^2",
        "starter": "(x + 6)^2\n",
        "expected": "x^2 + 12*x + 36",
        "hint": "Apply (a + b)^2 = a^2 + 2ab + b^2.",
    }


@router.post("/check-homework")
def check_freeform_homework(
    payload: CheckHomeworkRequest,
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Verify ANY multi-line CBSE/ICSE algebra working with SymPy, pinpoint broken lines & compute answer."""
    raw_lines = [ln.strip() for ln in payload.steps_text.replace("\\n", "\n").splitlines() if ln.strip()]
    if not raw_lines:
        raise HTTPException(status_code=400, detail="Please enter at least one math step or expression.")

    lang = payload.lang if payload.lang in ("en", "hi") else "en"
    parsed_lines = [_safe_parse_step(ln) for ln in raw_lines]
    parseable_raw = [ln for ln, p in zip(raw_lines, parsed_lines) if p is not None]
    diag = locate_and_match(parseable_raw) if len(parseable_raw) >= 2 else locate_and_match(raw_lines)
    target_line = parseable_raw[0] if parseable_raw else raw_lines[0]
    sympy_info = _compute_sympy_target(target_line)

    # Map diag.broken_step_index back to raw_lines index when prose/OCR-noise lines were skipped
    broken_raw_idx: int | None = None
    if diag.broken_step_index is not None and parseable_raw:
        parseable_indices = [i for i, p in enumerate(parsed_lines) if p is not None]
        if diag.broken_step_index < len(parseable_indices):
            broken_raw_idx = parseable_indices[diag.broken_step_index]

    line_checks = []
    first_valid_seen = False
    for idx, raw in enumerate(raw_lines):
        p = parsed_lines[idx]
        norm = step_to_string(p.eqs if p and p.kind == "or_eqs" else (p.eq if p and p.kind == "eq" else p.expr)) if p else raw
        try:
            spoken = to_spoken(raw, lang=lang)
        except Exception:
            spoken = raw

        if p is None:
            status = "unparsed"
        elif not first_valid_seen:
            status = "start"
            first_valid_seen = True
        elif broken_raw_idx is not None and idx == broken_raw_idx:
            status = "broken"
        elif broken_raw_idx is not None and idx > broken_raw_idx:
            prev_p = next((parsed_lines[j] for j in range(idx - 1, -1, -1) if parsed_lines[j] is not None), None)
            status = "valid" if (prev_p is not None and steps_equivalent(prev_p, p)) else "broken"
        else:
            status = "valid"

        line_checks.append(
            {
                "line_no": idx + 1,
                "raw": raw,
                "normalized": norm,
                "status": status,
                "spoken": spoken,
            }
        )

    matched_bugs = [
        {
            "bug_id": bid,
            "name_en": BUG_BY_ID[bid].name_en,
            "name_hi": BUG_BY_ID[bid].name_hi,
            "prerequisite_en": BUG_BY_ID[bid].prerequisite_en,
            "prerequisite_hi": BUG_BY_ID[bid].prerequisite_hi,
            "lesson_id": BUG_BY_ID[bid].lesson_id,
        }
        for bid in diag.matching_bug_ids
        if bid in BUG_BY_ID
    ]

    has_error = diag.broken_step_index is not None or any(lc["status"] == "unparsed" for lc in line_checks)
    is_valid = not has_error

    if not parseable_raw:
        feedback_en = "Could not parse these lines as algebra equations. Remove headings/notes or type clean math lines like (x+4)^2."
        feedback_hi = "इन पंक्तियों को बीजगणित समीकरण के रूप में पढ़ा नहीं जा सका। कृपया केवल गणितीय चरण लिखें (जैसे (x+4)^2)।"
    elif len(raw_lines) == 1:
        feedback_en = f"Solved / simplified with SymPy: {sympy_info['expected'] or raw_lines[0]}. Add your next working steps on new lines to verify your own solution!"
        feedback_hi = f"SymPy द्वारा प्राप्त सही परिणाम: {sympy_info['expected'] or raw_lines[0]}। अपने चरण जाँचने के लिए अगली पंक्ति में हल लिखें।"
    elif is_valid:
        feedback_en = f"Every step is mathematically equivalent! Verified result: {sympy_info['expected'] or line_checks[-1]['normalized']}."
        feedback_hi = f"आपके सभी चरण गणितीय रूप से बिल्कुल सही हैं! प्रमाणित उत्तर: {sympy_info['expected'] or line_checks[-1]['normalized']}।"
    elif matched_bugs:
        top = matched_bugs[0]
        step_num = (broken_raw_idx if broken_raw_idx is not None else (diag.broken_step_index or 0)) + 1
        feedback_en = f"Step {step_num} broke the rule '{top['name_en']}'. Correct target: {sympy_info['expected']}."
        feedback_hi = f"चरण {step_num} में '{top['name_hi']}' नियम छूटा है। सही परिणाम: {sympy_info['expected']}।"
    elif broken_raw_idx is not None or diag.broken_step_index is not None:
        step_num = (broken_raw_idx if broken_raw_idx is not None else (diag.broken_step_index or 0)) + 1
        feedback_en = f"Step {step_num} does not equal the previous line. Expected result: {sympy_info['expected']}."
        feedback_hi = f"चरण {step_num} पिछली पंक्ति के बराबर नहीं है। अपेक्षित उत्तर: {sympy_info['expected']}।"
    else:
        feedback_en = f"Checked valid math lines (target: {sympy_info['expected'] or target_line}). Some OCR text lines could not be parsed as math — edit or remove non-math lines."
        feedback_hi = f"मान्य गणित पंक्तियाँ जाँची गईं (अपेक्षित: {sympy_info['expected'] or target_line})। कुछ OCR पंक्तियाँ गणित नहीं थीं — उन्हें हटाकर पुनः जाँचें।"

    if payload.save and payload.student_id and len(raw_lines) >= 2:
        enforce_student_access(payload.student_id, actor, db)
        ensure_active_consent(payload.student_id, db)
        student = db.query(Student).filter(Student.id == payload.student_id).first()
        if student is not None:
            hw_q = db.query(Question).filter(Question.id == "free-homework").first()
            if hw_q is None:
                hw_q = Question(
                    id="free-homework",
                    topic="all",
                    text="Custom Homework Problem",
                    text_hi="स्वयं का गृहकार्य प्रश्न",
                    correct_answer="verified",
                    solution_steps="[]",
                    language="bilingual",
                )
                db.add(hw_q)
                db.flush()
            attempt_id = f"hw-{uuid.uuid4().hex[:10]}"
            db.add(
                Attempt(
                    id=attempt_id,
                    student_id=payload.student_id,
                    question_id="free-homework",
                    input_type="typed",
                    steps_json=json.dumps([lc["normalized"] for lc in line_checks]),
                    final_answer=line_checks[-1]["normalized"],
                    is_correct=is_valid,
                    expected_bug_id=matched_bugs[0]["bug_id"] if matched_bugs else None,
                )
            )
            for b in matched_bugs:
                rec = (
                    db.query(BugRecord)
                    .filter(BugRecord.student_id == payload.student_id, BugRecord.bug_id == b["bug_id"])
                    .first()
                )
                if rec is None:
                    db.add(
                        BugRecord(
                            id=f"br-{uuid.uuid4().hex[:10]}",
                            student_id=payload.student_id,
                            bug_id=b["bug_id"],
                            status="active",
                            hits=1,
                            applicable_count=1,
                            evidence_attempt_ids=json.dumps([attempt_id]),
                            found_at=datetime.now(timezone.utc),
                        )
                    )
                else:
                    rec.hits += 1
                    rec.applicable_count += 1
                    try:
                        ev = json.loads(rec.evidence_attempt_ids or "[]")
                    except Exception:
                        ev = []
                    ev.append(attempt_id)
                    rec.evidence_attempt_ids = json.dumps(ev)
                    if rec.status == "repaired":
                        rec.status = "relapsed"
            db.commit()

    correct_steps = _build_correct_steps(target_line, sympy_info)
    similar_problem = _pick_similar_problem(matched_bugs, target_line)

    return {
        "is_valid": is_valid,
        "broken_step_index": diag.broken_step_index,
        "expected_answer": sympy_info["expected"],
        "expanded_form": sympy_info["expanded"],
        "factored_form": sympy_info["factored"],
        "line_checks": line_checks,
        "matched_bugs": matched_bugs,
        "correct_steps": correct_steps,
        "similar_problem": similar_problem,
        "feedback_en": feedback_en,
        "feedback_hi": feedback_hi,
    }


@router.post("/practice/rule-drill")
def generate_rule_drill(payload: RuleDrillRequest):
    """Generate fresh randomized SymPy drill questions targeting any weak rule or confusable pair."""
    if payload.bug_a_id not in BUG_BY_ID:
        raise HTTPException(status_code=400, detail="Unknown rule ID")
    bug_b_id = payload.bug_b_id if (payload.bug_b_id and payload.bug_b_id in BUG_BY_ID and payload.bug_b_id != payload.bug_a_id) else _SISTER_RULE_MAP.get(payload.bug_a_id, "square_of_sum")
    if bug_b_id == payload.bug_a_id:
        bug_b_id = "sign_not_flipped_on_transposition"
    lang = payload.lang if payload.lang in ("en", "hi") else "en"
    qs = generate_twin_questions(payload.bug_a_id, bug_b_id, count=max(1, min(payload.count, 5)))
    rule_a = BUG_BY_ID[payload.bug_a_id]
    rule_b = BUG_BY_ID[bug_b_id]
    return {
        "bug_a": {"id": rule_a.id, "name_en": rule_a.name_en, "name_hi": rule_a.name_hi, "prerequisite_en": rule_a.prerequisite_en},
        "bug_b": {"id": rule_b.id, "name_en": rule_b.name_en, "name_hi": rule_b.name_hi, "prerequisite_en": rule_b.prerequisite_en},
        "questions": [_serialize_twin(q, lang=lang) for q in qs],
    }


@router.post("/practice/submit-drill")
def submit_rule_drill(
    payload: DrillAnswerSubmitRequest,
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Grade student drill answers with SymPy, give exact mistake explanations, and update mastery live."""
    questions = [
        TwinQuestion(
            id=f"drill-{idx}",
            expr=item.expr,
            prompt_en=item.expr,
            prompt_hi=item.expr,
            correct_answer=item.correct_answer,
            bug_a_id=payload.bug_a_id,
            bug_a_answer=item.bug_a_answer,
            bug_b_id=payload.bug_b_id,
            bug_b_answer=item.bug_b_answer,
        )
        for idx, item in enumerate(payload.items)
    ]
    answers = [item.student_answer for item in payload.items]
    scored = score_twin_answers(payload.bug_a_id, payload.bug_b_id, questions, answers)

    item_feedback = []
    for item in payload.items:
        p_ans = parse_step(item.student_answer)
        p_cor = parse_step(item.correct_answer)
        p_a = parse_step(item.bug_a_answer)
        p_b = parse_step(item.bug_b_answer)
        is_cor = bool(p_ans and p_cor and steps_equivalent(p_ans, p_cor))
        hit_bug: str | None = None
        if not is_cor:
            if p_ans and p_a and steps_equivalent(p_ans, p_a):
                hit_bug = payload.bug_a_id
            elif p_ans and p_b and steps_equivalent(p_ans, p_b):
                hit_bug = payload.bug_b_id
        rule = BUG_BY_ID.get(hit_bug) if hit_bug else None
        item_feedback.append(
            {
                "expr": item.expr,
                "chosen": item.student_answer,
                "correct_answer": item.correct_answer,
                "is_correct": is_cor,
                "hit_bug_id": hit_bug,
                "hit_bug_name_en": rule.name_en if rule else None,
                "hit_bug_name_hi": rule.name_hi if rule else None,
                "tip_en": rule.prerequisite_en if rule else None,
            }
        )

    mastery_updated = False
    if payload.student_id:
        enforce_student_access(payload.student_id, actor, db)
        rec = (
            db.query(BugRecord)
            .filter(BugRecord.student_id == payload.student_id, BugRecord.bug_id == payload.bug_a_id)
            .first()
        )
        if rec is not None and scored["correct_count"] == len(payload.items) and len(payload.items) > 0:
            rec.status = "repaired"
            rec.repaired_at = datetime.now(timezone.utc)
            rec.retest_due = None
            db.commit()
            mastery_updated = True

    return {
        **scored,
        "total": len(payload.items),
        "mastery_updated": mastery_updated,
        "item_feedback": item_feedback,
    }
