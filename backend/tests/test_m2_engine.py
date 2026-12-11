"""Milestone 2 tests: 15 bug rules, step-level locate, verification, twins, and retest."""

from datetime import datetime, timedelta, timezone
import json
from pathlib import Path

import pytest
import sympy as sp
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db import Base
from app.engine.bugs import BUG_BY_ID, BUG_RULES
from app.engine.parser import ParsedStep, parse_step, steps_equivalent
from app.engine.retest import is_retest_due, schedule_retest, skip_days, submit_retest_answer
from app.engine.steps import locate_and_match
from app.engine.twins import generate_twin_questions, score_twin_answers
from app.engine.verify import verify_student
from app.models import Attempt, BugRecord, Question
from app.seed.loader import seed_db


def _make_memory_db():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
        future=True,
    )
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, future=True)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    seed_db(db)
    return db


def _to_parsed(res) -> ParsedStep:
    if isinstance(res, list):
        return ParsedStep(kind="or_eqs", raw=str(res), eqs=res)
    if isinstance(res, sp.Eq):
        return ParsedStep(kind="eq", raw=str(res), eq=res)
    return ParsedStep(kind="expr", raw=str(res), expr=res)


@pytest.mark.parametrize(
    "bug_id,input_expr,expected_wrong",
    [
        ("square_of_sum", "(a + b)^2", "a^2 + b^2"),
        ("sign_not_flipped_on_transposition", "3*x + 5 = 17", "3*x = 17 + 5"),
        ("negative_not_distributed", "-(a + b)", "-a + b"),
        ("cancel_across_addition", "(a + b)/a", "b"),
        ("distribute_to_first_term_only", "a*(b + c)", "a*b + c"),
        ("add_unlike_terms", "2*x + 3*y", "5*x*y"),
        ("coefficient_not_squared", "(2*x)^2", "2*x^2"),
        ("sqrt_of_sum", "sqrt(a^2 + b^2)", "a + b"),
        ("divide_one_term_only", "(4*x + 6)/2", "2*x + 6"),
        ("zero_product_misuse", "(x - 2)*(x - 3) = 6", "x = 8 or x = 9"),
        ("negative_times_negative", "(-a)*(-b)", "-a*b"),
        ("root_sign_flip", "(x - 2)*(x - 3) = 0", "x = -2 or x = -3"),
        ("quadratic_formula_b_sign", "x^2 + 5*x + 6 = 0", "x = 3 or x = 2"),
        ("exponents_multiplied_not_added", "x^a * x^b", "x^(a*b)"),
        ("fraction_add_across", "a/b + c/d", "(a + c)/(b + d)"),
    ],
)
def test_all_15_bugs_apply(bug_id: str, input_expr: str, expected_wrong: str):
    assert len(BUG_RULES) == 15
    rule = BUG_BY_ID[bug_id]
    assert rule.applicable(input_expr) is True
    actual = rule.apply(input_expr)
    assert steps_equivalent(_to_parsed(actual), parse_step(expected_wrong, evaluate=False))


@pytest.mark.parametrize(
    "steps,expected_idx,expected_bug",
    [
        (["(x + 3)^2", "x^2 + 9"], 1, "square_of_sum"),
        (["3*x + 5 = 17", "3*x = 17 + 5", "x = 22/3"], 1, "sign_not_flipped_on_transposition"),
        (["5*x - (2*x + 4)", "5*x - 2*x + 4", "3*x + 4"], 1, "negative_not_distributed"),
        (["(x + 6)/x", "6"], 1, "cancel_across_addition"),
        (["3*(x + 4)", "3*x + 4"], 1, "distribute_to_first_term_only"),
        (["2*x + 3*y", "5*x*y"], 1, "add_unlike_terms"),
        (["(2*x)^2", "2*x^2"], 1, "coefficient_not_squared"),
        (["sqrt(9 + 16)", "3 + 4", "7"], 1, "sqrt_of_sum"),
        (["(4*x + 6)/2", "2*x + 6"], 1, "divide_one_term_only"),
        (["(x - 2)*(x - 3) = 6", "x - 2 = 6 or x - 3 = 6", "x = 8 or x = 9"], 1, "zero_product_misuse"),
        (["(-3)*(-4*x)", "-12*x"], 1, "negative_times_negative"),
        (["(x - 2)*(x - 3) = 0", "x = -2 or x = -3"], 1, "root_sign_flip"),
        (["x^2 + 5*x + 6 = 0", "x = (5 +- sqrt(25 - 24))/2", "x = 3 or x = 2"], 1, "quadratic_formula_b_sign"),
        (["x^2 * x^3", "x^6"], 1, "exponents_multiplied_not_added"),
        (["1/2 + 1/3", "(1 + 1)/(2 + 3)", "2/5"], 1, "fraction_add_across"),
    ],
)
def test_locate_on_15_sample_solutions(steps: list[str], expected_idx: int, expected_bug: str):
    diag = locate_and_match(steps)
    assert diag.parse_error is None
    assert diag.broken_step_index == expected_idx
    assert expected_bug in diag.matching_bug_ids


def test_all_45_seeded_wrong_attempts_match_expected_bug():
    seed_path = Path(__file__).resolve().parent.parent / "app" / "seed" / "wrong_attempts.json"
    attempts = json.loads(seed_path.read_text(encoding="utf-8"))
    assert len(attempts) >= 40
    for att in attempts:
        diag = locate_and_match(att["steps"])
        assert diag.broken_step_index is not None, f"No broken step found for {att['id']}"
        assert att["expected_bug_id"] in diag.matching_bug_ids, (
            f"Attempt {att['id']} expected {att['expected_bug_id']}, got {diag.matching_bug_ids}"
        )


def test_verification_marks_right_bugs_for_demo_student():
    db = _make_memory_db()
    try:
        report = verify_student(db, "demo-aarav", persist=True)
        verified_ids = {p.bug_id for p in report.verified}
        assert "square_of_sum" in verified_ids
        assert "negative_not_distributed" in verified_ids

        sq_proof = next(p for p in report.verified if p.bug_id == "square_of_sum")
        assert sq_proof.hits == 3
        assert sq_proof.score >= 0.6

        neg_proof = next(p for p in report.verified if p.bug_id == "negative_not_distributed")
        assert neg_proof.hits == 2
        assert neg_proof.score >= 0.6

        # Persisted in DB
        active_sq = (
            db.query(BugRecord)
            .filter(BugRecord.student_id == "demo-aarav", BugRecord.bug_id == "square_of_sum")
            .first()
        )
        assert active_sq is not None
        assert active_sq.status == "active"
    finally:
        db.close()


def test_unmatched_attempt_creates_unverified_candidate():
    db = _make_memory_db()
    try:
        db.add(
            Attempt(
                id="att-unmatched-1",
                student_id="demo-meera",
                question_id="q-bs-1",
                input_type="typed",
                steps_json=json.dumps(["x + 2", "x + 99"]),
                final_answer="x + 99",
                is_correct=False,
            )
        )
        db.commit()
        report = verify_student(db, "demo-meera", persist=True)
        assert len(report.unmatched_attempts) == 1
        um = db.query(BugRecord).filter(BugRecord.student_id == "demo-meera", BugRecord.status == "unverified").first()
        assert um is not None
        assert um.unverified_note_en
        assert um.unverified_note_hi
    finally:
        db.close()


def test_twins_separate_similar_bugs():
    qs = generate_twin_questions("negative_not_distributed", "distribute_to_first_term_only", count=3)
    assert len(qs) >= 2
    for q in qs:
        s_corr = parse_step(q.correct_answer, evaluate=False)
        s_a = parse_step(q.bug_a_answer, evaluate=False)
        s_b = parse_step(q.bug_b_answer, evaluate=False)
        assert not steps_equivalent(s_a, s_b)
        assert not steps_equivalent(s_a, s_corr)
        assert not steps_equivalent(s_b, s_corr)

    # Simulate student making bug A on all twin questions
    answers_a = [q.bug_a_answer for q in qs]
    res = score_twin_answers("negative_not_distributed", "distribute_to_first_term_only", qs, answers_a)
    assert res["winning_bug_id"] == "negative_not_distributed"
    assert res["hits_a"] >= 2


def test_retest_pass_and_fail_and_skip_days():
    db = _make_memory_db()
    try:
        # 1. Schedule a retest 3 days out and verify skip_days brings it due
        rec = (
            db.query(BugRecord)
            .filter(BugRecord.student_id == "demo-meera", BugRecord.bug_id == "square_of_sum")
            .first()
        )
        assert rec is not None
        schedule_retest(rec, days=3)
        db.commit()
        assert not is_retest_due(rec)

        skip_days(db, "demo-meera", days=3)
        db.refresh(rec)
        assert is_retest_due(rec)

        # 2. Pass retest -> repaired
        q = db.query(Question).filter(Question.id == "q-bs-1").first()
        passed, updated, _ = submit_retest_answer(db, rec, q, "x^2 + 6*x + 9")
        assert passed is True
        assert updated.status == "repaired"
        assert updated.repaired_at is not None

        # 3. Fail retest -> relapsed
        due_rec = (
            db.query(BugRecord)
            .filter(BugRecord.student_id == "demo-aarav", BugRecord.bug_id == "sign_not_flipped_on_transposition")
            .first()
        )
        assert due_rec is not None
        assert is_retest_due(due_rec)
        q3 = db.query(Question).filter(Question.id == "q-bs-3").first()
        passed2, updated2, _ = submit_retest_answer(db, due_rec, q3, "x = 22/3")
        assert passed2 is False
        assert updated2.status == "relapsed"
    finally:
        db.close()
