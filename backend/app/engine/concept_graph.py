"""Acyclic Class 6-10 concept graph, 3-question mini-checks, and lowest-failing prerequisite routing."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class ConceptNode:
    id: str
    grade: int
    topic: str
    title_en: str
    title_hi: str
    prerequisites: tuple[str, ...]
    bug_ids: tuple[str, ...]
    mini_check: tuple[tuple[str, str], ...]  # 3 (expr/prompt, correct_answer) pairs


CONCEPTS: list[ConceptNode] = [
    ConceptNode(
        id="c6_integers",
        grade=6,
        topic="integers",
        title_en="Signed Integers & Multiplication of Negatives",
        title_hi="पूर्णांक और ऋण चिह्न नियम (NEEDS REVIEW)",
        prerequisites=(),
        bug_ids=("negative_times_negative",),
        mini_check=(
            ("(-3)*(-4*x)", "12*x"),
            ("(-2)*(-5*x)", "10*x"),
            ("(-5) - (-3)", "-2"),
        ),
    ),
    ConceptNode(
        id="c6_fractions",
        grade=6,
        topic="fractions",
        title_en="Common Denominators & Fraction Operations",
        title_hi="समान हर और भिन्न संक्रियाएँ (NEEDS REVIEW)",
        prerequisites=("c6_integers",),
        bug_ids=("fraction_add_across",),
        mini_check=(
            ("1/2 + 1/3", "5/6"),
            ("1/4 + 1/2", "3/4"),
            ("2/3 + 1/6", "5/6"),
        ),
    ),
    ConceptNode(
        id="c7_bodmas",
        grade=7,
        topic="order_of_ops",
        title_en="Order of Operations (BODMAS) & Simple Expansion",
        title_hi="संक्रिया क्रम (BODMAS) (NEEDS REVIEW)",
        prerequisites=("c6_integers", "c6_fractions"),
        bug_ids=(),
        mini_check=(
            ("2 + 3*4", "14"),
            ("3*(2 + 4)", "18"),
            ("10 - 2*3", "4"),
        ),
    ),
    ConceptNode(
        id="c7_brackets",
        grade=7,
        topic="brackets_and_signs",
        title_en="Distributive Law & Minus Before Brackets",
        title_hi="वितरण नियम और कोष्ठक से पहले ऋण (NEEDS REVIEW)",
        prerequisites=("c6_integers", "c7_bodmas"),
        bug_ids=("distribute_to_first_term_only", "negative_not_distributed"),
        mini_check=(
            ("3*(x + 4)", "3*x + 12"),
            ("-(x + 5)", "-x - 5"),
            ("5*x - (2*x + 3)", "3*x - 3"),
        ),
    ),
    ConceptNode(
        id="c7_like_terms",
        grade=7,
        topic="brackets_and_signs",
        title_en="Combining Like Terms vs Unlike Variables",
        title_hi="सजातीय व विजातीय पद (NEEDS REVIEW)",
        prerequisites=("c6_integers",),
        bug_ids=("add_unlike_terms",),
        mini_check=(
            ("2*x + 3*y", "2*x + 3*y"),
            ("4*x + 2*x", "6*x"),
            ("5*a + 3*b", "5*a + 3*b"),
        ),
    ),
    ConceptNode(
        id="c7_exponents",
        grade=7,
        topic="exponents",
        title_en="Exponent Product Law",
        title_hi="घातांक गुणन नियम (NEEDS REVIEW)",
        prerequisites=("c7_bodmas",),
        bug_ids=("exponents_multiplied_not_added",),
        mini_check=(
            ("x^2 * x^3", "x^5"),
            ("x^4 * x^2", "x^6"),
            ("2^2 * 2^3", "32"),
        ),
    ),
    ConceptNode(
        id="c7_linear_eq",
        grade=7,
        topic="linear_equations",
        title_en="Linear Equations & Transposition Balance",
        title_hi="रैखिक समीकरण और पक्षांतर नियम (NEEDS REVIEW)",
        prerequisites=("c7_brackets", "c7_like_terms"),
        bug_ids=("sign_not_flipped_on_transposition",),
        mini_check=(
            ("2*x + 5 = 11", "x = 3"),
            ("3*x - 4 = 11", "x = 5"),
            ("4*x + 2 = 18", "x = 4"),
        ),
    ),
    ConceptNode(
        id="c8_exponents",
        grade=8,
        topic="brackets_and_signs",
        title_en="Powers of Products (Coefficients & Variables)",
        title_hi="गुणनफल की घात (गुणांक सहित) (NEEDS REVIEW)",
        prerequisites=("c7_exponents",),
        bug_ids=("coefficient_not_squared",),
        mini_check=(
            ("(2*x)^2", "4*x^2"),
            ("(3*x)^2", "9*x^2"),
            ("(5*y)^2", "25*y^2"),
        ),
    ),
    ConceptNode(
        id="c8_identities",
        grade=8,
        topic="brackets_and_signs",
        title_en="Algebraic Identities (a + b)^2",
        title_hi="बीजीय सर्वसमिकाएँ (a + b)^2 (NEEDS REVIEW)",
        prerequisites=("c7_brackets", "c8_exponents"),
        bug_ids=("square_of_sum",),
        mini_check=(
            ("(x + 2)^2", "x^2 + 4*x + 4"),
            ("(x + 3)^2", "x^2 + 6*x + 9"),
            ("(x + 5)^2", "x^2 + 10*x + 25"),
        ),
    ),
    ConceptNode(
        id="c8_rational_alg",
        grade=8,
        topic="brackets_and_signs",
        title_en="Distributing Division & Cancelling Factors vs Sums",
        title_hi="बीजीय भिन्न विभाजन व काटना (NEEDS REVIEW)",
        prerequisites=("c6_fractions", "c7_brackets"),
        bug_ids=("cancel_across_addition", "divide_one_term_only"),
        mini_check=(
            ("(4*x + 6)/2", "2*x + 3"),
            ("(6*x + 9)/3", "2*x + 3"),
            ("(x + 5)/x", "(x + 5)/x"),
        ),
    ),
    ConceptNode(
        id="c9_radicals",
        grade=9,
        topic="quadratics",
        title_en="Radicals & Square Roots Over Sums",
        title_hi="करणी और वर्गमूल नियम (NEEDS REVIEW)",
        prerequisites=("c7_bodmas", "c8_exponents"),
        bug_ids=("sqrt_of_sum",),
        mini_check=(
            ("sqrt(9 + 16)", "5"),
            ("sqrt(36 + 64)", "10"),
            ("sqrt(25 + 144)", "13"),
        ),
    ),
    ConceptNode(
        id="c10_quadratics",
        grade=10,
        topic="quadratics",
        title_en="Quadratic Equations, Zero-Product & Formula",
        title_hi="द्विघात समीकरण व सूत्र (NEEDS REVIEW)",
        prerequisites=("c7_linear_eq", "c8_identities", "c9_radicals"),
        bug_ids=("zero_product_misuse", "root_sign_flip", "quadratic_formula_b_sign"),
        mini_check=(
            ("(x - 2)*(x - 3) = 0", "x = 2 or x = 3"),
            ("x^2 + 5*x + 6 = 0", "x = -3 or x = -2"),
            ("(x - 1)*(x - 4) = 0", "x = 1 or x = 4"),
        ),
    ),
]

CONCEPT_BY_ID: dict[str, ConceptNode] = {c.id: c for c in CONCEPTS}


def validate_acyclic() -> bool:
    """Topological cycle check; raises ValueError if any prerequisite cycle or unknown ID exists."""
    visiting: set[str] = set()
    visited: set[str] = set()

    def dfs(cid: str) -> None:
        if cid in visiting:
            raise ValueError(f"Cycle detected in concept graph at {cid}")
        if cid in visited:
            return
        visiting.add(cid)
        node = CONCEPT_BY_ID.get(cid)
        if node is None:
            raise ValueError(f"Unknown concept ID: {cid}")
        for pre in node.prerequisites:
            dfs(pre)
        visiting.remove(cid)
        visited.add(cid)

    for c in CONCEPTS:
        dfs(c.id)
    return True


def prerequisite_chain(concept_id: str) -> list[ConceptNode]:
    """Return ordered ancestors (lowest foundation first) ending with concept_id."""
    ordered: list[ConceptNode] = []
    seen: set[str] = set()

    def walk(cid: str) -> None:
        if cid in seen or cid not in CONCEPT_BY_ID:
            return
        node = CONCEPT_BY_ID[cid]
        for pre in node.prerequisites:
            walk(pre)
        seen.add(cid)
        ordered.append(node)

    walk(concept_id)
    return ordered


def route_to_lowest_failing_prerequisite(
    target_concept_id: str,
    failing_concept_ids: set[str],
) -> ConceptNode:
    """Walk upstream prerequisites; return the lowest-grade/earliest failing foundation node."""
    chain = prerequisite_chain(target_concept_id)
    for node in chain:
        if node.id in failing_concept_ids:
            return node
    return CONCEPT_BY_ID.get(target_concept_id, CONCEPTS[0])


def concept_for_bug(bug_id: str) -> ConceptNode | None:
    for c in CONCEPTS:
        if bug_id in c.bug_ids:
            return c
    return None
