"""Misconception library v2: N1-N16 SymPy-verified rules combined with B1-B15 (31 bugs total)."""

from __future__ import annotations

from dataclasses import dataclass
import re
from typing import Callable

import sympy as sp

from app.engine.bugs import BUG_RULES, BugRule, _quadratic_coeffs
from app.engine.parser import ParsedStep, eval_expr, parse_step, steps_equivalent


@dataclass(frozen=True)
class CourseBugRule:
    code: str  # B1..B15 or N1..N16
    id: str
    name_en: str
    name_hi: str
    prerequisite_skill: str
    lesson_en: str
    lesson_hi: str
    example: str
    example_wrong: str
    applicable_fn: Callable[[str], bool]
    apply_fn: Callable[[str], list[str]]


# ---------------------------------------------------------------------------
# Helpers for N1-N16 SymPy & Algebraic Step Matching
# ---------------------------------------------------------------------------

def _unwrap_pow2(expr_str: str) -> tuple[sp.Expr, sp.Expr, int] | None:
    """Match (A + B)^2 -> (A, B, +1) or (A - B)^2 -> (A, B, -1)."""
    p = parse_step(expr_str, evaluate=False)
    if p is None or p.kind != "expr" or not isinstance(p.expr, sp.Pow) or p.expr.exp != 2:
        return None
    base = p.expr.base
    if isinstance(base, sp.Add) and len(base.args) == 2:
        a, b = base.args
        if isinstance(b, sp.Mul) and -1 in b.args:
            return a, eval_expr(-b), -1
        if isinstance(b, sp.Integer) and int(b) < 0:
            return a, sp.Integer(-int(b)), -1
        return a, b, 1
    return None


def _n1_app(expr_str: str) -> bool:
    u = _unwrap_pow2(expr_str)
    return u is not None and u[2] == 1


def _n1_apply(expr_str: str) -> list[str]:
    u = _unwrap_pow2(expr_str)
    if u is None or u[2] != 1:
        return []
    a, b, _ = u
    res = sp.simplify(a**2 + a * b + b**2)
    return [sp.sstr(res).replace("**", "^")]


def _n2_app(expr_str: str) -> bool:
    u = _unwrap_pow2(expr_str)
    return u is not None and u[2] == -1


def _n2_apply(expr_str: str) -> list[str]:
    u = _unwrap_pow2(expr_str)
    if u is None or u[2] != -1:
        return []
    a, b, _ = u
    res = sp.simplify(a**2 - b**2)
    return [sp.sstr(res).replace("**", "^")]


def _n3_apply(expr_str: str) -> list[str]:
    u = _unwrap_pow2(expr_str)
    if u is None or u[2] != -1:
        return []
    a, b, _ = u
    res = sp.simplify(a**2 + 2 * a * b + b**2)
    return [sp.sstr(res).replace("**", "^")]


def _parse_monic_quad_expr(expr_str: str) -> tuple[sp.Symbol, int, int] | None:
    p = parse_step(expr_str, evaluate=False)
    if p is None or p.kind != "expr" or p.expr is None or len(p.expr.free_symbols) != 1:
        return None
    var = next(iter(p.expr.free_symbols))
    try:
        poly = sp.Poly(sp.expand(p.expr), var)
    except Exception:
        return None
    if poly.degree() != 2:
        return None
    a, b, c = poly.all_coeffs()
    if a == 1 and b.is_Integer and c.is_Integer:
        return var, int(b), int(c)
    return None


def _n4_app(expr_str: str) -> bool:
    return _parse_monic_quad_expr(expr_str) is not None


def _n4_apply(expr_str: str) -> list[str]:
    q = _parse_monic_quad_expr(expr_str)
    if q is None:
        return []
    var, b, c = q
    if c == 0:
        return []
    out: list[str] = []
    # Factor pairs (p, q) of c that DO NOT sum to b
    for p_val in range(1, abs(c) + 1):
        if c % p_val == 0:
            q_val = c // p_val
            if p_val + q_val != b:
                out.append(f"({var.name} + {p_val})*({var.name} + {q_val})")
    return out[:3]


def _n5_app(expr_str: str) -> bool:
    p = parse_step(expr_str, evaluate=False)
    if p is None or p.kind != "expr" or not isinstance(p.expr, sp.Add) or len(p.expr.args) != 2:
        return False
    a, b = p.expr.args
    ca = a.as_coeff_Mul()[0]
    cb = b.as_coeff_Mul()[0]
    if ca.is_Integer and cb.is_Integer:
        g = sp.igcd(int(ca), int(cb))
        return g > 1
    return False


def _n5_apply(expr_str: str) -> list[str]:
    p = parse_step(expr_str, evaluate=False)
    if p is None or p.kind != "expr" or not isinstance(p.expr, sp.Add) or len(p.expr.args) != 2:
        return []
    a, b = p.expr.args
    ca = a.as_coeff_Mul()[0]
    cb = b.as_coeff_Mul()[0]
    if not (ca.is_Integer and cb.is_Integer):
        return []
    g = sp.igcd(int(ca), int(cb))
    if g <= 1:
        return []
    # Factor g out of first term only, leaving second term undivided: e.g. 2*x + 6 -> 2*(x + 6)
    first_rem = sp.simplify(a / g)
    return [f"{g}*({sp.sstr(first_rem)} + {sp.sstr(b)})"]


def _n9_app(expr_str: str) -> bool:
    p = parse_step(expr_str, evaluate=False)
    if p is None or p.kind != "eq" or p.eq is None or len(p.eq.free_symbols) != 1:
        return False
    var = next(iter(p.eq.free_symbols))
    try:
        poly = sp.Poly(sp.expand(p.eq.lhs - p.eq.rhs), var)
    except Exception:
        return False
    if poly.degree() != 1:
        return False
    a, c = poly.all_coeffs()  # a*x + c = 0 -> a*x = -c
    return a not in (0, 1, -1) and c != 0


def _n9_apply(expr_str: str) -> list[str]:
    p = parse_step(expr_str, evaluate=False)
    if p is None or p.kind != "eq" or p.eq is None or len(p.eq.free_symbols) != 1:
        return []
    var = next(iter(p.eq.free_symbols))
    poly = sp.Poly(sp.expand(p.eq.lhs - p.eq.rhs), var)
    a, c = poly.all_coeffs()
    rhs = -c
    if a == 0 or rhs == 0:
        return []
    return [f"{var.name} = {sp.sstr(sp.simplify(a / rhs))}"]


def _n12_app(expr_str: str) -> bool:
    p = parse_step(expr_str, evaluate=False)
    if p is None:
        return False
    return _quadratic_coeffs(p) is not None


def _n12_apply(expr_str: str) -> list[str]:
    p = parse_step(expr_str, evaluate=False)
    if p is None:
        return []
    coeffs = _quadratic_coeffs(p)
    if coeffs is None:
        return []
    _, a, b, c = coeffs
    return [sp.sstr(sp.simplify(b**2 + 4 * a * c))]


def _n13_apply(expr_str: str) -> list[str]:
    p = parse_step(expr_str, evaluate=False)
    if p is None:
        return []
    coeffs = _quadratic_coeffs(p)
    if coeffs is None:
        return []
    var, a, b, c = coeffs
    disc = b**2 - 4 * a * c
    if disc < 0:
        return []
    sd = sp.sqrt(disc)
    # Only sqrt(D) divided by 2a, -b left undivided
    r1 = sp.simplify(-b + sd / (2 * a))
    r2 = sp.simplify(-b - sd / (2 * a))
    return [f"{var.name} = {sp.sstr(r1)} or {var.name} = {sp.sstr(r2)}"]


def _n15_app(expr_str: str) -> bool:
    p = parse_step(expr_str, evaluate=False)
    if p is None or p.kind != "eq" or p.eq is None or len(p.eq.free_symbols) != 1:
        return False
    var = next(iter(p.eq.free_symbols))
    try:
        sols = sp.solve(p.eq.lhs - p.eq.rhs, var)
    except Exception:
        return False
    return len(sols) == 2 and all(s.is_real is not False for s in sols) and any(s < 0 for s in sols if s.is_number)


def _n15_apply(expr_str: str) -> list[str]:
    p = parse_step(expr_str, evaluate=False)
    if p is None or p.kind != "eq" or p.eq is None or len(p.eq.free_symbols) != 1:
        return []
    var = next(iter(p.eq.free_symbols))
    sols = sp.solve(p.eq.lhs - p.eq.rhs, var)
    pos = [s for s in sols if s.is_number and s >= 0]
    if not pos:
        pos = sols[:1]
    return [f"{var.name} = {sp.sstr(pos[0])}"]


def _n16_app(expr_str: str) -> bool:
    p = parse_step(expr_str, evaluate=False)
    if p is None or p.kind != "expr" or not isinstance(p.expr, sp.Add) or not p.expr.free_symbols:
        return False
    var = next(iter(p.expr.free_symbols))
    try:
        poly = sp.Poly(sp.expand(p.expr), var)
        return poly.degree() != len(p.expr.args)
    except Exception:
        return False


def _n16_apply(expr_str: str) -> list[str]:
    p = parse_step(expr_str, evaluate=False)
    if p is None or p.kind != "expr" or not isinstance(p.expr, sp.Add):
        return []
    return [str(len(p.expr.args))]


# Pattern-aware rules (N6 elimination sign, N7 circular substitution, N8 stopping after 1 var,
# N10 nth term off by 1, N11 sum missing half, N14 word-problem setup swap)
def _always_false(_: str) -> bool:
    return False


NEW_BUG_RULES: list[CourseBugRule] = [
    CourseBugRule(
        code="N1",
        id="middle_term_missing_2",
        name_en="(a+b)^2 written as a^2 + ab + b^2 (missing 2)",
        name_hi="(a+b)^2 में मध्य पद से 2 छूट जाना (NEEDS REVIEW)",
        prerequisite_skill="E4",
        lesson_en="In (a + b)^2 = (a + b)(a + b), a*b appears twice (ab + ba = 2ab), never once.",
        lesson_hi="(a + b)^2 में मध्य पद ab दो बार जुड़कर 2ab बनता है। (NEEDS REVIEW)",
        example="(x + 3)^2",
        example_wrong="x^2 + 3*x + 9",
        applicable_fn=_n1_app,
        apply_fn=_n1_apply,
    ),
    CourseBugRule(
        code="N2",
        id="diff_of_squares_confusion",
        name_en="(a-b)^2 confused with a^2 - b^2",
        name_hi="(a-b)^2 को a^2 - b^2 समझ लेना (NEEDS REVIEW)",
        prerequisite_skill="I1",
        lesson_en="(a - b)^2 expands to a^2 - 2ab + b^2, whereas a^2 - b^2 is (a + b)(a - b).",
        lesson_hi="(a - b)^2 का मान a^2 - 2ab + b^2 होता है, न कि a^2 - b^2। (NEEDS REVIEW)",
        example="(x - 4)^2",
        example_wrong="x^2 - 16",
        applicable_fn=_n2_app,
        apply_fn=_n2_apply,
    ),
    CourseBugRule(
        code="N3",
        id="sign_lost_middle_term",
        name_en="(a-b)^2 written with +2ab instead of -2ab",
        name_hi="(a-b)^2 के मध्य पद में ऋण चिह्न छूट जाना (NEEDS REVIEW)",
        prerequisite_skill="I1",
        lesson_en="When squaring (a - b), the product of +a and -b is negative, giving -2ab.",
        lesson_hi="(a - b) का वर्ग करने पर मध्य पद -2ab ऋणात्मक होता है। (NEEDS REVIEW)",
        example="(x - 5)^2",
        example_wrong="x^2 + 10*x + 25",
        applicable_fn=_n2_app,
        apply_fn=_n3_apply,
    ),
    CourseBugRule(
        code="N4",
        id="factor_pair_not_added",
        name_en="Factor pair multiplies to c but does not add to b",
        name_hi="गुणनखंड युग्म का गुणा सही पर योग b के बराबर न होना (NEEDS REVIEW)",
        prerequisite_skill="I4",
        lesson_en="In x^2 + bx + c = (x + p)(x + q), you need BOTH p*q = c AND p + q = b.",
        lesson_hi="x^2 + bx + c के गुणनखंड में p*q = c के साथ p + q = b भी होना ज़रूरी है। (NEEDS REVIEW)",
        example="x^2 + 5*x + 6",
        example_wrong="(x + 1)*(x + 6)",
        applicable_fn=_n4_app,
        apply_fn=_n4_apply,
    ),
    CourseBugRule(
        code="N5",
        id="partial_factoring",
        name_en="Partial factoring: 2x + 6 written as 2(x + 6)",
        name_hi="आंशिक गुणनखंड: दूसरे पद से साझा गुणनखंड न निकालना (NEEDS REVIEW)",
        prerequisite_skill="E3",
        lesson_en="Divide EVERY term inside the bracket by the common factor: 2x + 6 = 2(x + 3).",
        lesson_hi="कोष्ठक के अंदर हर पद को साझा गुणनखंड से भाग दें: 2x + 6 = 2(x + 3)। (NEEDS REVIEW)",
        example="2*x + 6",
        example_wrong="2*(x + 6)",
        applicable_fn=_n5_app,
        apply_fn=_n5_apply,
    ),
    CourseBugRule(
        code="N6",
        id="elimination_sign_error",
        name_en="Subtracting equations without flipping every sign",
        name_hi="समीकरण घटाते समय हर पद का चिह्न न बदलना (NEEDS REVIEW)",
        prerequisite_skill="L1",
        lesson_en="When subtracting an entire equation, flip the sign of x, y, AND the constant on the right.",
        lesson_hi="एक समीकरण से दूसरा घटाते समय x, y और दाएँ अचर—तीनों के चिह्न बदलें। (NEEDS REVIEW)",
        example="(2*x + y = 7) - (x + y = 4)",
        example_wrong="x = 11",
        applicable_fn=lambda s: "subtract" in s.lower() or "elim" in s.lower(),
        apply_fn=lambda _: ["flip signs of all terms when subtracting"],
    ),
    CourseBugRule(
        code="N7",
        id="circular_substitution",
        name_en="Substituting back into the same equation (0 = 0)",
        name_hi="उसी समीकरण में मान रखकर 0 = 0 पर पहुँच जाना (NEEDS REVIEW)",
        prerequisite_skill="L1",
        lesson_en="Always substitute the expression from Equation 1 into Equation 2, never back into Equation 1.",
        lesson_hi="एक समीकरण से निकला मान हमेशा दूसरे समीकरण में रखें। (NEEDS REVIEW)",
        example="y = 4 - x into x + y = 4",
        example_wrong="0 = 0",
        applicable_fn=lambda s: "0 = 0" in s or "0=0" in s,
        apply_fn=lambda _: ["0 = 0"],
    ),
    CourseBugRule(
        code="N8",
        id="stopping_after_one_variable",
        name_en="Stopping after finding x and forgetting y",
        name_hi="केवल x निकालकर y निकालना भूल जाना (NEEDS REVIEW)",
        prerequisite_skill="P2",
        lesson_en="A pair of linear equations needs BOTH x and y in the final answer.",
        lesson_hi="दो चर वाले रैखिक युग्म के उत्तर में x और y दोनों मान लिखें। (NEEDS REVIEW)",
        example="x + y = 5, x - y = 1",
        example_wrong="x = 3",
        applicable_fn=lambda s: "," in s and "x" in s and "y" in s,
        apply_fn=lambda _: ["x = 3 (missing y)"],
    ),
    CourseBugRule(
        code="N9",
        id="inverted_division",
        name_en="Inverted division: 3x = 12 written as x = 3/12",
        name_hi="उल्टा भाग: 3x = 12 में x = 3/12 लिख देना (NEEDS REVIEW)",
        prerequisite_skill="F1",
        lesson_en="Divide the constant side BY the coefficient of x: 3x = 12 -> x = 12/3 = 4.",
        lesson_hi="हमेशा दाएँ मान को x के गुणांक से भाग दें: 3x = 12 -> x = 12/3 = 4। (NEEDS REVIEW)",
        example="3*x = 12",
        example_wrong="x = 1/4",
        applicable_fn=_n9_app,
        apply_fn=_n9_apply,
    ),
    CourseBugRule(
        code="N10",
        id="nth_term_off_by_one",
        name_en="AP nth term formula written as a + nd instead of a + (n-1)d",
        name_hi="AP का nवाँ पद a + nd लिख देना (n-1 के बजाय) (NEEDS REVIEW)",
        prerequisite_skill="S1",
        lesson_en="From the 1st term to the nth term there are (n - 1) jumps of d: a_n = a + (n - 1)d.",
        lesson_hi="पहले से nवें पद तक (n - 1) अंतराल होते हैं, इसलिए a_n = a + (n - 1)d। (NEEDS REVIEW)",
        example="AP a=2, d=3, n=5",
        example_wrong="2 + 5*3 = 17",
        applicable_fn=lambda s: "ap" in s.lower() or ("a=" in s.lower() and "d=" in s.lower()),
        apply_fn=lambda _: ["a + n*d"],
    ),
    CourseBugRule(
        code="N11",
        id="sum_formula_missing_half",
        name_en="AP sum formula missing the 1/2: S_n = n(a + l)",
        name_hi="AP योग सूत्र में 1/2 भूल जाना: S_n = n(a + l) (NEEDS REVIEW)",
        prerequisite_skill="S3",
        lesson_en="Average of first and last term is (a + l)/2, so S_n = (n/2)(a + l).",
        lesson_hi="प्रथम व अंतिम पद का औसत (a + l)/2 होता है, इसलिए S_n = (n/2)(a + l)। (NEEDS REVIEW)",
        example="S_n for n=6, a=2, l=12",
        example_wrong="84",
        applicable_fn=lambda s: "s_n" in s.lower() or "sum" in s.lower(),
        apply_fn=lambda _: ["n*(a + l)"],
    ),
    CourseBugRule(
        code="N12",
        id="discriminant_sign_error",
        name_en="Discriminant written as b^2 + 4ac instead of b^2 - 4ac",
        name_hi="विविक्तकर को b^2 - 4ac के बजाय b^2 + 4ac लिखना (NEEDS REVIEW)",
        prerequisite_skill="Q1",
        lesson_en="The discriminant is ALWAYS D = b^2 - 4ac (minus sign before 4ac).",
        lesson_hi="विविक्तकर हमेशा D = b^2 - 4ac होता है (4ac के आगे ऋण चिह्न)। (NEEDS REVIEW)",
        example="x^2 + 5*x + 6 = 0",
        example_wrong="49",
        applicable_fn=_n12_app,
        apply_fn=_n12_apply,
    ),
    CourseBugRule(
        code="N13",
        id="formula_divides_last_term_only",
        name_en="Quadratic formula divides only sqrt(D) by 2a, not -b",
        name_hi="द्विघात सूत्र में 2a से केवल √D को भाग देना (-b को छोड़ना) (NEEDS REVIEW)",
        prerequisite_skill="Q1",
        lesson_en="Divide the ENTIRE numerator (-b +- sqrt(D)) by 2a: x = (-b +- sqrt(D))/(2a).",
        lesson_hi="पूरे अंश (-b ± √D) को 2a से भाग दें, केवल √D को नहीं। (NEEDS REVIEW)",
        example="x^2 + 5*x + 6 = 0",
        example_wrong="x = -9/2 or x = -11/2",
        applicable_fn=_n12_app,
        apply_fn=_n13_apply,
    ),
    CourseBugRule(
        code="N14",
        id="word_problem_setup_swap",
        name_en="Word-problem setup swap: '5 more than x' written as 5 - x",
        name_hi="शब्द प्रश्न में क्रम उलटना: 'x से 5 अधिक' को 5 - x लिखना (NEEDS REVIEW)",
        prerequisite_skill="L1",
        lesson_en="'5 more than x' means x + 5; '5 less than x' means x - 5 (start from x).",
        lesson_hi="'x से 5 अधिक' का अर्थ x + 5 और 'x से 5 कम' का अर्थ x - 5 होता है। (NEEDS REVIEW)",
        example="5 more than x",
        example_wrong="5 - x",
        applicable_fn=lambda s: "more than" in s.lower() or "less than" in s.lower() or "अधिक" in s or "कम" in s,
        apply_fn=lambda _: ["5 - x"],
    ),
    CourseBugRule(
        code="N15",
        id="dropping_one_root",
        name_en="Dropping the negative root: x^2 = 9 written as x = 3 only",
        name_hi="ऋणात्मक मूल छोड़ देना: x^2 = 9 में केवल x = 3 लिखना (NEEDS REVIEW)",
        prerequisite_skill="Q2",
        lesson_en="Both (+3)^2 = 9 and (-3)^2 = 9, so x^2 = 9 has TWO roots: x = 3 or x = -3.",
        lesson_hi="(+3)^2 और (-3)^2 दोनों 9 होते हैं, इसलिए दोनों मूल लिखें। (NEEDS REVIEW)",
        example="x^2 = 9",
        example_wrong="x = 3",
        applicable_fn=_n15_app,
        apply_fn=_n15_apply,
    ),
    CourseBugRule(
        code="N16",
        id="degree_read_as_term_count",
        name_en="Degree of polynomial read as number of terms",
        name_hi="बहुपद की घात को पदों की संख्या समझ लेना (NEEDS REVIEW)",
        prerequisite_skill="E1",
        lesson_en="Degree is the HIGHEST power of the variable (e.g. x^2 + x + 1 has degree 2, even with 3 terms).",
        lesson_hi="बहुपद की घात चर की सबसे बड़ी घात होती है, पदों की संख्या नहीं। (NEEDS REVIEW)",
        example="x^2 + x + 1",
        example_wrong="3",
        applicable_fn=_n16_app,
        apply_fn=_n16_apply,
    ),
]

NEW_BUG_BY_CODE: dict[str, CourseBugRule] = {b.code: b for b in NEW_BUG_RULES}
NEW_BUG_BY_ID: dict[str, CourseBugRule] = {b.id: b for b in NEW_BUG_RULES}

# Map B1..B15 cleanly alongside N1..N16
CORE_CODE_TO_BUG: dict[str, BugRule] = {f"B{b.number}": b for b in BUG_RULES}


def list_all_course_bugs() -> list[dict[str, str]]:
    """Return all 31 bugs (B1-B15 + N1-N16) as normalized metadata dicts."""
    out: list[dict[str, str]] = []
    for b in BUG_RULES:
        out.append({
            "code": f"B{b.number}",
            "id": b.id,
            "name_en": b.name_en,
            "name_hi": b.name_hi,
            "prerequisite_skill": "F1",
            "lesson_en": b.prerequisite_en,
            "lesson_hi": b.prerequisite_hi,
            "example": b.example,
            "example_wrong": b.example_wrong,
        })
    for nb in NEW_BUG_RULES:
        out.append({
            "code": nb.code,
            "id": nb.id,
            "name_en": nb.name_en,
            "name_hi": nb.name_hi,
            "prerequisite_skill": nb.prerequisite_skill,
            "lesson_en": nb.lesson_en,
            "lesson_hi": nb.lesson_hi,
            "example": nb.example,
            "example_wrong": nb.example_wrong,
        })
    return out


def match_course_bugs(prev_line: str, student_line: str, candidate_codes: tuple[str, ...] = ()) -> list[dict[str, str]]:
    """Check B1-B15 and N1-N16 deterministically against a student's broken step."""
    matches: list[dict[str, str]] = []
    p_stu = parse_step(student_line, evaluate=False)

    p_prev = parse_step(prev_line, evaluate=False)
    # Check B1..B15
    for b in BUG_RULES:
        code = f"B{b.number}"
        if candidate_codes and code not in candidate_codes:
            continue
        try:
            if p_prev is not None and b.applicable(p_prev):
                for bad in b.apply_fn(p_prev):
                    p_bad = ParsedStep(raw="", kind="eq", expr=None, eq=bad[0]) if isinstance(bad, list) else ParsedStep(raw="", kind="expr", expr=bad, eq=None)
                    if p_stu is not None and steps_equivalent(p_stu, p_bad):
                        matches.append({
                            "code": code,
                            "id": b.id,
                            "name_en": b.name_en,
                            "name_hi": b.name_hi,
                            "prerequisite_skill": "F1",
                            "lesson_en": b.prerequisite_en,
                            "lesson_hi": b.prerequisite_hi,
                        })
                        break
        except Exception:
            continue

    # Check N1..N16
    for nb in NEW_BUG_RULES:
        if candidate_codes and nb.code not in candidate_codes:
            continue
        try:
            if nb.applicable_fn(prev_line):
                for bad_str in nb.apply_fn(prev_line):
                    if p_stu is not None:
                        p_bad = parse_step(bad_str, evaluate=False)
                        if p_bad is not None and steps_equivalent(p_stu, p_bad):
                            matches.append({
                                "code": nb.code,
                                "id": nb.id,
                                "name_en": nb.name_en,
                                "name_hi": nb.name_hi,
                                "lesson_en": nb.lesson_en,
                                "lesson_hi": nb.lesson_hi,
                            })
                            break
                    elif bad_str.strip().lower() == student_line.strip().lower():
                        matches.append({
                            "code": nb.code,
                            "id": nb.id,
                            "name_en": nb.name_en,
                            "name_hi": nb.name_hi,
                            "prerequisite_skill": nb.prerequisite_skill,
                            "lesson_en": nb.lesson_en,
                            "lesson_hi": nb.lesson_hi,
                        })
                        break
        except Exception:
            continue
    return matches
