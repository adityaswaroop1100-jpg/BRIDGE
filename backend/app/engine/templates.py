"""Parameterized SymPy-verified problem template engine (120 bug + 40 Class 6-8 foundation templates)."""

from __future__ import annotations

from dataclasses import dataclass
import random
from typing import Callable

import sympy as sp

from app.engine.bugs import BUG_BY_ID
from app.engine.parser import parse_step, step_to_string, steps_equivalent


@dataclass(frozen=True)
class TemplateSpec:
    id: str
    bug_id: str | None
    concept_id: str
    topic: str
    grade: int
    difficulty: int
    prompt_en_tpl: str
    prompt_hi_tpl: str
    expr_builder: Callable[[random.Random], tuple[str, dict[str, int]]]
    hints_builder: Callable[[str, dict[str, int]], list[str]]
    bug_sensitivity: tuple[str, ...]
    is_foundation: bool = False
    status: str = "draft"
    version: str = "1.0"
    source_id: str = "src-bridge-templates-v1"


def _solve_expected(expr_str: str) -> str:
    parsed = parse_step(expr_str, evaluate=False)
    if parsed is None:
        return expr_str
    if parsed.kind == "eq" and parsed.eq is not None:
        syms = sorted(parsed.eq.free_symbols, key=lambda s: s.name)
        if syms:
            sols = sp.solve(parsed.eq.lhs - parsed.eq.rhs, syms[0])
            if sols:
                return " or ".join(f"{syms[0].name} = {sp.sstr(s)}" for s in sols)
    if parsed.expr is not None:
        return sp.sstr(sp.simplify(sp.expand(parsed.expr))).replace("**", "^")
    return expr_str


def _wrong_answers_for_bugs(expr_str: str, correct_str: str, bug_ids: tuple[str, ...]) -> dict[str, str]:
    p_correct = parse_step(correct_str, evaluate=False)
    wrong: dict[str, str] = {}
    for bid in bug_ids:
        rule = BUG_BY_ID.get(bid)
        if rule is None:
            continue
        try:
            if not rule.applicable(expr_str):
                continue
            cand = step_to_string(rule.apply(expr_str))
            p_cand = parse_step(cand, evaluate=False)
            if p_cand is not None and p_correct is not None and not steps_equivalent(p_cand, p_correct):
                wrong[bid] = cand
        except Exception:
            continue
    return wrong


# 15 bugs * 8 parameterized variants each = 120 algebra templates
def _build_bug_templates() -> list[TemplateSpec]:
    specs: list[TemplateSpec] = []
    bug_configs: list[
        tuple[
            str,
            str,
            str,
            int,
            str,
            str,
            Callable[[random.Random, int], tuple[str, dict[str, int]]],
        ]
    ] = [
        (
            "square_of_sum",
            "c8_identities",
            "brackets_and_signs",
            8,
            "Expand: {expr}",
            "विस्तार करें (NEEDS REVIEW): {expr}",
            lambda r, v: (f"({f'{r.randint(2,5)}*' if v % 2 else ''}x + {r.randint(2,9)})^2", {}),
        ),
        (
            "sign_not_flipped_on_transposition",
            "c7_linear_eq",
            "brackets_and_signs",
            8,
            "Solve for x: {expr}",
            "x का मान निकालें (NEEDS REVIEW): {expr}",
            lambda r, v: (f"{r.randint(2,6)}*x + {r.randint(2,12)} = {r.randint(15,35)}", {}),
        ),
        (
            "negative_not_distributed",
            "c7_brackets",
            "brackets_and_signs",
            8,
            "Simplify: {expr}",
            "सरल करें (NEEDS REVIEW): {expr}",
            lambda r, v: (f"{r.randint(4,9)}*x - ({r.randint(2,4)}*x + {r.randint(1,9)})", {}),
        ),
        (
            "cancel_across_addition",
            "c8_rational_alg",
            "brackets_and_signs",
            9,
            "Check if {expr} can be simplified further (or leave uncancelled over common denominator).",
            "सरल करें (NEEDS REVIEW): {expr}",
            lambda r, v: (f"(x + {r.randint(2,9)})/x", {}),
        ),
        (
            "distribute_to_first_term_only",
            "c7_brackets",
            "brackets_and_signs",
            8,
            "Expand: {expr}",
            "विस्तार करें (NEEDS REVIEW): {expr}",
            lambda r, v: (f"{r.randint(2,7)}*(x + {r.randint(2,9)})", {}),
        ),
        (
            "add_unlike_terms",
            "c7_like_terms",
            "brackets_and_signs",
            8,
            "Simplify if possible: {expr}",
            "सरल करें (NEEDS REVIEW): {expr}",
            lambda r, v: (f"{r.randint(2,8)}*x + {r.randint(2,8)}*y", {}),
        ),
        (
            "coefficient_not_squared",
            "c8_exponents",
            "brackets_and_signs",
            8,
            "Expand: {expr}",
            "विस्तार करें (NEEDS REVIEW): {expr}",
            lambda r, v: (f"({r.randint(2,7)}*x)^2", {}),
        ),
        (
            "sqrt_of_sum",
            "c9_radicals",
            "quadratics",
            9,
            "Evaluate: {expr}",
            "मान ज्ञात करें (NEEDS REVIEW): {expr}",
            lambda r, v: (
                f"sqrt({p[0]} + {p[1]})",
                {"a": p[0], "b": p[1]},
            )
            if (p := r.choice([(9, 16), (36, 64), (25, 144), (64, 225)]))
            else ("sqrt(9 + 16)", {}),
        ),
        (
            "divide_one_term_only",
            "c8_rational_alg",
            "brackets_and_signs",
            8,
            "Simplify: {expr}",
            "सरल करें (NEEDS REVIEW): {expr}",
            lambda r, v: (f"({r.randint(2,5)*2}*x + {r.randint(2,6)*2})/2", {}),
        ),
        (
            "zero_product_misuse",
            "c10_quadratics",
            "quadratics",
            10,
            "Solve for x: {expr}",
            "x के मान निकालें (NEEDS REVIEW): {expr}",
            lambda r, v: (f"(x - {r.randint(1,4)})*(x - {r.randint(5,8)}) = {r.randint(2,10)}", {}),
        ),
        (
            "negative_times_negative",
            "c6_integers",
            "brackets_and_signs",
            7,
            "Multiply and simplify: {expr}",
            "गुणा करें (NEEDS REVIEW): {expr}",
            lambda r, v: (f"(-{r.randint(2,6)})*(-{r.randint(2,7)}*x)", {}),
        ),
        (
            "root_sign_flip",
            "c10_quadratics",
            "quadratics",
            10,
            "Find all roots x: {expr}",
            "मूल ज्ञात करें (NEEDS REVIEW): {expr}",
            lambda r, v: (f"(x - {r.randint(1,5)})*(x - {r.randint(6,10)}) = 0", {}),
        ),
        (
            "quadratic_formula_b_sign",
            "c10_quadratics",
            "quadratics",
            10,
            "Solve using quadratic formula: {expr}",
            "द्विघात सूत्र से हल करें (NEEDS REVIEW): {expr}",
            lambda r, v: (
                f"x^2 + {r1 + r2}*x + {r1 * r2} = 0",
                {},
            )
            if (r1 := r.randint(1, 4)) and (r2 := r.randint(r1 + 1, 7))
            else ("x^2 + 5*x + 6 = 0", {}),
        ),
        (
            "exponents_multiplied_not_added",
            "c7_exponents",
            "brackets_and_signs",
            8,
            "Simplify into single power: {expr}",
            "एक घात में लिखें (NEEDS REVIEW): {expr}",
            lambda r, v: (f"x^{r.randint(2,5)} * x^{r.randint(3,7)}", {}),
        ),
        (
            "fraction_add_across",
            "c6_fractions",
            "brackets_and_signs",
            7,
            "Add the fractions carefully: {expr}",
            "भिन्न जोड़ें (NEEDS REVIEW): {expr}",
            lambda r, v: (f"{r.randint(1,3)}/{r.randint(2,5)} + {r.randint(1,3)}/{r.randint(3,7)}", {}),
        ),
    ]

    for bug_id, concept_id, topic, grade, p_en, p_hi, builder in bug_configs:
        rule = BUG_BY_ID[bug_id]
        for v in range(1, 9):  # 8 templates per bug = 120
            tid = f"tpl-{bug_id}-{v:02d}"

            def _make_expr(b=builder, var_idx=v):
                def _fn(rng: random.Random) -> tuple[str, dict[str, int]]:
                    expr, meta = b(rng, var_idx)
                    # Vary template slightly across v=1..8
                    if bug_id == "square_of_sum" and var_idx % 2 == 1:
                        expr = f"(x + {rng.randint(2, 9) + var_idx // 2})^2"
                    elif bug_id == "sign_not_flipped_on_transposition" and var_idx >= 5:
                        expr = f"{rng.randint(2,6)}*x - {rng.randint(2,9)} = {rng.randint(10,30)}"
                    return expr, meta

                return _fn

            def _make_hints(b_rule=rule):
                def _hfn(expr: str, _params: dict[str, int]) -> list[str]:
                    return [
                        f"Hint 1: Check the key rule — {b_rule.prerequisite_en}.",
                        f"Hint 2: Apply SymPy check cleanly on {expr} before simplifying final terms.",
                        f"Worked answer: {_solve_expected(expr)}",
                    ]

                return _hfn

            specs.append(
                TemplateSpec(
                    id=tid,
                    bug_id=bug_id,
                    concept_id=concept_id,
                    topic=topic,
                    grade=grade,
                    difficulty=min(5, 1 + (v - 1) // 2),
                    prompt_en_tpl=p_en,
                    prompt_hi_tpl=p_hi,
                    expr_builder=_make_expr(),
                    hints_builder=_make_hints(),
                    bug_sensitivity=(bug_id,),
                    is_foundation=False,
                    status="draft",
                )
            )
    return specs


# 40 Class 6-8 arithmetic/pre-algebra foundation templates (integers, fractions, order_of_ops, exponents, linear_eq)
def _build_foundation_templates() -> list[TemplateSpec]:
    specs: list[TemplateSpec] = []
    # 8 templates across each of 5 foundation domains = 40 templates
    domains = [
        ("c6_integers", "integers", 6, "Compute integer value: {expr}", "पूर्णांक मान निकालें (NEEDS REVIEW): {expr}", "negative_times_negative"),
        ("c6_fractions", "fractions", 6, "Add/simplify fractions: {expr}", "भिन्न हल करें (NEEDS REVIEW): {expr}", "fraction_add_across"),
        ("c7_bodmas", "order_of_ops", 7, "Evaluate using BODMAS: {expr}", "क्रम नियम से मान निकालें (NEEDS REVIEW): {expr}", "distribute_to_first_term_only"),
        ("c7_exponents", "exponents", 7, "Simplify exponents: {expr}", "घातांक सरल करें (NEEDS REVIEW): {expr}", "exponents_multiplied_not_added"),
        ("c7_linear_eq", "linear_equations", 7, "Solve for x: {expr}", "x का मान निकालें (NEEDS REVIEW): {expr}", "sign_not_flipped_on_transposition"),
    ]
    for concept_id, dom, grade, p_en, p_hi, linked_bug in domains:
        for v in range(1, 9):
            tid = f"fnd-{dom}-{v:02d}"

            def _make_fnd_builder(d_name=dom, idx=v):
                def _bfn(rng: random.Random) -> tuple[str, dict[str, int]]:
                    if d_name == "integers":
                        a = rng.randint(2, 9) + idx
                        b = rng.randint(2, 8)
                        return f"(-{a})*(-{b}*x)" if idx % 2 == 0 else f"(-{a}) - (-{b})", {"a": a, "b": b}
                    if d_name == "fractions":
                        d1 = rng.choice([2, 3, 4, 5])
                        d2 = rng.choice([3, 5, 7])
                        if d1 == d2:
                            d2 += 1
                        return f"{rng.randint(1, d1 - 1)}/{d1} + {rng.randint(1, d2 - 1)}/{d2}", {}
                    if d_name == "order_of_ops":
                        a = rng.randint(2, 6)
                        b = rng.randint(2, 7) + idx % 3
                        return f"{a}*(x + {b})", {"a": a, "b": b}
                    if d_name == "exponents":
                        return f"x^{rng.randint(2, 4)} * x^{rng.randint(1, 5)}", {}
                    # linear_equations
                    c = rng.randint(2, 5)
                    rhs = rng.randint(10, 35) + idx
                    return f"{c}*x + {rng.randint(2, 9)} = {rhs}", {}

                return _bfn

            specs.append(
                TemplateSpec(
                    id=tid,
                    bug_id=None if dom == "integers" and v % 2 else linked_bug,
                    concept_id=concept_id,
                    topic=dom,
                    grade=grade,
                    difficulty=1 + (v - 1) // 3,
                    prompt_en_tpl=p_en,
                    prompt_hi_tpl=p_hi,
                    expr_builder=_make_fnd_builder(),
                    hints_builder=lambda expr, _p: [
                        "Hint 1: Break into small steps carefully tracking signs.",
                        "Hint 2: Apply brackets, denominators, or inverse operations on both sides.",
                        f"Worked answer: {_solve_expected(expr)}",
                    ],
                    bug_sensitivity=(linked_bug,),
                    is_foundation=True,
                    status="draft",
                )
            )
    return specs


ALL_TEMPLATES: list[TemplateSpec] = _build_bug_templates() + _build_foundation_templates()
TEMPLATE_BY_ID: dict[str, TemplateSpec] = {t.id: t for t in ALL_TEMPLATES}


def generate_variant(spec: TemplateSpec, seed: int | None = None, avoid_exprs: set[str] | None = None) -> dict[str, object]:
    """Render a fresh SymPy-verified variant ensuring wrong answers differ from correct answer."""
    rng = random.Random(seed)
    expr_str = ""
    params: dict[str, int] = {}
    for attempt in range(15):
        sub_rng = rng if attempt == 0 else random.Random((seed or random.randint(1, 99999)) + attempt * 71)
        expr_str, params = spec.expr_builder(sub_rng)
        if not avoid_exprs or expr_str not in avoid_exprs:
            break

    correct = _solve_expected(expr_str)
    wrong_map = _wrong_answers_for_bugs(expr_str, correct, spec.bug_sensitivity)
    hints = spec.hints_builder(expr_str, params)

    return {
        "template_id": spec.id,
        "bug_id": spec.bug_id,
        "concept_id": spec.concept_id,
        "topic": spec.topic,
        "grade": spec.grade,
        "difficulty": spec.difficulty,
        "prompt_en": spec.prompt_en_tpl.format(expr=expr_str),
        "prompt_hi": spec.prompt_hi_tpl.format(expr=expr_str),
        "expr": expr_str,
        "correct_answer": correct,
        "wrong_answers": wrong_map,
        "hints": hints,
        "is_foundation": spec.is_foundation,
        "params": params,
    }


def list_templates_for_bug(bug_id: str) -> list[TemplateSpec]:
    return [t for t in ALL_TEMPLATES if t.bug_id == bug_id and not t.is_foundation]


def list_templates_for_concept(concept_id: str) -> list[TemplateSpec]:
    return [t for t in ALL_TEMPLATES if t.concept_id == concept_id]
