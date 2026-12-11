"""Diagnostic twin question generator using SymPy."""

from __future__ import annotations

from dataclasses import dataclass
import uuid

import sympy as sp

from app.engine.bugs import BUG_BY_ID, BugRule
from app.engine.parser import ParsedStep, eval_expr, parse_step, step_to_string, steps_equivalent

# Parameterized sample expressions/equations where each bug cleanly triggers
_BUG_TEMPLATES: dict[str, list[str]] = {
    "square_of_sum": ["(x + 2)^2", "(x + 3)^2", "(x + 4)^2"],
    "sign_not_flipped_on_transposition": ["2*x + 5 = 11", "3*x + 4 = 13", "4*x - 5 = 11"],
    "negative_not_distributed": ["-(x + 3)", "5*x - (2*x + 1)", "6*x - (x + 4)"],
    "cancel_across_addition": ["(x + 5)/x", "(x + 7)/x", "(a + 3)/a"],
    "distribute_to_first_term_only": ["2*(x + 3)", "3*(x + 5)", "4*(x + 2)"],
    "add_unlike_terms": ["2*x + 3*y", "4*x + 5*y", "3*a + 2*b"],
    "coefficient_not_squared": ["(2*x)^2", "(3*x)^2", "(4*x)^2"],
    "sqrt_of_sum": ["sqrt(9 + 16)", "sqrt(36 + 64)", "sqrt(x^2 + 9)"],
    "divide_one_term_only": ["(4*x + 6)/2", "(6*x + 9)/3", "(8*x + 4)/2"],
    "zero_product_misuse": ["(x - 2)*(x - 3) = 6", "(x - 1)*(x - 4) = 4", "(x - 3)*(x - 5) = 8"],
    "negative_times_negative": ["(-2)*(-3*x)", "(-4)*(-5*x)", "(-3)*(-2*a)"],
    "root_sign_flip": ["(x - 2)*(x - 5) = 0", "(x - 3)*(x - 4) = 0", "(x - 1)*(x - 6) = 0"],
    "quadratic_formula_b_sign": ["x^2 + 5*x + 6 = 0", "x^2 + 7*x + 12 = 0", "x^2 + 3*x + 2 = 0"],
    "exponents_multiplied_not_added": ["x^2 * x^3", "x^3 * x^4", "x^2 * x^5"],
    "fraction_add_across": ["1/2 + 1/3", "1/4 + 2/3", "2/5 + 1/3"],
}

# Focused disambiguating templates for closely related bug pairs
_PAIR_TEMPLATES: dict[frozenset[str], list[str]] = {
    frozenset(["square_of_sum", "coefficient_not_squared"]): [
        "(x + 2)^2 + (3*x)^2",
        "(x + 3)^2 + (2*x)^2",
        "(2*x + 1)^2",
    ],
    frozenset(["negative_not_distributed", "distribute_to_first_term_only"]): [
        "3*(x + 2) - (x + 5)",
        "2*(x + 4) - (x + 1)",
        "4*(x + 1) - (2*x + 3)",
    ],
    frozenset(["square_of_sum", "negative_not_distributed"]): [
        "(x + 2)^2 - (x + 3)",
        "(x + 3)^2 - (2*x + 1)",
        "(x + 4)^2 - (x + 5)",
    ],
    frozenset(["zero_product_misuse", "root_sign_flip"]): [
        "(x - 2)*(x - 3) = 6",
        "(x - 1)*(x - 4) = 4",
        "(x - 2)*(x - 5) = 0",
    ],
    frozenset(["cancel_across_addition", "divide_one_term_only"]): [
        "(4*x + 6)/2 + (x + 3)/x",
        "(6*x + 4)/2 + (x + 5)/x",
        "(8*x + 2)/2 + (x + 7)/x",
    ],
}


@dataclass
class TwinQuestion:
    id: str
    expr: str
    prompt_en: str
    prompt_hi: str
    correct_answer: str
    bug_a_id: str
    bug_a_answer: str
    bug_b_id: str
    bug_b_answer: str


def _result_to_parsed(res: sp.Basic | list[sp.Eq]) -> ParsedStep:
    if isinstance(res, list):
        return ParsedStep(kind="or_eqs", raw=step_to_string(res), eqs=res)
    if isinstance(res, sp.Eq):
        return ParsedStep(kind="eq", raw=step_to_string(res), eq=res)
    return ParsedStep(kind="expr", raw=step_to_string(res), expr=res)


def _format_evaluated(res: sp.Basic | list[sp.Eq]) -> str:
    if isinstance(res, list):
        solved: list[str] = []
        for eq in res:
            var = sorted(eq.free_symbols, key=lambda s: s.name)[0] if eq.free_symbols else sp.Symbol("x")
            sols = sp.solve(eval_expr(eq.lhs) - eval_expr(eq.rhs), var)
            for s in sols:
                solved.append(f"{var} = {s}")
        return " or ".join(solved) if solved else step_to_string(res)
    if isinstance(res, sp.Eq):
        return f"{eval_expr(res.lhs)} = {eval_expr(res.rhs)}".replace("**", "^")
    return str(sp.simplify(eval_expr(res))).replace("**", "^")


def _correct_answer_step(step: ParsedStep) -> tuple[ParsedStep, str]:
    if step.kind == "expr" and step.expr is not None:
        simplified = sp.expand(eval_expr(step.expr))
        return ParsedStep(kind="expr", raw=str(simplified), expr=simplified), str(simplified).replace("**", "^")
    if step.kind == "eq" and step.eq is not None:
        var = step.primary_symbol()
        sols = sp.solve(eval_expr(step.eq.lhs) - eval_expr(step.eq.rhs), var)
        eqs = [sp.Eq(var, s, evaluate=False) for s in sols]
        ans_str = " or ".join(f"{var} = {s}" for s in sols).replace("**", "^")
        return ParsedStep(kind="or_eqs", raw=ans_str, eqs=eqs), ans_str
    return step, step.raw


def _try_build_twin(candidate_expr: str, rule_a: BugRule, rule_b: BugRule, idx: int) -> TwinQuestion | None:
    step = parse_step(candidate_expr, evaluate=False)
    correct_step, correct_str = _correct_answer_step(step)

    # For each bug: if applicable, compute its wrong answer; otherwise it keeps the correct behavior
    if rule_a.applicable(step):
        res_a = rule_a.apply(step)
        step_a = _result_to_parsed(res_a)
        str_a = _format_evaluated(res_a)
    else:
        step_a = correct_step
        str_a = correct_str

    if rule_b.applicable(step):
        res_b = rule_b.apply(step)
        step_b = _result_to_parsed(res_b)
        str_b = _format_evaluated(res_b)
    else:
        step_b = correct_step
        str_b = correct_str

    # SymPy check: bug A answer, bug B answer, and correct answer must all differ!
    if steps_equivalent(step_a, step_b):
        return None
    if steps_equivalent(step_a, correct_step) or steps_equivalent(step_b, correct_step):
        return None

    is_eq = step.kind == "eq"
    prompt_en = f"Solve: {candidate_expr}" if is_eq else f"Simplify / Expand: {candidate_expr}"
    prompt_hi = f"हल कीजिए: {candidate_expr}" if is_eq else f"सरल / विस्तार कीजिए: {candidate_expr}"
    return TwinQuestion(
        id=f"twin-{uuid.uuid4().hex[:8]}-{idx}",
        expr=candidate_expr,
        prompt_en=prompt_en,
        prompt_hi=prompt_hi,
        correct_answer=correct_str,
        bug_a_id=rule_a.id,
        bug_a_answer=str_a,
        bug_b_id=rule_b.id,
        bug_b_answer=str_b,
    )


def generate_twin_questions(bug_a_id: str, bug_b_id: str, count: int = 3) -> list[TwinQuestion]:
    """Generate up to `count` questions where bug A, bug B, and the true answer all differ."""
    rule_a = BUG_BY_ID.get(bug_a_id)
    rule_b = BUG_BY_ID.get(bug_b_id)
    if rule_a is None or rule_b is None or bug_a_id == bug_b_id:
        return []

    candidates: list[str] = []
    pair_key = frozenset([bug_a_id, bug_b_id])
    if pair_key in _PAIR_TEMPLATES:
        candidates.extend(_PAIR_TEMPLATES[pair_key])

    ta = _BUG_TEMPLATES.get(bug_a_id, [])
    tb = _BUG_TEMPLATES.get(bug_b_id, [])
    # Combine expression pairs so both bugs can fire inside one combined expression
    for ea, eb in zip(ta, tb):
        if "=" not in ea and "=" not in eb:
            candidates.append(f"{ea} + {eb}")
        else:
            candidates.append(ea)
            candidates.append(eb)

    questions: list[TwinQuestion] = []
    seen_exprs: set[str] = set()
    for idx, expr_str in enumerate(candidates):
        if expr_str in seen_exprs:
            continue
        seen_exprs.add(expr_str)
        try:
            q = _try_build_twin(expr_str, rule_a, rule_b, idx + 1)
        except Exception:
            q = None
        if q is not None:
            questions.append(q)
            if len(questions) >= count:
                break

    return questions


def score_twin_answers(
    bug_a_id: str,
    bug_b_id: str,
    questions: list[TwinQuestion],
    student_answers: list[str],
) -> dict[str, object]:
    """Compare student answers against bug A, bug B, and the true answer using SymPy."""
    hits_a = 0
    hits_b = 0
    correct_count = 0

    for q, ans in zip(questions, student_answers):
        try:
            s_ans = parse_step(ans, evaluate=False)
            s_corr = parse_step(q.correct_answer, evaluate=False)
            s_a = parse_step(q.bug_a_answer, evaluate=False)
            s_b = parse_step(q.bug_b_answer, evaluate=False)
        except Exception:
            continue

        if steps_equivalent(s_ans, s_corr):
            correct_count += 1
        elif steps_equivalent(s_ans, s_a) and not steps_equivalent(s_ans, s_b):
            hits_a += 1
        elif steps_equivalent(s_ans, s_b) and not steps_equivalent(s_ans, s_a):
            hits_b += 1

    winner = None
    if hits_a > hits_b:
        winner = bug_a_id
    elif hits_b > hits_a:
        winner = bug_b_id

    return {
        "bug_a_id": bug_a_id,
        "bug_b_id": bug_b_id,
        "hits_a": hits_a,
        "hits_b": hits_b,
        "correct_count": correct_count,
        "winning_bug_id": winner,
    }
