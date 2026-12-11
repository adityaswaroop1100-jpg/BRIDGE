"""Step-level broken-step locator and bug-rule matcher."""

from __future__ import annotations

from dataclasses import dataclass

import sympy as sp

from app.engine.bugs import BUG_RULES, BugRule
from app.engine.parser import ParsedStep, parse_step, step_to_string, steps_equivalent


@dataclass
class StepDiagnosis:
    broken_step_index: int | None  # 1-based index of the first non-equivalent line
    prev_line: str | None
    broken_line: str | None
    applicable_bug_ids: list[str]
    matching_bug_ids: list[str]
    parse_error: str | None = None


def _variant_to_parsed_step(variant: sp.Basic | list[sp.Eq]) -> ParsedStep:
    if isinstance(variant, list):
        return ParsedStep(kind="or_eqs", raw=step_to_string(variant), eqs=variant)
    if isinstance(variant, sp.Eq):
        return ParsedStep(kind="eq", raw=step_to_string(variant), eq=variant)
    return ParsedStep(kind="expr", raw=step_to_string(variant), expr=variant)


def locate_and_match(lines: list[str], rules: list[BugRule] | None = None) -> StepDiagnosis:
    """Find the first non-equivalent step transition and match applicable bug rules.

    Given a sequence of solution lines [L0, L1, ..., Ln], locate the first index k >= 1
    where Lk is not mathematically equivalent to L_{k-1}. Then test all bug rules
    that are applicable to L_{k-1} to see if apply(L_{k-1}) matches Lk.
    """
    active_rules = rules if rules is not None else BUG_RULES
    cleaned = [line.strip() for line in lines if line and line.strip()]
    if len(cleaned) < 2:
        return StepDiagnosis(
            broken_step_index=None,
            prev_line=cleaned[0] if cleaned else None,
            broken_line=None,
            applicable_bug_ids=[],
            matching_bug_ids=[],
        )

    parsed_steps: list[ParsedStep] = []
    for line in cleaned:
        try:
            parsed_steps.append(parse_step(line, evaluate=False))
        except Exception as exc:
            return StepDiagnosis(
                broken_step_index=None,
                prev_line=None,
                broken_line=line,
                applicable_bug_ids=[],
                matching_bug_ids=[],
                parse_error=f"Failed to parse line '{line}': {exc}",
            )

    broken_idx: int | None = None
    for idx in range(1, len(parsed_steps)):
        if not steps_equivalent(parsed_steps[idx - 1], parsed_steps[idx]):
            broken_idx = idx
            break

    if broken_idx is None:
        return StepDiagnosis(
            broken_step_index=None,
            prev_line=None,
            broken_line=None,
            applicable_bug_ids=[],
            matching_bug_ids=[],
        )

    prev_step = parsed_steps[broken_idx - 1]
    curr_step = parsed_steps[broken_idx]

    applicable_ids: list[str] = []
    matching_ids: list[str] = []

    for rule in active_rules:
        if not rule.applicable(prev_step):
            continue
        applicable_ids.append(rule.id)
        for variant in rule.apply_variants(prev_step):
            variant_step = _variant_to_parsed_step(variant)
            if steps_equivalent(variant_step, curr_step):
                matching_ids.append(rule.id)
                break

    return StepDiagnosis(
        broken_step_index=broken_idx,
        prev_line=cleaned[broken_idx - 1],
        broken_line=cleaned[broken_idx],
        applicable_bug_ids=applicable_ids,
        matching_bug_ids=matching_ids,
    )


def normalize_steps_with_question(lines: list[str], question_first_step: str | None) -> list[str]:
    """Prepend the question's starting expression/equation if the student omitted it."""
    cleaned = [ln.strip() for ln in lines if ln and ln.strip()]
    if not cleaned or not question_first_step:
        return cleaned
    try:
        q0 = parse_step(question_first_step, evaluate=False)
        s0 = parse_step(cleaned[0], evaluate=False)
        if not steps_equivalent(q0, s0):
            return [question_first_step, *cleaned]
    except Exception:
        pass
    return cleaned
