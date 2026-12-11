"""15 algebra misconception bug rules powered by SymPy AST matching."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Callable

import sympy as sp

from app.engine.parser import ParsedStep, eval_expr, parse_step


@dataclass(frozen=True)
class BugRule:
    id: str
    number: int
    name_en: str
    name_hi: str
    prerequisite_en: str
    prerequisite_hi: str
    lesson_id: str
    example: str
    example_wrong: str
    applicable_fn: Callable[[ParsedStep], bool]
    apply_fn: Callable[[ParsedStep], list[sp.Basic | list[sp.Eq]]]

    def applicable(self, item: str | sp.Basic | ParsedStep) -> bool:
        step = _coerce_step(item)
        if step is None:
            return False
        try:
            return bool(self.applicable_fn(step))
        except Exception:
            return False

    def apply(self, item: str | sp.Basic | ParsedStep) -> sp.Basic | list[sp.Eq]:
        step = _coerce_step(item)
        if step is None:
            raise ValueError(f"Cannot parse input for bug {self.id}")
        variants = self.apply_fn(step)
        if not variants:
            raise ValueError(f"Bug {self.id} is not applicable to {step.raw}")
        return variants[0]

    def apply_variants(self, item: str | sp.Basic | ParsedStep) -> list[sp.Basic | list[sp.Eq]]:
        step = _coerce_step(item)
        if step is None:
            return []
        try:
            return self.apply_fn(step)
        except Exception:
            return []


def _coerce_step(item: str | sp.Basic | ParsedStep) -> ParsedStep | None:
    if isinstance(item, ParsedStep):
        return item
    if isinstance(item, sp.Eq):
        return ParsedStep(kind="eq", raw=str(item), eq=item)
    if isinstance(item, sp.Basic):
        return ParsedStep(kind="expr", raw=str(item), expr=item)
    if isinstance(item, str):
        try:
            return parse_step(item, evaluate=False)
        except Exception:
            return None
    return None


def _transform_expr_first(expr: sp.Expr, matcher: Callable[[sp.Expr], sp.Expr | None]) -> sp.Expr | None:
    """Walk an expression top-down and replace the first subexpression matched by matcher."""
    replaced = matcher(expr)
    if replaced is not None:
        return replaced
    if not expr.args:
        return None
    for idx, arg in enumerate(expr.args):
        if isinstance(arg, sp.Expr):
            sub = _transform_expr_first(arg, matcher)
            if sub is not None:
                new_args = list(expr.args)
                new_args[idx] = sub
                with sp.evaluate(False):
                    return expr.func(*new_args)
    return None


def _apply_to_step_expr(
    step: ParsedStep,
    matcher: Callable[[sp.Expr], sp.Expr | None],
) -> list[sp.Basic | list[sp.Eq]]:
    if step.kind == "expr" and step.expr is not None:
        res = _transform_expr_first(step.expr, matcher)
        return [res] if res is not None else []
    if step.kind == "eq" and step.eq is not None:
        res_l = _transform_expr_first(step.eq.lhs, matcher)
        if res_l is not None:
            return [sp.Eq(res_l, step.eq.rhs, evaluate=False)]
        res_r = _transform_expr_first(step.eq.rhs, matcher)
        if res_r is not None:
            return [sp.Eq(step.eq.lhs, res_r, evaluate=False)]
    return []


# ---------------------------------------------------------------------------
# 1. square_of_sum: (a+b)^2 -> a^2 + b^2
# ---------------------------------------------------------------------------
def _match_square_of_sum(expr: sp.Expr) -> sp.Expr | None:
    if isinstance(expr, sp.Pow) and expr.exp == 2 and isinstance(expr.base, sp.Add) and len(expr.base.args) >= 2:
        with sp.evaluate(False):
            return sp.Add(*[sp.Pow(t, 2, evaluate=False) for t in expr.base.args], evaluate=False)
    return None


def _app_square_of_sum(step: ParsedStep) -> bool:
    return len(_apply_to_step_expr(step, _match_square_of_sum)) > 0


def _apply_square_of_sum(step: ParsedStep) -> list[sp.Basic | list[sp.Eq]]:
    return _apply_to_step_expr(step, _match_square_of_sum)


# ---------------------------------------------------------------------------
# 2. sign_not_flipped_on_transposition: term moved across = keeps its sign
# ---------------------------------------------------------------------------
def _app_transposition(step: ParsedStep) -> bool:
    if step.kind != "eq" or step.eq is None:
        return False
    return isinstance(step.eq.lhs, sp.Add) and len(step.eq.lhs.args) >= 2


def _apply_transposition(step: ParsedStep) -> list[sp.Basic | list[sp.Eq]]:
    if step.kind != "eq" or step.eq is None or not isinstance(step.eq.lhs, sp.Add):
        return []
    terms = list(step.eq.lhs.args)
    if len(terms) < 2:
        return []
    results: list[sp.Basic | list[sp.Eq]] = []
    ordered_indices = sorted(
        range(len(terms)),
        key=lambda i: (0 if not terms[i].free_symbols else 1, -i),
    )
    for idx in ordered_indices:
        moved = terms[idx]
        remaining = [t for j, t in enumerate(terms) if j != idx]
        with sp.evaluate(False):
            new_lhs = remaining[0] if len(remaining) == 1 else sp.Add(*remaining, evaluate=False)
            new_rhs = sp.Add(step.eq.rhs, moved, evaluate=False)
            results.append(sp.Eq(new_lhs, new_rhs, evaluate=False))
    return results


# ---------------------------------------------------------------------------
# 3. negative_not_distributed: -(a+b) -> -a+b
# ---------------------------------------------------------------------------
def _match_neg_not_dist(expr: sp.Expr) -> sp.Expr | None:
    if isinstance(expr, sp.Mul):
        args = list(expr.args)
        has_neg_one = any(a == -1 for a in args)
        add_idx = next((i for i, a in enumerate(args) if isinstance(a, sp.Add) and len(a.args) >= 2), None)
        if has_neg_one and add_idx is not None and len(args) == 2:
            add_expr = args[add_idx]
            first, *rest = add_expr.args
            with sp.evaluate(False):
                neg_first = sp.Mul(sp.Integer(-1), first, evaluate=False)
                return sp.Add(neg_first, *rest, evaluate=False)
    return None


def _app_neg_not_dist(step: ParsedStep) -> bool:
    return len(_apply_to_step_expr(step, _match_neg_not_dist)) > 0


def _apply_neg_not_dist(step: ParsedStep) -> list[sp.Basic | list[sp.Eq]]:
    return _apply_to_step_expr(step, _match_neg_not_dist)


# ---------------------------------------------------------------------------
# 4. cancel_across_addition: (a+b)/a -> b
# ---------------------------------------------------------------------------
def _match_cancel_across_add(expr: sp.Expr) -> sp.Expr | None:
    if isinstance(expr, sp.Mul):
        dens = [a.base for a in expr.args if isinstance(a, sp.Pow) and a.exp == -1]
        adds = [a for a in expr.args if isinstance(a, sp.Add) and len(a.args) >= 2]
        if len(dens) == 1 and len(adds) == 1 and len(expr.args) == 2:
            den = dens[0]
            terms = list(adds[0].args)
            for idx, term in enumerate(terms):
                if eval_expr(term) == eval_expr(den):
                    rest = [t for j, t in enumerate(terms) if j != idx]
                    with sp.evaluate(False):
                        return rest[0] if len(rest) == 1 else sp.Add(*rest, evaluate=False)
    return None


def _app_cancel_across_add(step: ParsedStep) -> bool:
    return len(_apply_to_step_expr(step, _match_cancel_across_add)) > 0


def _apply_cancel_across_add(step: ParsedStep) -> list[sp.Basic | list[sp.Eq]]:
    return _apply_to_step_expr(step, _match_cancel_across_add)


# ---------------------------------------------------------------------------
# 5. distribute_to_first_term_only: a*(b+c) -> a*b + c
# ---------------------------------------------------------------------------
def _match_dist_first_only(expr: sp.Expr) -> sp.Expr | None:
    if isinstance(expr, sp.Mul):
        add_indices = [i for i, a in enumerate(expr.args) if isinstance(a, sp.Add) and len(a.args) >= 2]
        has_inv = any(isinstance(a, sp.Pow) and a.exp == -1 for a in expr.args)
        if len(add_indices) == 1 and not has_inv:
            add_idx = add_indices[0]
            other = [a for i, a in enumerate(expr.args) if i != add_idx]
            if not other or (len(other) == 1 and other[0] == -1):
                return None
            add_expr = expr.args[add_idx]
            first, *rest = add_expr.args
            with sp.evaluate(False):
                coeff = other[0] if len(other) == 1 else sp.Mul(*other, evaluate=False)
                first_prod = sp.Mul(coeff, first, evaluate=False)
                return sp.Add(first_prod, *rest, evaluate=False)
    return None


def _app_dist_first_only(step: ParsedStep) -> bool:
    return len(_apply_to_step_expr(step, _match_dist_first_only)) > 0


def _apply_dist_first_only(step: ParsedStep) -> list[sp.Basic | list[sp.Eq]]:
    return _apply_to_step_expr(step, _match_dist_first_only)


# ---------------------------------------------------------------------------
# 6. add_unlike_terms: 2*x + 3*y -> 5*x*y
# ---------------------------------------------------------------------------
def _split_coeff_var(term: sp.Expr) -> tuple[sp.Expr, sp.Expr]:
    ev = eval_expr(term)
    coeff, rest = ev.as_coeff_Mul()
    return coeff, rest


def _match_add_unlike(expr: sp.Expr) -> sp.Expr | None:
    if isinstance(expr, sp.Add) and len(expr.args) == 2:
        t0, t1 = expr.args
        c0, v0 = _split_coeff_var(t0)
        c1, v1 = _split_coeff_var(t1)
        if v0 != 1 and v1 != 1 and v0 != v1:
            combined_coeff = sp.simplify(c0 + c1)
            with sp.evaluate(False):
                return sp.Mul(combined_coeff, v0, v1, evaluate=False)
    return None


def _app_add_unlike(step: ParsedStep) -> bool:
    return len(_apply_to_step_expr(step, _match_add_unlike)) > 0


def _apply_add_unlike(step: ParsedStep) -> list[sp.Basic | list[sp.Eq]]:
    return _apply_to_step_expr(step, _match_add_unlike)


# ---------------------------------------------------------------------------
# 7. coefficient_not_squared: (2*x)^2 -> 2*x^2
# ---------------------------------------------------------------------------
def _match_coeff_not_sq(expr: sp.Expr) -> sp.Expr | None:
    if isinstance(expr, sp.Pow) and expr.exp == 2 and isinstance(expr.base, sp.Mul):
        num_args = [a for a in expr.base.args if a.is_number]
        sym_args = [a for a in expr.base.args if not a.is_number]
        if num_args and sym_args:
            coeff = eval_expr(sp.Mul(*num_args))
            if coeff not in (1, -1):
                with sp.evaluate(False):
                    var_part = sym_args[0] if len(sym_args) == 1 else sp.Mul(*sym_args, evaluate=False)
                    return sp.Mul(coeff, sp.Pow(var_part, 2, evaluate=False), evaluate=False)
    return None


def _app_coeff_not_sq(step: ParsedStep) -> bool:
    return len(_apply_to_step_expr(step, _match_coeff_not_sq)) > 0


def _apply_coeff_not_sq(step: ParsedStep) -> list[sp.Basic | list[sp.Eq]]:
    return _apply_to_step_expr(step, _match_coeff_not_sq)


# ---------------------------------------------------------------------------
# 8. sqrt_of_sum: sqrt(a^2 + b^2) -> a + b
# ---------------------------------------------------------------------------
def _fake_term_sqrt(term: sp.Expr) -> sp.Expr:
    if isinstance(term, sp.Pow) and term.exp == 2:
        return term.base
    ev = eval_expr(term)
    if ev.is_Number and ev >= 0:
        return sp.sqrt(ev)
    return sp.sqrt(term, evaluate=False)


def _match_sqrt_of_sum(expr: sp.Expr) -> sp.Expr | None:
    if isinstance(expr, sp.Pow) and expr.exp == sp.Rational(1, 2) and isinstance(expr.base, sp.Add):
        if len(expr.base.args) >= 2:
            with sp.evaluate(False):
                return sp.Add(*[_fake_term_sqrt(t) for t in expr.base.args], evaluate=False)
    return None


def _app_sqrt_of_sum(step: ParsedStep) -> bool:
    return len(_apply_to_step_expr(step, _match_sqrt_of_sum)) > 0


def _apply_sqrt_of_sum(step: ParsedStep) -> list[sp.Basic | list[sp.Eq]]:
    return _apply_to_step_expr(step, _match_sqrt_of_sum)


# ---------------------------------------------------------------------------
# 9. divide_one_term_only: (4*x + 6)/2 -> 2*x + 6
# ---------------------------------------------------------------------------
def _match_divide_one_term(expr: sp.Expr) -> sp.Expr | None:
    if isinstance(expr, sp.Mul):
        dens = [a.base for a in expr.args if isinstance(a, sp.Pow) and a.exp == -1]
        adds = [a for a in expr.args if isinstance(a, sp.Add) and len(a.args) >= 2]
        if len(dens) == 1 and len(adds) == 1 and len(expr.args) == 2:
            den = eval_expr(dens[0])
            if den.is_number and abs(den) > 1:
                first, *rest = adds[0].args
                divided_first = sp.simplify(eval_expr(first) / den)
                with sp.evaluate(False):
                    return sp.Add(divided_first, *rest, evaluate=False)
    return None


def _app_divide_one_term(step: ParsedStep) -> bool:
    return len(_apply_to_step_expr(step, _match_divide_one_term)) > 0


def _apply_divide_one_term(step: ParsedStep) -> list[sp.Basic | list[sp.Eq]]:
    return _apply_to_step_expr(step, _match_divide_one_term)


# ---------------------------------------------------------------------------
# 10. zero_product_misuse: (x-2)(x-3)=6 -> x=8 or x=9
# ---------------------------------------------------------------------------
def _linear_factors(expr: sp.Expr) -> list[sp.Expr] | None:
    if isinstance(expr, sp.Mul):
        factors = [a for a in expr.args if isinstance(a, sp.Add) and a.free_symbols]
        if len(factors) >= 2 and len(factors) == len(expr.args):
            return factors
    return None


def _app_zero_product_misuse(step: ParsedStep) -> bool:
    if step.kind != "eq" or step.eq is None:
        return False
    factors = _linear_factors(step.eq.lhs)
    rhs = eval_expr(step.eq.rhs)
    return factors is not None and rhs.is_number and rhs != 0


def _apply_zero_product_misuse(step: ParsedStep) -> list[sp.Basic | list[sp.Eq]]:
    if step.kind != "eq" or step.eq is None:
        return []
    factors = _linear_factors(step.eq.lhs)
    rhs = eval_expr(step.eq.rhs)
    if factors is None or not rhs.is_number or rhs == 0:
        return []
    eqs = [sp.Eq(f, rhs, evaluate=False) for f in factors]
    return [eqs]


# ---------------------------------------------------------------------------
# 11. negative_times_negative: (-a)*(-b) -> -a*b
# ---------------------------------------------------------------------------
def _is_neg_factor(arg: sp.Expr) -> tuple[bool, sp.Expr]:
    if arg.is_Number and arg < 0:
        return True, -arg
    if isinstance(arg, sp.Mul) and any(a == -1 or (a.is_Number and a < 0) for a in arg.args):
        pos_args = []
        neg_count = 0
        for a in arg.args:
            if a == -1:
                neg_count += 1
            elif a.is_Number and a < 0:
                neg_count += 1
                pos_args.append(-a)
            else:
                pos_args.append(a)
        if neg_count % 2 == 1:
            with sp.evaluate(False):
                pos = pos_args[0] if len(pos_args) == 1 else sp.Mul(*pos_args, evaluate=False)
            return True, pos
    return False, arg


def _match_neg_times_neg(expr: sp.Expr) -> sp.Expr | None:
    if isinstance(expr, sp.Mul) and len(expr.args) >= 2:
        neg_count = 0
        pos_parts: list[sp.Expr] = []
        for a in expr.args:
            is_neg, pos = _is_neg_factor(a)
            if is_neg:
                neg_count += 1
                if pos != 1:
                    pos_parts.append(pos)
            else:
                pos_parts.append(a)
        if neg_count >= 2 and pos_parts:
            num_prod = sp.Integer(1)
            sym_parts: list[sp.Expr] = []
            for p in pos_parts:
                ev = eval_expr(p)
                if ev.is_number:
                    num_prod *= ev
                else:
                    sym_parts.append(p)
            with sp.evaluate(False):
                factors: list[sp.Expr] = [sp.Integer(-1)]
                if num_prod != 1:
                    factors.append(num_prod)
                factors.extend(sym_parts)
                return sp.Mul(*factors, evaluate=False)
    return None


def _app_neg_times_neg(step: ParsedStep) -> bool:
    return len(_apply_to_step_expr(step, _match_neg_times_neg)) > 0


def _apply_neg_times_neg(step: ParsedStep) -> list[sp.Basic | list[sp.Eq]]:
    return _apply_to_step_expr(step, _match_neg_times_neg)


# ---------------------------------------------------------------------------
# 12. root_sign_flip: factors (x-p)(x-q)=0 reported with roots -p and -q
# ---------------------------------------------------------------------------
def _app_root_sign_flip(step: ParsedStep) -> bool:
    if step.kind != "eq" or step.eq is None:
        return False
    factors = _linear_factors(step.eq.lhs)
    return factors is not None and eval_expr(step.eq.rhs) == 0


def _apply_root_sign_flip(step: ParsedStep) -> list[sp.Basic | list[sp.Eq]]:
    if step.kind != "eq" or step.eq is None:
        return []
    factors = _linear_factors(step.eq.lhs)
    if factors is None or eval_expr(step.eq.rhs) != 0:
        return []
    var = step.primary_symbol()
    flipped_eqs: list[sp.Eq] = []
    for f in factors:
        sols = sp.solve(eval_expr(f), var)
        if not sols:
            return []
        flipped_eqs.append(sp.Eq(var, -sols[0], evaluate=False))
    return [flipped_eqs]


# ---------------------------------------------------------------------------
# 13. quadratic_formula_b_sign: uses b instead of -b
# ---------------------------------------------------------------------------
def _quadratic_coeffs(step: ParsedStep) -> tuple[sp.Symbol, sp.Expr, sp.Expr, sp.Expr] | None:
    if step.kind != "eq" or step.eq is None:
        return None
    if isinstance(step.eq.lhs, sp.Mul):
        return None
    var = step.primary_symbol()
    poly_expr = sp.expand(eval_expr(step.eq.lhs) - eval_expr(step.eq.rhs))
    try:
        poly = sp.Poly(poly_expr, var)
    except Exception:
        return None
    if poly.degree() != 2:
        return None
    a, b, c = poly.all_coeffs()
    if b == 0:
        return None
    return var, a, b, c


def _app_quad_b_sign(step: ParsedStep) -> bool:
    return _quadratic_coeffs(step) is not None


def _apply_quad_b_sign(step: ParsedStep) -> list[sp.Basic | list[sp.Eq]]:
    coeffs = _quadratic_coeffs(step)
    if coeffs is None:
        return []
    var, a, b, c = coeffs
    disc = sp.sqrt(b**2 - 4 * a * c)
    r1 = sp.simplify((b + disc) / (2 * a))
    r2 = sp.simplify((b - disc) / (2 * a))
    return [[sp.Eq(var, r1, evaluate=False), sp.Eq(var, r2, evaluate=False)]]


# ---------------------------------------------------------------------------
# 14. exponents_multiplied_not_added: x^a * x^b -> x^(a*b)
# ---------------------------------------------------------------------------
def _match_exponents_mult(expr: sp.Expr) -> sp.Expr | None:
    if isinstance(expr, sp.Mul) and len(expr.args) == 2:
        a, b = expr.args
        if isinstance(a, sp.Pow) and isinstance(b, sp.Pow) and eval_expr(a.base) == eval_expr(b.base):
            with sp.evaluate(False):
                return sp.Pow(a.base, eval_expr(a.exp * b.exp), evaluate=False)
    return None


def _app_exponents_mult(step: ParsedStep) -> bool:
    return len(_apply_to_step_expr(step, _match_exponents_mult)) > 0


def _apply_exponents_mult(step: ParsedStep) -> list[sp.Basic | list[sp.Eq]]:
    return _apply_to_step_expr(step, _match_exponents_mult)


# ---------------------------------------------------------------------------
# 15. fraction_add_across: a/b + c/d -> (a+c)/(b+d)
# ---------------------------------------------------------------------------
def _extract_fraction(term: sp.Expr) -> tuple[sp.Expr, sp.Expr] | None:
    if isinstance(term, sp.Rational) and term.q != 1:
        return sp.Integer(term.p), sp.Integer(term.q)
    if isinstance(term, sp.Mul):
        dens = [a.base for a in term.args if isinstance(a, sp.Pow) and a.exp == -1]
        nums = [a for a in term.args if not (isinstance(a, sp.Pow) and a.exp == -1)]
        if len(dens) == 1:
            num = nums[0] if len(nums) == 1 else (sp.Integer(1) if not nums else sp.Mul(*nums, evaluate=False))
            return num, dens[0]
    if isinstance(term, sp.Pow) and term.exp == -1:
        return sp.Integer(1), term.base
    return None


def _match_frac_add_across(expr: sp.Expr) -> sp.Expr | None:
    if isinstance(expr, sp.Add) and len(expr.args) == 2:
        f1 = _extract_fraction(expr.args[0])
        f2 = _extract_fraction(expr.args[1])
        if f1 is not None and f2 is not None:
            n1, d1 = f1
            n2, d2 = f2
            with sp.evaluate(False):
                num = sp.Add(n1, n2, evaluate=False)
                den = sp.Add(d1, d2, evaluate=False)
                return sp.Mul(num, sp.Pow(den, -1, evaluate=False), evaluate=False)
    return None


def _app_frac_add_across(step: ParsedStep) -> bool:
    return len(_apply_to_step_expr(step, _match_frac_add_across)) > 0


def _apply_frac_add_across(step: ParsedStep) -> list[sp.Basic | list[sp.Eq]]:
    return _apply_to_step_expr(step, _match_frac_add_across)


# ---------------------------------------------------------------------------
# Registry of all 15 BugRules
# ---------------------------------------------------------------------------
BUG_RULES: list[BugRule] = [
    BugRule(
        id="square_of_sum",
        number=1,
        name_en="(a+b)^2 becomes a^2+b^2",
        name_hi="(a+b)^2 को a^2+b^2 लिख देना (बीच का 2ab पद छोड़ना)",
        prerequisite_en="Area of a split square & distributive multiplication",
        prerequisite_hi="वर्ग का क्षेत्रफल और द्विपद गुणन",
        lesson_id="lesson_1",
        example="(a+b)^2",
        example_wrong="a^2 + b^2",
        applicable_fn=_app_square_of_sum,
        apply_fn=_apply_square_of_sum,
    ),
    BugRule(
        id="sign_not_flipped_on_transposition",
        number=2,
        name_en="Term moved across = without flipping sign",
        name_hi="बराबर (=) के दूसरी तरफ ले जाने पर चिह्न न बदलना",
        prerequisite_en="Balancing both sides of an equation",
        prerequisite_hi="समीकरण के दोनों पक्षों का संतुलन",
        lesson_id="lesson_2",
        example="3*x + 5 = 17",
        example_wrong="3*x = 17 + 5",
        applicable_fn=_app_transposition,
        apply_fn=_apply_transposition,
    ),
    BugRule(
        id="negative_not_distributed",
        number=3,
        name_en="-(a+b) becomes -a+b",
        name_hi="कोष्ठक के बाहर का ऋण अंदर के सभी पदों पर लागू न करना",
        prerequisite_en="Subtracting a grouped sum",
        prerequisite_hi="पूरे कोष्ठक को घटाना",
        lesson_id="lesson_3",
        example="-(a+b)",
        example_wrong="-a + b",
        applicable_fn=_app_neg_not_dist,
        apply_fn=_apply_neg_not_dist,
    ),
    BugRule(
        id="cancel_across_addition",
        number=4,
        name_en="(a+b)/a becomes b",
        name_hi="जोड़ के चिह्न के पार अंश और हर को काट देना",
        prerequisite_en="Division distributes over every numerator term",
        prerequisite_hi="अंश के हर पद में भाग",
        lesson_id="lesson_4",
        example="(a+b)/a",
        example_wrong="b",
        applicable_fn=_app_cancel_across_add,
        apply_fn=_apply_cancel_across_add,
    ),
    BugRule(
        id="distribute_to_first_term_only",
        number=5,
        name_en="a(b+c) becomes ab+c",
        name_hi="बाहर की संख्या से केवल पहले पद को गुणा करना",
        prerequisite_en="Distributive property over addition",
        prerequisite_hi="गुणन का वितरण नियम",
        lesson_id="lesson_5",
        example="a*(b+c)",
        example_wrong="a*b + c",
        applicable_fn=_app_dist_first_only,
        apply_fn=_apply_dist_first_only,
    ),
    BugRule(
        id="add_unlike_terms",
        number=6,
        name_en="2x+3y becomes 5xy",
        name_hi="असमान पदों (2x + 3y) को जोड़कर 5xy बना देना",
        prerequisite_en="Like terms vs unlike terms",
        prerequisite_hi="समान और असमान पद",
        lesson_id="lesson_6",
        example="2*x + 3*y",
        example_wrong="5*x*y",
        applicable_fn=_app_add_unlike,
        apply_fn=_apply_add_unlike,
    ),
    BugRule(
        id="coefficient_not_squared",
        number=7,
        name_en="(2x)^2 becomes 2x^2",
        name_hi="(2x)^2 में गुणांक 2 का वर्ग न करना",
        prerequisite_en="Exponent applies to every factor in a product",
        prerequisite_hi="गुणनफल के प्रत्येक भाग पर घात",
        lesson_id="lesson_7",
        example="(2*x)^2",
        example_wrong="2*x^2",
        applicable_fn=_app_coeff_not_sq,
        apply_fn=_apply_coeff_not_sq,
    ),
    BugRule(
        id="sqrt_of_sum",
        number=8,
        name_en="sqrt(a^2+b^2) becomes a+b",
        name_hi="जोड़ पर वर्गमूल को अलग-अलग बाँट देना",
        prerequisite_en="Order of operations inside a square root",
        prerequisite_hi="वर्गमूल के अंदर का क्रम",
        lesson_id="lesson_8",
        example="sqrt(a^2 + b^2)",
        example_wrong="a + b",
        applicable_fn=_app_sqrt_of_sum,
        apply_fn=_apply_sqrt_of_sum,
    ),
    BugRule(
        id="divide_one_term_only",
        number=9,
        name_en="(4x+6)/2 becomes 2x+6",
        name_hi="अंश के केवल पहले पद को भाग देना",
        prerequisite_en="Dividing every term in a sum",
        prerequisite_hi="जोड़ के हर पद में भाग",
        lesson_id="lesson_9",
        example="(4*x + 6)/2",
        example_wrong="2*x + 6",
        applicable_fn=_app_divide_one_term,
        apply_fn=_apply_divide_one_term,
    ),
    BugRule(
        id="zero_product_misuse",
        number=10,
        name_en="(x-2)(x-3)=6 gives x=8 or x=9",
        name_hi="दाईं ओर 0 न होने पर भी शून्य-गुणन नियम लगा देना",
        prerequisite_en="Zero-product property requires RHS = 0",
        prerequisite_hi="शून्य-गुणन नियम के लिए दायाँ पक्ष 0 होना ज़रूरी",
        lesson_id="lesson_10",
        example="(x - 2)*(x - 3) = 6",
        example_wrong="x - 2 = 6 or x - 3 = 6",
        applicable_fn=_app_zero_product_misuse,
        apply_fn=_apply_zero_product_misuse,
    ),
    BugRule(
        id="negative_times_negative",
        number=11,
        name_en="(-a)(-b) becomes -ab",
        name_hi="दो ऋण संख्याओं का गुणनफल ऋण लिख देना",
        prerequisite_en="Sign rules for multiplication",
        prerequisite_hi="गुणा में चिह्नों के नियम",
        lesson_id="lesson_11",
        example="(-a)*(-b)",
        example_wrong="-a*b",
        applicable_fn=_app_neg_times_neg,
        apply_fn=_apply_neg_times_neg,
    ),
    BugRule(
        id="root_sign_flip",
        number=12,
        name_en="Roots reported with flipped signs",
        name_hi="गुणनखंड (x-p)(x-q)=0 के मूल गलत चिह्न के साथ लिखना",
        prerequisite_en="Setting each linear factor equal to zero",
        prerequisite_hi="हर गुणनखंड को शून्य के बराबर रखना",
        lesson_id="lesson_12",
        example="(x - 2)*(x - 3) = 0",
        example_wrong="x = -2 or x = -3",
        applicable_fn=_app_root_sign_flip,
        apply_fn=_apply_root_sign_flip,
    ),
    BugRule(
        id="quadratic_formula_b_sign",
        number=13,
        name_en="Quadratic formula uses b instead of -b",
        name_hi="द्विघात सूत्र में -b की जगह +b लिख देना",
        prerequisite_en="Quadratic formula coefficients a, b, c",
        prerequisite_hi="द्विघात सूत्र में -b का चिह्न",
        lesson_id="lesson_13",
        example="x^2 + 5*x + 6 = 0",
        example_wrong="x = 3 or x = 2",
        applicable_fn=_app_quad_b_sign,
        apply_fn=_apply_quad_b_sign,
    ),
    BugRule(
        id="exponents_multiplied_not_added",
        number=14,
        name_en="x^a * x^b becomes x^(a*b)",
        name_hi="समान आधार गुणा करने पर घातांक जोड़ने के बजाय गुणा कर देना",
        prerequisite_en="Laws of exponents for multiplication",
        prerequisite_hi="घातांक का गुणन नियम",
        lesson_id="lesson_14",
        example="x^a * x^b",
        example_wrong="x^(a*b)",
        applicable_fn=_app_exponents_mult,
        apply_fn=_apply_exponents_mult,
    ),
    BugRule(
        id="fraction_add_across",
        number=15,
        name_en="a/b + c/d becomes (a+c)/(b+d)",
        name_hi="भिन्नों के अंश और हर को सीधे जोड़ देना",
        prerequisite_en="Common denominators before adding fractions",
        prerequisite_hi="भिन्नों को जोड़ने से पहले हर समान करना",
        lesson_id="lesson_15",
        example="a/b + c/d",
        example_wrong="(a + c)/(b + d)",
        applicable_fn=_app_frac_add_across,
        apply_fn=_apply_frac_add_across,
    ),
]

BUG_BY_ID: dict[str, BugRule] = {rule.id: rule for rule in BUG_RULES}


def get_bug(bug_id: str) -> BugRule | None:
    return BUG_BY_ID.get(bug_id)


def list_bugs() -> list[BugRule]:
    return list(BUG_RULES)
