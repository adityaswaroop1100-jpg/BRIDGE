"""Structured spoken-math renderer and dictation normalizer for Voice-First Mode."""

from __future__ import annotations

import re

import sympy as sp

from app.engine.parser import clean_latex_or_text, parse_step


_EN_WORDS = {
    "open": "open bracket",
    "close": "close bracket",
    "squared": "squared",
    "cubed": "cubed",
    "pow": "to the power of",
    "plus": "plus",
    "minus": "minus",
    "negative": "negative",
    "times": "times",
    "over": "over",
    "divided_by": "divided by",
    "equals": "equals",
    "sqrt": "square root of",
    "or": "or",
    "pm": "plus or minus",
}

_HI_WORDS = {
    "open": "कोष्ठक शुरू",
    "close": "कोष्ठक बंद",
    "squared": "का वर्ग",
    "cubed": "का घन",
    "pow": "की घात",
    "plus": "धन",
    "minus": "ऋण",
    "negative": "ऋणात्मक",
    "times": "गुणा",
    "over": "बटा",
    "divided_by": "भाग",
    "equals": "बराबर",
    "sqrt": "का वर्गमूल",
    "or": "या",
    "pm": "धन या ऋण",
}


def _vocab(lang: str) -> dict[str, str]:
    return _HI_WORDS if lang == "hi" else _EN_WORDS


def _is_simple_atom(expr: sp.Expr) -> bool:
    return isinstance(expr, (sp.Symbol, sp.Integer, sp.Float)) and not (expr.is_Number and expr < 0)


def _needs_parens_in_mul(expr: sp.Expr) -> bool:
    return isinstance(expr, sp.Add)


def _expr_to_tokens(expr: sp.Expr, lang: str) -> list[str]:
    v = _vocab(lang)

    if isinstance(expr, sp.Symbol):
        return [expr.name]

    if isinstance(expr, sp.Integer):
        val = int(expr)
        if val < 0:
            return [v["negative"], str(abs(val))]
        return [str(val)]

    if isinstance(expr, sp.Float):
        val = float(expr)
        if val < 0:
            return [v["negative"], str(abs(val)).rstrip("0").rstrip(".")]
        return [str(val).rstrip("0").rstrip(".")]

    if isinstance(expr, sp.Rational) and not isinstance(expr, sp.Integer):
        p, q = int(expr.p), int(expr.q)
        if p < 0:
            return [v["negative"], str(abs(p)), v["over"], str(q)]
        return [str(p), v["over"], str(q)]

    if isinstance(expr, sp.Pow):
        base, exp = expr.base, expr.exp
        # sqrt(...)
        if exp == sp.Rational(1, 2):
            if _is_simple_atom(base):
                return [v["sqrt"], *_expr_to_tokens(base, lang)]
            return [v["sqrt"], v["open"], *_expr_to_tokens(base, lang), v["close"]]

        # Reciprocal 1/x
        if exp == -1:
            if _is_simple_atom(base):
                return ["1", v["over"], *_expr_to_tokens(base, lang)]
            return ["1", v["over"], v["open"], *_expr_to_tokens(base, lang), v["close"]]

        if _is_simple_atom(base):
            base_tokens = _expr_to_tokens(base, lang)
        else:
            base_tokens = [v["open"], *_expr_to_tokens(base, lang), v["close"]]

        if exp == 2:
            return [*base_tokens, v["squared"]]
        if exp == 3:
            return [*base_tokens, v["cubed"]]
        if _is_simple_atom(exp):
            return [*base_tokens, v["pow"], *_expr_to_tokens(exp, lang)]
        return [*base_tokens, v["pow"], v["open"], *_expr_to_tokens(exp, lang), v["close"]]

    if isinstance(expr, sp.Mul):
        args = list(expr.args)
        # Check for numerator / denominator pattern
        dens = [a.base for a in args if isinstance(a, sp.Pow) and a.exp == -1]
        nums = [a for a in args if not (isinstance(a, sp.Pow) and a.exp == -1)]

        if dens:
            with sp.evaluate(False):
                num_expr = sp.Integer(1) if not nums else (nums[0] if len(nums) == 1 else sp.Mul(*nums, evaluate=False))
                den_expr = dens[0] if len(dens) == 1 else sp.Mul(*dens, evaluate=False)
            num_tokens = (
                [v["open"], *_expr_to_tokens(num_expr, lang), v["close"]]
                if isinstance(num_expr, sp.Add)
                else _expr_to_tokens(num_expr, lang)
            )
            den_tokens = (
                [v["open"], *_expr_to_tokens(den_expr, lang), v["close"]]
                if isinstance(den_expr, (sp.Add, sp.Mul))
                else _expr_to_tokens(den_expr, lang)
            )
            sep = v["divided_by"] if isinstance(num_expr, sp.Add) or isinstance(den_expr, sp.Add) else v["over"]
            return [*num_tokens, sep, *den_tokens]

        # Leading -1 in Mul
        if len(args) >= 2 and args[0] == -1:
            rest = args[1:]
            with sp.evaluate(False):
                inner = rest[0] if len(rest) == 1 else sp.Mul(*rest, evaluate=False)
            if isinstance(inner, sp.Add):
                return [v["negative"], v["open"], *_expr_to_tokens(inner, lang), v["close"]]
            return [v["negative"], *_expr_to_tokens(inner, lang)]

        # Standard product: order numeric coefficient first, then symbols/pows/adds
        ordered = sorted(
            args,
            key=lambda a: (0 if a.is_number else 1, 0 if isinstance(a, (sp.Symbol, sp.Pow)) else 1),
        )
        tokens: list[str] = []
        for idx, factor in enumerate(ordered):
            if _needs_parens_in_mul(factor):
                f_tokens = [v["open"], *_expr_to_tokens(factor, lang), v["close"]]
            elif isinstance(factor, sp.Mul) or (factor.is_Number and factor < 0 and idx > 0):
                f_tokens = [v["open"], *_expr_to_tokens(factor, lang), v["close"]]
            else:
                f_tokens = _expr_to_tokens(factor, lang)

            if idx > 0:
                prev = ordered[idx - 1]
                # Implicit multiplication for coeff*symbol like 2*x -> "2 x", otherwise explicit "times"
                is_coeff_var = prev.is_Number and isinstance(factor, (sp.Symbol, sp.Pow))
                if not is_coeff_var:
                    tokens.append(v["times"])
            tokens.extend(f_tokens)
        return tokens

    if isinstance(expr, sp.Add):
        terms = list(expr.args)
        # Preserve readable order: variable/higher-power terms first if not already ordered
        tokens: list[str] = []
        for idx, term in enumerate(terms):
            # Check if term has a negative sign when idx > 0
            is_neg = False
            pos_term = term
            if term.is_Number and term < 0:
                is_neg = True
                pos_term = -term
            elif isinstance(term, sp.Mul) and term.args:
                if term.args[0] == -1:
                    is_neg = True
                    rest = term.args[1:]
                    with sp.evaluate(False):
                        pos_term = rest[0] if len(rest) == 1 else sp.Mul(*rest, evaluate=False)
                elif term.args[0].is_Number and term.args[0] < 0:
                    is_neg = True
                    with sp.evaluate(False):
                        pos_term = sp.Mul(-term.args[0], *term.args[1:], evaluate=False)

            if idx == 0:
                if is_neg:
                    tokens.append(v["negative"])
                    if isinstance(pos_term, sp.Add):
                        tokens.extend([v["open"], *_expr_to_tokens(pos_term, lang), v["close"]])
                    else:
                        tokens.extend(_expr_to_tokens(pos_term, lang))
                else:
                    tokens.extend(_expr_to_tokens(term, lang))
            else:
                if is_neg:
                    tokens.append(v["minus"])
                    if isinstance(pos_term, sp.Add):
                        tokens.extend([v["open"], *_expr_to_tokens(pos_term, lang), v["close"]])
                    else:
                        tokens.extend(_expr_to_tokens(pos_term, lang))
                else:
                    tokens.append(v["plus"])
                    tokens.extend(_expr_to_tokens(term, lang))
        return tokens

    return [str(expr)]


def _join_spoken_tokens(tokens: list[str], lang: str) -> str:
    v = _vocab(lang)
    out: list[str] = []
    for idx, tok in enumerate(tokens):
        if tok == v["open"]:
            out.append(tok + ",")
        elif tok == v["close"]:
            if out:
                out[-1] = out[-1].rstrip(",") + ","
            out.append(tok + ",")
        elif tok in (v["squared"], v["cubed"], v["equals"], v["or"]):
            if out:
                out[-1] = out[-1].rstrip(",")
            if tok in (v["squared"], v["cubed"]):
                if out and out[-1].endswith(v["close"]):
                    out[-1] = out[-1] + ","
                out.append(tok)
            else:
                out.append(tok)
        else:
            out.append(tok)
    text = " ".join(out)
    text = re.sub(r"\s+,", ",", text)
    text = re.sub(r",\s*,", ",", text)
    return text.strip(" ,")


def to_spoken(expr_str: str, lang: str = "en") -> str:
    """Convert an algebra expression or equation into structured spoken maths."""
    v = _vocab(lang)
    cleaned = clean_latex_or_text(expr_str)
    if not cleaned:
        return ""

    # Handle explicit "+-" template cleanly before parsing
    if "+-" in cleaned and "=" in cleaned:
        lhs_raw, rhs_raw = cleaned.split("=", 1)
        lhs_sp = to_spoken(lhs_raw, lang=lang)
        rhs_tokens = rhs_raw.replace("+-", " + ").strip()
        rhs_spoken = to_spoken(rhs_tokens, lang=lang).replace(f" {v['plus']} ", f" {v['pm']} ", 1)
        return f"{lhs_sp} {v['equals']} {rhs_spoken}"

    step = parse_step(cleaned, evaluate=False)
    if step.kind == "expr" and step.expr is not None:
        return _join_spoken_tokens(_expr_to_tokens(step.expr, lang), lang)
    if step.kind == "eq" and step.eq is not None:
        tokens = [
            *_expr_to_tokens(step.eq.lhs, lang),
            v["equals"],
            *_expr_to_tokens(step.eq.rhs, lang),
        ]
        return _join_spoken_tokens(tokens, lang)
    if step.eqs:
        parts = []
        for eq in step.eqs:
            t = [*_expr_to_tokens(eq.lhs, lang), v["equals"], *_expr_to_tokens(eq.rhs, lang)]
            parts.append(_join_spoken_tokens(t, lang))
        return f" {v['or']} ".join(parts)
    return cleaned


_SPOKEN_NUMBERS = {
    "zero": "0",
    "one": "1",
    "two": "2",
    "three": "3",
    "four": "4",
    "five": "5",
    "six": "6",
    "seven": "7",
    "eight": "8",
    "nine": "9",
    "ten": "10",
    "eleven": "11",
    "twelve": "12",
    "thirteen": "13",
    "fourteen": "14",
    "fifteen": "15",
    "sixteen": "16",
    "seventeen": "17",
    "eighteen": "18",
    "nineteen": "19",
    "twenty": "20",
    "twenty five": "25",
    "thirty": "30",
    "forty": "40",
    "fifty": "50",
    "hundred": "100",
    "शून्य": "0",
    "एक": "1",
    "दो": "2",
    "तीन": "3",
    "चार": "4",
    "पाँच": "5",
    "पांच": "5",
    "छह": "6",
    "सात": "7",
    "आठ": "8",
    "नौ": "9",
    "दस": "10",
    "ग्यारह": "11",
    "बारह": "12",
    "सत्रह": "17",
    "बीस": "20",
    "पच्चीस": "25",
}


def spoken_to_math(spoken_text: str) -> str:
    """Normalize dictated English or Hindi math phrases into SymPy-ready algebra notation."""
    s = spoken_text.lower().strip()
    replacements = [
        ("open bracket", "("),
        ("start bracket", "("),
        ("close bracket", ")"),
        ("end bracket", ")"),
        ("कोष्ठक शुरू", "("),
        ("कोष्ठक बंद", ")"),
        ("square root of", "sqrt("),
        ("का वर्गमूल", "sqrt("),
        ("plus or minus", "+-"),
        ("whole squared", ")^2"),
        ("whole square", ")^2"),
        ("squared", "^2"),
        ("square", "^2"),
        ("का वर्ग", "^2"),
        ("cubed", "^3"),
        ("to the power of", "^"),
        ("to the power", "^"),
        ("की घात", "^"),
        ("divided by", "/"),
        ("over", "/"),
        ("बटा", "/"),
        ("equals", "="),
        ("is equal to", "="),
        ("बराबर", "="),
        ("plus", "+"),
        ("धन", "+"),
        ("minus", "-"),
        ("negative", "-"),
        ("ऋण", "-"),
        ("times", "*"),
        ("into", "*"),
        ("गुणा", "*"),
    ]
    for phrase, sym in replacements:
        s = s.replace(phrase, f" {sym} ")

    tokens = s.replace(",", " ").split()
    mapped = [_SPOKEN_NUMBERS.get(tok, tok) for tok in tokens]
    joined = " ".join(mapped)
    # Clean spacing around operators and parentheses
    joined = re.sub(r"\(\s+", "(", joined)
    joined = re.sub(r"\s+\)", ")", joined)
    joined = re.sub(r"\s*\^\s*", "^", joined)
    joined = re.sub(r"\s+", " ", joined).strip()
    # Balance unclosed sqrt( if user said "square root of x plus y"
    if "sqrt(" in joined and joined.count("(") > joined.count(")"):
        joined += ")" * (joined.count("(") - joined.count(")"))
    return joined
