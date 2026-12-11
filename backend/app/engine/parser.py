"""SymPy expression and step parser preserving AST structure for misconception matching."""

from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor, TimeoutError as FuturesTimeout
from dataclasses import dataclass
import re
from typing import Any

import sympy as sp
from sympy.parsing.sympy_parser import (
    convert_xor,
    implicit_multiplication_application,
    parse_expr,
    standard_transformations,
)

from app.config import get_settings

_FORBIDDEN_TOKENS = re.compile(
    r"(__|import|eval|exec|lambda|open|getattr|setattr|delattr|globals|locals|compile|os\.|sys\.|;)",
    re.IGNORECASE,
)


def _check_ast_bounds(expr: sp.Basic, max_nodes: int, max_exp: int) -> None:
    """Reject overly deep expressions or huge exponents (prevents CPU/memory DoS)."""
    nodes = 0
    for node in sp.preorder_traversal(expr):
        nodes += 1
        if nodes > max_nodes:
            raise ValueError("Expression exceeds maximum AST complexity.")
        if isinstance(node, sp.Pow) and node.exp.is_Integer:
            if abs(int(node.exp)) > max_exp:
                raise ValueError("Exponent exceeds maximum permitted magnitude.")

TRANSFORMATIONS = standard_transformations + (
    implicit_multiplication_application,
    convert_xor,
)

# Common single-letter algebra symbols so parse_expr doesn't misinterpret them
_COMMON_SYMBOLS = {
    name: sp.Symbol(name)
    for name in ["a", "b", "c", "d", "m", "n", "p", "q", "r", "t", "u", "v", "w", "x", "y", "z"]
}


def clean_latex_or_text(raw: str) -> str:
    """Normalize basic LaTeX / Unicode / informal math notation into SymPy-friendly text."""
    s = raw.strip()
    if not s:
        return ""
    s = s.replace("−", "-").replace("–", "-").replace("×", "*").replace("·", "*").replace("÷", "/")
    s = s.replace("±", "+-").replace("\\pm", "+-")
    s = s.replace("\\cdot", "*").replace("\\times", "*")
    s = s.replace("√", "sqrt")
    s = re.sub(r"\\sqrt\{([^{}]+)\}", r"sqrt(\1)", s)
    # Handle \frac{num}{den} (simple non-nested or 1-level nested)
    for _ in range(3):
        new_s = re.sub(r"\\frac\{([^{}]+)\}\{([^{}]+)\}", r"((\1)/(\2))", s)
        if new_s == s:
            break
        s = new_s
    s = s.replace("\\left(", "(").replace("\\right)", ")")
    s = s.replace("{", "(").replace("}", ")")
    s = s.replace("$", "")
    # Strip trailing punctuation
    s = s.rstrip(".;,")
    # Convert unicode superscripts
    s = s.replace("²", "^2").replace("³", "^3")
    return s.strip()


def parse_sympy_expr(raw: str, evaluate: bool = False) -> sp.Expr:
    """Parse a math expression string into a SymPy Expr with strict safety bounds.

    Uses evaluate=False by default so structural patterns like (2*x)^2 or 1/2 + 1/3
    are preserved for bug matching.
    """
    settings = get_settings()
    if len(raw) > settings.sympy_max_expr_len:
        raise ValueError("Expression exceeds maximum permitted length.")
    if _FORBIDDEN_TOKENS.search(raw):
        raise ValueError("Expression contains disallowed syntax.")

    text = clean_latex_or_text(raw)
    if not text:
        raise ValueError("Empty expression")
    local_dict = dict(_COMMON_SYMBOLS)
    local_dict["sqrt"] = sp.sqrt
    if not evaluate:
        with sp.evaluate(False):
            expr = parse_expr(
                text,
                local_dict=local_dict,
                transformations=TRANSFORMATIONS,
                evaluate=False,
            )
    else:
        expr = parse_expr(
            text,
            local_dict=local_dict,
            transformations=TRANSFORMATIONS,
            evaluate=True,
        )
    if not isinstance(expr, sp.Basic):
        raise ValueError(f"Could not parse expression: {raw}")
    _check_ast_bounds(expr, settings.sympy_max_ast_nodes, settings.sympy_max_exponent)
    return expr


@dataclass
class ParsedStep:
    """Represents one parsed line of a student's solution."""

    kind: str  # "expr" | "eq" | "or_eqs" | "pm_eq"
    raw: str
    expr: sp.Expr | None = None
    eq: sp.Eq | None = None
    eqs: list[sp.Eq] | None = None

    def primary_symbol(self) -> sp.Symbol:
        syms: set[sp.Symbol] = set()
        if self.expr is not None:
            syms.update(self.expr.free_symbols)
        if self.eq is not None:
            syms.update(self.eq.free_symbols)
        if self.eqs:
            for e in self.eqs:
                syms.update(e.free_symbols)
        if sp.Symbol("x") in syms:
            return sp.Symbol("x")
        if syms:
            return sorted(syms, key=lambda s: s.name)[0]
        return sp.Symbol("x")


def _parse_single_eq(text: str, evaluate: bool = False) -> sp.Eq:
    parts = text.split("=")
    if len(parts) != 2:
        raise ValueError(f"Invalid equation: {text}")
    lhs = parse_sympy_expr(parts[0], evaluate=evaluate)
    rhs = parse_sympy_expr(parts[1], evaluate=evaluate)
    return sp.Eq(lhs, rhs, evaluate=False)


def parse_step(raw: str, evaluate: bool = False) -> ParsedStep:
    """Parse a solution line into a ParsedStep (expr, eq, or_eqs, or pm_eq)."""
    text = clean_latex_or_text(raw)
    if not text:
        raise ValueError("Empty step")

    # Handle "+-" (plus-minus) in quadratic formula lines like x = (-5 +- 1)/2
    if "+-" in text and "=" in text:
        plus_text = text.replace("+-", "+")
        minus_text = text.replace("+-", "-")
        eq_plus = _parse_single_eq(plus_text, evaluate=True)
        eq_minus = _parse_single_eq(minus_text, evaluate=True)
        return ParsedStep(kind="pm_eq", raw=raw, eqs=[eq_plus, eq_minus])

    # Handle "or" / "and" / comma-separated root/factor equations like "x = 2 or x = 3" or "x = 2, 3"
    if re.search(r"\b(?:or|and|ya|या|और)\b", text, flags=re.IGNORECASE):
        clauses = [
            c.strip()
            for c in re.split(r"\b(?:or|and|ya|या|और)\b", text, flags=re.IGNORECASE)
            if c.strip()
        ]
        if clauses and all("=" in c for c in clauses):
            eqs = [_parse_single_eq(c, evaluate=evaluate) for c in clauses]
            return ParsedStep(kind="or_eqs", raw=raw, eqs=eqs)

    if "," in text and "=" in text:
        parts = [p.strip() for p in text.split(",") if p.strip()]
        if len(parts) >= 2:
            if all("=" in p for p in parts):
                eqs = [_parse_single_eq(p, evaluate=evaluate) for p in parts]
                return ParsedStep(kind="or_eqs", raw=raw, eqs=eqs)
            if "=" in parts[0]:
                lhs_var = parts[0].split("=", 1)[0].strip()
                expanded = [parts[0]] + [f"{lhs_var} = {p}" for p in parts[1:]]
                eqs = [_parse_single_eq(c, evaluate=evaluate) for c in expanded]
                return ParsedStep(kind="or_eqs", raw=raw, eqs=eqs)

    if "=" in text:
        eq = _parse_single_eq(text, evaluate=evaluate)
        return ParsedStep(kind="eq", raw=raw, eq=eq)

    expr = parse_sympy_expr(text, evaluate=evaluate)
    return ParsedStep(kind="expr", raw=raw, expr=expr)


def eval_expr(expr: sp.Expr) -> sp.Expr:
    """Safely evaluate an already-parsed SymPy AST node without calling sympify on raw strings."""
    if not isinstance(expr, sp.Basic):
        raise ValueError("eval_expr only accepts parsed SymPy objects.")
    if isinstance(expr, sp.Atom):
        return expr
    rebuilt_args = [eval_expr(a) if isinstance(a, sp.Expr) else a for a in expr.args]
    return expr.func(*rebuilt_args)


def _solution_set(eqs: list[sp.Eq], var: sp.Symbol) -> sp.Set | None:
    try:
        sol = sp.EmptySet
        for eq in eqs:
            diff = sp.simplify(eval_expr(eq.lhs) - eval_expr(eq.rhs))
            if diff == 0:
                return sp.S.Complexes
            s = sp.solveset(diff, var, domain=sp.S.Complexes)
            if isinstance(s, sp.ConditionSet):
                return None
            sol = sp.Union(sol, s)
        return sol
    except Exception:
        return None


def _steps_equivalent_sync(step_a: ParsedStep, step_b: ParsedStep) -> bool:
    """Return True if two ParsedSteps are mathematically equivalent."""
    if step_a.kind == "expr" and step_b.kind == "expr":
        assert step_a.expr is not None and step_b.expr is not None
        try:
            diff = sp.simplify(eval_expr(step_a.expr) - eval_expr(step_b.expr))
            if diff == 0:
                return True
            # Handle numeric / radical identities such as sqrt(25) vs 5
            return sp.simplify(sp.radsimp(eval_expr(step_a.expr) - eval_expr(step_b.expr))) == 0
        except Exception:
            return False

    eqs_a: list[sp.Eq] | None = None
    eqs_b: list[sp.Eq] | None = None
    if step_a.kind == "eq" and step_a.eq is not None:
        eqs_a = [step_a.eq]
    elif step_a.kind in ("or_eqs", "pm_eq") and step_a.eqs:
        eqs_a = step_a.eqs

    if step_b.kind == "eq" and step_b.eq is not None:
        eqs_b = [step_b.eq]
    elif step_b.kind in ("or_eqs", "pm_eq") and step_b.eqs:
        eqs_b = step_b.eqs

    if eqs_a is None or eqs_b is None:
        return False

    # Direct single-equation algebraic equivalence (handles multi-variable equations too)
    if len(eqs_a) == 1 and len(eqs_b) == 1:
        da = sp.simplify(eval_expr(eqs_a[0].lhs) - eval_expr(eqs_a[0].rhs))
        db = sp.simplify(eval_expr(eqs_b[0].lhs) - eval_expr(eqs_b[0].rhs))
        if da == 0 and db == 0:
            return True
        if da != 0 and db != 0:
            try:
                ratio = sp.simplify(da / db)
                if ratio.is_number and ratio != 0:
                    return True
            except Exception:
                pass

    var = step_a.primary_symbol()
    sol_a = _solution_set(eqs_a, var)
    sol_b = _solution_set(eqs_b, var)
    if sol_a is None or sol_b is None:
        return False
    try:
        return sp.simplify(sol_a == sol_b) is True or sol_a.equals(sol_b) is True
    except Exception:
        return sol_a == sol_b


_EQUIV_EXECUTOR = ThreadPoolExecutor(max_workers=8)


def steps_equivalent(step_a: ParsedStep, step_b: ParsedStep) -> bool:
    """Run SymPy equivalence check inside a bounded time budget."""
    timeout = get_settings().sympy_timeout_seconds
    future = _EQUIV_EXECUTOR.submit(_steps_equivalent_sync, step_a, step_b)
    try:
        return bool(future.result(timeout=timeout))
    except (FuturesTimeout, Exception):
        future.cancel()
        return False


def step_to_string(step: ParsedStep | sp.Basic | list[sp.Eq]) -> str:
    """Render a ParsedStep or SymPy object into clean human-readable algebra text."""
    if isinstance(step, ParsedStep):
        if step.kind == "expr" and step.expr is not None:
            return str(step.expr).replace("**", "^")
        if step.kind == "eq" and step.eq is not None:
            return f"{step.eq.lhs} = {step.eq.rhs}".replace("**", "^")
        if step.eqs:
            return " or ".join(f"{e.lhs} = {e.rhs}".replace("**", "^") for e in step.eqs)
        return step.raw
    if isinstance(step, list):
        return " or ".join(f"{e.lhs} = {e.rhs}".replace("**", "^") for e in step)
    if isinstance(step, sp.Eq):
        return f"{step.lhs} = {step.rhs}".replace("**", "^")
    return str(step).replace("**", "^")
