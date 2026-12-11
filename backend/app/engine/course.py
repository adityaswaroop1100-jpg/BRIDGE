"""BRIDGE Algebra Pathway: Complete 9-Unit, 49-Skill + 4-Mastery-Set Course Engine.

Covers:
- 8 Course-Level Outcomes (CLO1-CLO8)
- Unit 0 (Foundations F1-F5, hidden until needed by placement or prerequisite check)
- Units 1-7 (E1-E8, I1-I6, FA1-FA6, L1-L5, P1-P5, Q1-Q8, S1-S6) = 49 core skills
- Unit 8 (Mixed Mastery M1-M4) = 4 interleaved/board-style mastery sets
- Bilingual Term Bridge (English <-> Hindi [NEEDS REVIEW])
- Provisional NCERT Ganita Manjari / CBSE & ICSE syllabus mapping (verify: true)
- SymPy-verified answer checking + 31-bug diagnosis integration
"""

from __future__ import annotations

from dataclasses import dataclass
import re
from typing import Any

from app.engine.parser import parse_step, steps_equivalent


@dataclass(frozen=True)
class CourseOutcome:
    id: str
    title_en: str
    title_hi: str  # NEEDS REVIEW
    description_en: str
    description_hi: str  # NEEDS REVIEW
    units: tuple[int, ...]


@dataclass(frozen=True)
class CourseUnit:
    id: int
    code: str
    title_en: str
    title_hi: str  # NEEDS REVIEW
    summary_en: str
    summary_hi: str  # NEEDS REVIEW
    hidden_until_needed: bool = False


@dataclass(frozen=True)
class CourseProblem:
    id: str
    prompt_en: str
    prompt_hi: str  # NEEDS REVIEW
    expr: str
    expected_answer: str
    hints: tuple[str, str, str]
    spoken_en: str
    spoken_hi: str  # NEEDS REVIEW


@dataclass(frozen=True)
class CourseSkill:
    code: str
    unit_id: int
    title_en: str
    title_hi: str  # NEEDS REVIEW
    can_do_en: str
    can_do_hi: str  # NEEDS REVIEW
    prerequisites: tuple[str, ...]
    bug_codes: tuple[str, ...]
    lesson_en: str
    lesson_hi: str  # NEEDS REVIEW
    term_bridge_keys: tuple[str, ...]
    worked_example: dict[str, Any]
    faded_example: dict[str, Any]
    problems: tuple[CourseProblem, CourseProblem, CourseProblem]
    verify_syllabus: bool = False
    is_mastery_set: bool = False


COURSE_OUTCOMES: tuple[CourseOutcome, ...] = (
    CourseOutcome(
        id="CLO1",
        title_en="Arithmetic & Sign Fluency",
        title_hi="अंकगणित और चिह्न दक्षता (NEEDS REVIEW)",
        description_en="Compute accurately with signed integers, fractions, BODMAS, exponents, and substitution.",
        description_hi="पूर्णांक, भिन्न, BODMAS, घातांक और मान प्रतिस्थापन के साथ सटीक गणना करें। (NEEDS REVIEW)",
        units=(0,),
    ),
    CourseOutcome(
        id="CLO2",
        title_en="Symbolic Manipulation",
        title_hi="बीजीय व्यंजक संचालन (NEEDS REVIEW)",
        description_en="Combine like terms, expand brackets, classify polynomials, and apply exponent laws.",
        description_hi="समान पदों को जोड़ें, कोष्ठक खोलें, बहुपद की घात पहचानें और घातांक नियम लागू करें। (NEEDS REVIEW)",
        units=(1,),
    ),
    CourseOutcome(
        id="CLO3",
        title_en="Identity Recognition & Mental Computation",
        title_hi="सर्वसमिका पहचान और त्वरित गणना (NEEDS REVIEW)",
        description_en="Apply standard algebraic identities forwards and backwards without dropping middle terms.",
        description_hi="बिना मध्य पद छोड़े मानक बीजीय सर्वसमिकाएँ लागू करें। (NEEDS REVIEW)",
        units=(2,),
    ),
    CourseOutcome(
        id="CLO4",
        title_en="Structural Factorisation",
        title_hi="संरचनात्मक गुणनखंडन (NEEDS REVIEW)",
        description_en="Factorise expressions by common factors, grouping, identities, and splitting the middle term.",
        description_hi="उभयनिष्ठ गुणनखंड, समूहीकरण, सर्वसमिका और मध्य पद विभाजन से गुणनखंड करें। (NEEDS REVIEW)",
        units=(3,),
    ),
    CourseOutcome(
        id="CLO5",
        title_en="Linear Modelling & Coordinate Graphs",
        title_hi="रैखिक समीकरण और निर्देशांक ग्राफ (NEEDS REVIEW)",
        description_en="Solve 1-variable linear equations, translate word problems, and plot 2-variable lines.",
        description_hi="एक चर वाले रैखिक समीकरण हल करें, शब्द समस्याएँ बनाएँ और दो चर के ग्राफ खींचें। (NEEDS REVIEW)",
        units=(4,),
    ),
    CourseOutcome(
        id="CLO6",
        title_en="Simultaneous Systems",
        title_hi="युगपत रैखिक समीकरण निकाय (NEEDS REVIEW)",
        description_en="Solve pairs of linear equations by graphing, substitution, and elimination, and classify solution counts.",
        description_hi="ग्राफ, प्रतिस्थापन और विलोपन विधि से समीकरण युग्म हल करें और हलों की संख्या पहचानें। (NEEDS REVIEW)",
        units=(5,),
    ),
    CourseOutcome(
        id="CLO7",
        title_en="Quadratic Reasoning",
        title_hi="द्विघात समीकरण और परवलय तर्क (NEEDS REVIEW)",
        description_en="Solve quadratics by factorising, completing the square, and formula; interpret discriminant and roots.",
        description_hi="गुणनखंड, पूर्ण वर्ग और सूत्र से द्विघात हल करें तथा विविक्तकर और मूलों की व्याख्या करें। (NEEDS REVIEW)",
        units=(6,),
    ),
    CourseOutcome(
        id="CLO8",
        title_en="Patterns, Progressions & Mixed Mastery",
        title_hi="श्रेणियाँ और मिश्रित बोर्ड दक्षता (NEEDS REVIEW)",
        description_en="Model arithmetic progressions (nth term, sum) and solve interleaved multi-step problems.",
        description_hi="समांतर श्रेणी (nवाँ पद, योग) मॉडल करें और मिश्रित बहु-चरणीय प्रश्न हल करें। (NEEDS REVIEW)",
        units=(7, 8),
    ),
)


TERM_BRIDGE: dict[str, dict[str, str]] = {
    "variable": {
        "en": "Variable",
        "hi": "चर (NEEDS REVIEW)",
        "symbol": "x, y",
        "note_en": "A letter standing for an unknown or changing number.",
        "note_hi": "अज्ञात या बदलती संख्या के लिए प्रयुक्त अक्षर। (NEEDS REVIEW)",
    },
    "coefficient": {
        "en": "Coefficient",
        "hi": "गुणांक (NEEDS REVIEW)",
        "symbol": "3 in 3x",
        "note_en": "The number multiplying a variable (including its sign).",
        "note_hi": "चर से गुणा होने वाली संख्या (चिह्न सहित)। (NEEDS REVIEW)",
    },
    "like_terms": {
        "en": "Like Terms",
        "hi": "समान पद (NEEDS REVIEW)",
        "symbol": "2x, -5x",
        "note_en": "Terms with the exact same variable letters and powers.",
        "note_hi": "वे पद जिनके चर और घात बिल्कुल समान हों। (NEEDS REVIEW)",
    },
    "polynomial": {
        "en": "Polynomial",
        "hi": "बहुपद (NEEDS REVIEW)",
        "symbol": "x^2 + 3x + 2",
        "note_en": "An expression with whole-number variable powers.",
        "note_hi": "पूर्ण संख्या घात वाले चरों का बीजीय व्यंजक। (NEEDS REVIEW)",
    },
    "identity": {
        "en": "Algebraic Identity",
        "hi": "बीजीय सर्वसमिका (NEEDS REVIEW)",
        "symbol": "(a+b)^2 = a^2+2ab+b^2",
        "note_en": "An equality true for every value of the variables.",
        "note_hi": "चर के सभी मानों के लिए सत्य समीकरण। (NEEDS REVIEW)",
    },
    "factorisation": {
        "en": "Factorisation",
        "hi": "गुणनखंडन (NEEDS REVIEW)",
        "symbol": "x^2-9 = (x-3)(x+3)",
        "note_en": "Writing a sum or difference as a product of factors.",
        "note_hi": "व्यंजक को गुणनफल के रूप में लिखना। (NEEDS REVIEW)",
    },
    "linear_eq": {
        "en": "Linear Equation",
        "hi": "रैखिक समीकरण (NEEDS REVIEW)",
        "symbol": "2x + 5 = 11",
        "note_en": "An equation where the highest variable power is 1.",
        "note_hi": "समीकरण जिसमें चर की अधिकतम घात 1 हो। (NEEDS REVIEW)",
    },
    "elimination": {
        "en": "Elimination",
        "hi": "विलोपन विधि (NEEDS REVIEW)",
        "symbol": "Eq1 + Eq2",
        "note_en": "Adding or subtracting scaled equations to cancel one variable.",
        "note_hi": "एक चर हटाने के लिए समीकरणों को जोड़ना या घटाना। (NEEDS REVIEW)",
    },
    "discriminant": {
        "en": "Discriminant",
        "hi": "विविक्तकर (NEEDS REVIEW)",
        "symbol": "D = b^2 - 4ac",
        "note_en": "Tells whether a quadratic has 2, 1, or 0 real roots.",
        "note_hi": "बताता है कि द्विघात के 2, 1 या 0 वास्तविक मूल हैं। (NEEDS REVIEW)",
    },
    "ap": {
        "en": "Arithmetic Progression (AP)",
        "hi": "समांतर श्रेणी (NEEDS REVIEW)",
        "symbol": "a, a+d, a+2d, ...",
        "note_en": "A sequence with a constant difference d between consecutive terms.",
        "note_hi": "ऐसी श्रेणी जिसमें लगातार पदों का अंतर d समान रहे। (NEEDS REVIEW)",
    },
}


SYLLABUS_MAPPING: tuple[dict[str, Any], ...] = (
    {"unit_id": 0, "board": "Foundation", "classes": "6-8", "topic": "Integers, Fractions, BODMAS, Exponents", "verify": False},
    {"unit_id": 1, "board": "CBSE / ICSE", "classes": "8-9", "topic": "Algebraic Expressions, Polynomials & Laws of Exponents (Ganita Manjari starter)", "verify": True},
    {"unit_id": 2, "board": "CBSE / ICSE", "classes": "8-9", "topic": "Algebraic Identities & Expansions", "verify": True},
    {"unit_id": 3, "board": "CBSE / ICSE", "classes": "8-9", "topic": "Factorisation, Splitting Middle Term & Factor/Remainder", "verify": True},
    {"unit_id": 4, "board": "CBSE / ICSE", "classes": "8-9", "topic": "Linear Equations in 1 & 2 Variables, Coordinate Plane", "verify": True},
    {"unit_id": 5, "board": "CBSE / ICSE", "classes": "9-10", "topic": "Pair of Linear Equations in Two Variables", "verify": True},
    {"unit_id": 6, "board": "CBSE / ICSE", "classes": "10", "topic": "Quadratic Equations, Discriminant & Parabolas", "verify": True},
    {"unit_id": 7, "board": "CBSE / ICSE", "classes": "10", "topic": "Arithmetic Progressions (and optional GP/recursive)", "verify": True},
    {"unit_id": 8, "board": "CBSE / ICSE", "classes": "8-10", "topic": "Mixed Mastery, Case-Based & Error Analysis", "verify": True},
)


COURSE_UNITS: tuple[CourseUnit, ...] = (
    CourseUnit(
        id=0,
        code="U0",
        title_en="Unit 0: Foundations (Auto-Unlocked When Needed)",
        title_hi="इकाई 0: आधारभूत गणित (आवश्यकता पर स्वतः खुलती है) (NEEDS REVIEW)",
        summary_en="Signed integers, fractions, BODMAS, numeric exponents, and substitution.",
        summary_hi="पूर्णांक, भिन्न, BODMAS, घातांक और मान प्रतिस्थापन। (NEEDS REVIEW)",
        hidden_until_needed=True,
    ),
    CourseUnit(
        id=1,
        code="U1",
        title_en="Unit 1: Algebraic Expressions & Laws",
        title_hi="इकाई 1: बीजीय व्यंजक और नियम (NEEDS REVIEW)",
        summary_en="Terms, coefficients, like terms, brackets, binomial multiplication, polynomials, and exponent laws.",
        summary_hi="पद, गुणांक, समान पद, कोष्ठक, बहुपद और घातांक नियम। (NEEDS REVIEW)",
    ),
    CourseUnit(
        id=2,
        code="U2",
        title_en="Unit 2: Algebraic Identities",
        title_hi="इकाई 2: बीजीय सर्वसमिकाएँ (NEEDS REVIEW)",
        summary_en="Square of sum/difference, difference of squares, (x+a)(x+b), and mental arithmetic.",
        summary_hi="(a+b)^2, (a-b)^2, (a+b)(a-b), (x+a)(x+b) और त्वरित गणना। (NEEDS REVIEW)",
    ),
    CourseUnit(
        id=3,
        code="U3",
        title_en="Unit 3: Factorisation",
        title_hi="इकाई 3: गुणनखंडन (NEEDS REVIEW)",
        summary_en="Common factors, grouping, reverse identities, and splitting the middle term.",
        summary_hi="उभयनिष्ठ, समूहीकरण, सर्वसमिका और मध्य पद विभाजन। (NEEDS REVIEW)",
    ),
    CourseUnit(
        id=4,
        code="U4",
        title_en="Unit 4: Linear Equations & Graphs",
        title_hi="इकाई 4: रैखिक समीकरण और ग्राफ (NEEDS REVIEW)",
        summary_en="1-variable equations, fractional equations, word models, and 2-variable coordinate graphs.",
        summary_hi="एक चर समीकरण, भिन्न समीकरण, शब्द प्रश्न और निर्देशांक ग्राफ। (NEEDS REVIEW)",
    ),
    CourseUnit(
        id=5,
        code="U5",
        title_en="Unit 5: Pairs of Linear Equations",
        title_hi="इकाई 5: दो चरों वाले रैखिक समीकरण युग्म (NEEDS REVIEW)",
        summary_en="Graphing, substitution, elimination, solution-count classification, and 2-unknown models.",
        summary_hi="ग्राफ, प्रतिस्थापन, विलोपन, हलों की संख्या और शब्द समस्याएँ। (NEEDS REVIEW)",
    ),
    CourseUnit(
        id=6,
        code="U6",
        title_en="Unit 6: Quadratic Equations & Parabolas",
        title_hi="इकाई 6: द्विघात समीकरण और परवलय (NEEDS REVIEW)",
        summary_en="Standard form, factorising, completing the square, quadratic formula, discriminant, and graphs.",
        summary_hi="मानक रूप, गुणनखंड, पूर्ण वर्ग, सूत्र, विविक्तकर और परवलय। (NEEDS REVIEW)",
    ),
    CourseUnit(
        id=7,
        code="U7",
        title_en="Unit 7: Sequences & Progressions",
        title_hi="इकाई 7: अनुक्रम और समांतर श्रेणी (NEEDS REVIEW)",
        summary_en="Pattern rules, AP common difference, nth term, sum of n terms, and real-life AP models.",
        summary_hi="पैटर्न नियम, समांतर श्रेणी, nवाँ पद और n पदों का योग। (NEEDS REVIEW)",
    ),
    CourseUnit(
        id=8,
        code="U8",
        title_en="Unit 8: Mixed Mastery & Board Readiness",
        title_hi="इकाई 8: मिश्रित दक्षता और परीक्षा तैयारी (NEEDS REVIEW)",
        summary_en="Interleaved practice, case-based problems, board-style tests, and error-analysis challenges.",
        summary_hi="मिश्रित अभ्यास, केस-आधारित प्रश्न, परीक्षा सेट और त्रुटि विश्लेषण। (NEEDS REVIEW)",
    ),
)


def _mk(
    code: str,
    unit_id: int,
    title_en: str,
    title_hi: str,
    can_do_en: str,
    can_do_hi: str,
    prereqs: tuple[str, ...],
    bugs: tuple[str, ...],
    lesson_en: str,
    lesson_hi: str,
    terms: tuple[str, ...],
    worked: dict[str, Any],
    faded: dict[str, Any],
    p1: tuple[str, str, str, str, tuple[str, str, str]],
    p2: tuple[str, str, str, str, tuple[str, str, str]],
    p3: tuple[str, str, str, str, tuple[str, str, str]],
    *,
    verify_syllabus: bool = False,
    is_mastery_set: bool = False,
) -> CourseSkill:
    def _prob(idx: int, tup: tuple[str, str, str, str, tuple[str, str, str]]) -> CourseProblem:
        pe, ph, expr, ans, hints = tup
        return CourseProblem(
            id=f"{code}-P{idx}",
            prompt_en=pe,
            prompt_hi=f"{ph} (NEEDS REVIEW)",
            expr=expr,
            expected_answer=ans,
            hints=hints,
            spoken_en=f"{pe} Expression: {expr}",
            spoken_hi=f"{ph} व्यंजक: {expr} (NEEDS REVIEW)",
        )

    return CourseSkill(
        code=code,
        unit_id=unit_id,
        title_en=title_en,
        title_hi=f"{title_hi} (NEEDS REVIEW)",
        can_do_en=can_do_en,
        can_do_hi=f"{can_do_hi} (NEEDS REVIEW)",
        prerequisites=prereqs,
        bug_codes=bugs,
        lesson_en=lesson_en,
        lesson_hi=f"{lesson_hi} (NEEDS REVIEW)",
        term_bridge_keys=terms,
        worked_example=worked,
        faded_example=faded,
        problems=(_prob(1, p1), _prob(2, p2), _prob(3, p3)),
        verify_syllabus=verify_syllabus,
        is_mastery_set=is_mastery_set,
    )


def _w(prompt: str, steps: list[str], note_en: str, note_hi: str) -> dict[str, Any]:
    return {"prompt": prompt, "steps": steps, "note_en": note_en, "note_hi": f"{note_hi} (NEEDS REVIEW)"}


def _f(prompt: str, given: list[str], blank_en: str, blank_hi: str, ans: str) -> dict[str, Any]:
    return {
        "prompt": prompt,
        "given_steps": given,
        "blank_prompt_en": blank_en,
        "blank_prompt_hi": f"{blank_hi} (NEEDS REVIEW)",
        "answer": ans,
    }


COURSE_SKILLS: tuple[CourseSkill, ...] = (
    # ---------------- UNIT 0: FOUNDATIONS (F1-F5) ----------------
    _mk(
        "F1", 0, "Signed Integers & Operations", "पूर्णांक और चिह्न नियम",
        "Add, subtract, multiply, and divide negative and positive integers reliably.",
        "ऋणात्मक और धनात्मक पूर्णांकों को सही चिह्नों के साथ हल करें।",
        (), ("B2", "B7", "B9", "N2"),
        "When multiplying or dividing two negatives, the result is positive. When adding, move on the number line: subtracting a negative (- (-a)) means adding +a.",
        "दो ऋणात्मक संख्याओं का गुणा या भाग धनात्मक होता है। घटाव में -(-a) का अर्थ +a होता है।",
        ("variable", "coefficient"),
        _w("Evaluate (-4) * (-3) - (-5)", ["(-4)*(-3) = 12", "12 - (-5) = 12 + 5 = 17"], "Double negative turns into plus.", "दो ऋण चिह्न मिलकर धन बनते हैं।"),
        _f("Evaluate (-6) * 2 - (-4)", ["(-6) * 2 = -12", "-12 - (-4) = -12 + 4"], "Finish the addition:", "जोड़ पूरा करें:", "-8"),
        ("Evaluate: -7 + 12", "मान निकालें: -7 + 12", "-7 + 12", "5", ("Start at -7 and move 12 steps right.", "12 - 7 = 5 with positive sign.", "-7 + 12 = 5")),
        ("Evaluate: (-5) * (-6)", "मान निकालें: (-5) * (-6)", "(-5)*(-6)", "30", ("Negative times negative is positive.", "Multiply 5 and 6.", "(-5)*(-6) = 30")),
        ("Evaluate: -8 - (-3)", "मान निकालें: -8 - (-3)", "-8 - (-3)", "-5", ("Rewrite -(-3) as +3.", "Compute -8 + 3.", "-8 + 3 = -5")),
    ),
    _mk(
        "F2", 0, "Fractions & Common Denominators", "भिन्न और समान हर",
        "Add, subtract, multiply, and simplify fractions using LCM denominators.",
        "ल.स.प. (LCM) से भिन्नों को जोड़ें, घटाएँ और सरल करें।",
        ("F1",), ("B11", "B14"),
        "Never add denominators across! Find a common denominator (LCM) first before adding or subtracting numerators. When cancelling in a fraction, divide the ENTIRE numerator, not just one term.",
        "हरों को सीधे न जोड़ें! पहले समान हर (LCM) बनाएँ। अंश काटते समय पूरे अंश को विभाजित करें।",
        ("coefficient",),
        _w("Add 1/2 + 1/3", ["LCM of 2 and 3 is 6", "3/6 + 2/6 = 5/6"], "Convert both fractions to denominator 6 first.", "पहले दोनों भिन्नों का हर 6 बनाएँ।"),
        _f("Add 2/3 + 1/4", ["Common denominator is 12", "8/12 + 3/12"], "Write the final fraction:", "अंतिम भिन्न लिखें:", "11/12"),
        ("Compute: 1/2 + 1/4", "हल करें: 1/2 + 1/4", "1/2 + 1/4", "3/4", ("Write 1/2 as 2/4.", "Add 2/4 + 1/4.", "3/4")),
        ("Compute: 3/4 - 1/6", "हल करें: 3/4 - 1/6", "3/4 - 1/6", "7/12", ("LCM of 4 and 6 is 12.", "9/12 - 2/12", "7/12")),
        ("Multiply: (2/3) * (9/4)", "गुणा करें: (2/3) * (9/4)", "(2/3)*(9/4)", "3/2", ("Multiply tops and bottoms: 18/12.", "Divide by 6.", "3/2")),
    ),
    _mk(
        "F3", 0, "Order of Operations (BODMAS)", "संक्रियाओं का क्रम (BODMAS)",
        "Apply Brackets, Orders, Division/Multiplication, Addition/Subtraction in order.",
        "कोष्ठक, घात, भाग/गुणा और जोड़/घटाव को सही क्रम में लागू करें।",
        ("F1",), ("B4", "B6", "N2"),
        "Brackets first, then Powers/Orders, then Division & Multiplication (left to right), then Addition & Subtraction (left to right). Multiplication binds tighter than addition!",
        "पहले कोष्ठक, फिर घात, फिर भाग/गुणा (बाएँ से दाएँ), अंत में जोड़/घटाव।",
        ("variable",),
        _w("Evaluate 2 + 3 * 4^2", ["Power first: 4^2 = 16", "Multiply: 3 * 16 = 48", "Add: 2 + 48 = 50"], "Do not compute 2 + 3 first.", "पहले 2 + 3 न जोड़ें।"),
        _f("Evaluate 10 - 2 * (3 + 1)", ["Brackets: 3 + 1 = 4", "Multiply: 2 * 4 = 8"], "Compute 10 - 8:", "10 - 8 निकालें:", "2"),
        ("Evaluate: 3 + 4 * 5", "मान निकालें: 3 + 4 * 5", "3 + 4 * 5", "23", ("Multiply 4 * 5 before adding 3.", "3 + 20", "23")),
        ("Evaluate: (2 + 3)^2 - 5", "मान निकालें: (2 + 3)^2 - 5", "(2 + 3)^2 - 5", "20", ("Inside bracket: 5.", "5^2 = 25, then - 5.", "20")),
        ("Evaluate: 18 / 3 * 2", "मान निकालें: 18 / 3 * 2", "18 / 3 * 2", "12", ("Division and multiplication go left to right.", "6 * 2", "12")),
    ),
    _mk(
        "F4", 0, "Numeric Exponents", "संख्यात्मक घातांक",
        "Evaluate positive, zero, and negative integer powers of numbers.",
        "संख्याओं के धनात्मक, शून्य और ऋणात्मक घातांक हल करें।",
        ("F1",), ("B4", "N4"),
        "a^n means multiplying a by itself n times (not a*n!). Any non-zero number to the power 0 is 1, and a^(-n) = 1 / a^n.",
        "a^n का अर्थ a को n बार गुणा करना है (a*n नहीं)। a^0 = 1 तथा a^(-n) = 1/a^n।",
        ("polynomial",),
        _w("Evaluate 2^3 + 5^0", ["2^3 = 2*2*2 = 8", "5^0 = 1", "8 + 1 = 9"], "Remember 2^3 is 8, not 6.", "2^3 = 8 होता है, 6 नहीं।"),
        _f("Evaluate 3^2 * 2^2", ["3^2 = 9", "2^2 = 4"], "Multiply 9 * 4:", "9 * 4 निकालें:", "36"),
        ("Evaluate: 2^4", "मान निकालें: 2^4", "2^4", "16", ("Multiply 2 four times: 2*2*2*2.", "4 * 4", "16")),
        ("Evaluate: 7^0 + 3^2", "मान निकालें: 7^0 + 3^2", "7^0 + 3^2", "10", ("7^0 = 1.", "1 + 9", "10")),
        ("Evaluate: (-2)^3", "मान निकालें: (-2)^3", "(-2)^3", "-8", ("(-2)*(-2)*(-2).", "4 * (-2)", "-8")),
    ),
    _mk(
        "F5", 0, "Substitution into Formulas", "सूत्रों में मान प्रतिस्थापन",
        "Substitute negative and fractional values safely using brackets.",
        "कोष्ठकों का उपयोग करके ऋणात्मक व भिन्न मान सुरक्षित रूप से रखें।",
        ("F1", "F3"), ("B2", "B4", "N1"),
        "Always wrap the substituted number in parentheses! For x = -3 in x^2, write (-3)^2 = 9, not -3^2 = -9.",
        "मान रखते समय संख्या को हमेशा कोष्ठक में लिखें! x = -3 पर x^2 = (-3)^2 = 9 होता है।",
        ("variable", "coefficient"),
        _w("Evaluate x^2 - 2x for x = -3", ["(-3)^2 - 2(-3)", "9 + 6 = 15"], "Parentheses protect the negative sign.", "कोष्ठक ऋण चिह्न की सुरक्षा करते हैं।"),
        _f("Evaluate 3a + b^2 for a = 2, b = -4", ["3(2) + (-4)^2", "6 + 16"], "Final sum:", "अंतिम योग:", "22"),
        ("Evaluate 2x + 5 when x = -3", "x = -3 पर 2x + 5 का मान", "2(-3) + 5", "-1", ("Compute 2*(-3) = -6.", "-6 + 5", "-1")),
        ("Evaluate x^2 + 1 when x = -4", "x = -4 पर x^2 + 1 का मान", "(-4)^2 + 1", "17", ("(-4)^2 = 16.", "16 + 1", "17")),
        ("Evaluate 3x - 2y when x = 4, y = -1", "x=4, y=-1 पर 3x - 2y", "3(4) - 2(-1)", "14", ("12 - (-2) = 12 + 2.", "Add.", "14")),
    ),

    # ---------------- UNIT 1: ALGEBRAIC EXPRESSIONS & LAWS (E1-E8) ----------------
    _mk(
        "E1", 1, "Terms, Coefficients & Variables", "पद, गुणांक और चर",
        "Identify variables, constants, and signed coefficients in algebraic terms.",
        "बीजीय पदों में चर, अचर और चिह्न सहित गुणांक पहचानें।",
        ("F1",), ("B1", "N1"),
        "A term is a product of a number (coefficient) and variables. Always include the minus sign in the coefficient: in 5x - 7y + 2, the coefficient of y is -7.",
        "पद संख्या (गुणांक) और चरों का गुणनफल है। गुणांक में चिह्न शामिल होता है।",
        ("variable", "coefficient"),
        _w("Find coefficient of x in 4 - 9x + x^2", ["Terms: 4, -9x, x^2", "Coefficient of x is -9"], "Keep the negative sign attached to 9.", "9 के साथ ऋण चिह्न रखें।"),
        _f("Find coefficient of y in 3x - 5y + 8", ["Identify the y term: -5y"], "Coefficient of y:", "y का गुणांक:", "-5"),
        ("What is the coefficient of x in 7x - 3?", "7x - 3 में x का गुणांक क्या है?", "coeff(x, 7x - 3)", "7", ("Look at the number multiplying x.", "It is +7.", "7")),
        ("What is the coefficient of y in 2x - 6y + 1?", "2x - 6y + 1 में y का गुणांक क्या है?", "coeff(y, 2x - 6y + 1)", "-6", ("Include the sign before 6y.", "The term is -6y.", "-6")),
        ("What is the constant term in 4x^2 - 3x - 9?", "4x^2 - 3x - 9 में अचर पद क्या है?", "const(4x^2 - 3x - 9)", "-9", ("The term with no variable.", "Keep the minus sign.", "-9")),
    ),
    _mk(
        "E2", 1, "Combining Like Terms", "समान पदों को जोड़ना",
        "Add and subtract like terms without merging unlike variables or powers.",
        "असमान चरों या घातों को मिलाए बिना केवल समान पदों को जोड़ें/घटाएँ।",
        ("F1", "E1"), ("B1", "B10"),
        "You can only add or subtract terms with the exact same variable and exponent. 3x + 2x = 5x, while 3x + 2y stays 3x + 2y, and x^2 + x stays x^2 + x.",
        "केवल समान चर और समान घात वाले पद ही जुड़ते या घटते हैं।",
        ("like_terms",),
        _w("Simplify 5x + 3y - 2x + y", ["Group x: 5x - 2x = 3x", "Group y: 3y + y = 4y", "Result: 3x + 4y"], "Do not combine 3x and 4y.", "3x और 4y को आपस में न जोड़ें।"),
        _f("Simplify 4x^2 + 3x - x^2 + 2x", ["x^2 terms: 4x^2 - x^2 = 3x^2", "x terms: 3x + 2x = 5x"], "Combined expression:", "संयुक्त व्यंजक:", "3x^2 + 5x"),
        ("Simplify: 4x + 7x - 2x", "सरल करें: 4x + 7x - 2x", "4x + 7x - 2x", "9x", ("Add coefficients: 4 + 7 - 2.", "Attach x.", "9x")),
        ("Simplify: 5x + 3y - 2x + 4y", "सरल करें: 5x + 3y - 2x + 4y", "5x + 3y - 2x + 4y", "3x + 7y", ("Combine x terms and y terms separately.", "3x and 7y.", "3x + 7y")),
        ("Simplify: 6a^2 + 2a - 4a^2 + a", "सरल करें: 6a^2 + 2a - 4a^2 + a", "6a^2 + 2a - 4a^2 + a", "2a^2 + 3a", ("a^2 and a are unlike terms.", "2a^2 and 3a.", "2a^2 + 3a")),
    ),
    _mk(
        "E3", 1, "Expanding Brackets (Including Negative Outside)", "कोष्ठक खोलना (ऋण चिह्न सहित)",
        "Distribute positive and negative multipliers across every term inside brackets.",
        "कोष्ठक के बाहर की संख्या और चिह्न को अंदर के प्रत्येक पद से गुणा करें।",
        ("F1", "E2"), ("B2", "B7", "B9"),
        "Multiply the outside factor by EVERY term inside. When there is a minus sign outside, like -(x - 5), flip the sign of every term inside: -x + 5.",
        "कोष्ठक के बाहर के गुणक से अंदर के हर पद में गुणा करें। बाहर ऋण होने पर अंदर के सभी चिह्न बदल जाते हैं।",
        ("coefficient", "like_terms"),
        _w("Expand 5 - 2(x - 3)", ["Multiply -2 by x and -3: -2x + 6", "5 - 2x + 6 = 11 - 2x"], "-2 * (-3) = +6.", "-2 * (-3) = +6 होता है।"),
        _f("Expand 3(x + 2) - (x - 4)", ["3x + 6 - x + 4"], "Combine like terms:", "समान पद जोड़ें:", "2x + 10"),
        ("Expand: 3(x + 4)", "विस्तार करें: 3(x + 4)", "3*(x + 4)", "3x + 12", ("Multiply 3 by x and 3 by 4.", "3*x + 3*4", "3x + 12")),
        ("Expand: -2(x - 5)", "विस्तार करें: -2(x - 5)", "-2*(x - 5)", "-2x + 10", ("-2 times -5 is +10.", "-2x + 10", "-2x + 10")),
        ("Simplify: 4(x + 1) - 2(x - 3)", "सरल करें: 4(x + 1) - 2(x - 3)", "4*(x + 1) - 2*(x - 3)", "2x + 10", ("4x + 4 - 2x + 6.", "Combine x and constants.", "2x + 10")),
    ),
    _mk(
        "E4", 1, "Multiplying Two Binomials", "दो द्विपदों का गुणा",
        "Multiply every term in the first binomial by every term in the second (FOIL).",
        "पहले द्विपद के प्रत्येक पद को दूसरे द्विपद के प्रत्येक पद से गुणा करें।",
        ("E3",), ("B3", "B10"),
        "Use FOIL or area box: (x + a)(x + b) = x^2 + bx + ax + ab. Never multiply only first*first and last*last!",
        "(x + a)(x + b) में चारों गुणनफल लें, केवल पहला और अंतिम पद गुणा न करें।",
        ("like_terms",),
        _w("Expand (x + 2)(x + 5)", ["x^2 + 5x + 2x + 10", "x^2 + 7x + 10"], "Four products, then combine middle x terms.", "चार गुणनफल फिर मध्य पद जोड़ें।"),
        _f("Expand (x - 3)(x + 4)", ["x^2 + 4x - 3x - 12"], "Combine middle terms:", "मध्य पद जोड़ें:", "x^2 + x - 12"),
        ("Expand: (x + 3)(x + 4)", "विस्तार करें: (x + 3)(x + 4)", "(x + 3)*(x + 4)", "x^2 + 7x + 12", ("x*x + 4x + 3x + 12.", "Combine 4x + 3x.", "x^2 + 7x + 12")),
        ("Expand: (x - 2)(x + 5)", "विस्तार करें: (x - 2)(x + 5)", "(x - 2)*(x + 5)", "x^2 + 3x - 10", ("x^2 + 5x - 2x - 10.", "Combine 5x - 2x.", "x^2 + 3x - 10")),
        ("Expand: (2x + 1)(x - 3)", "विस्तार करें: (2x + 1)(x - 3)", "(2x + 1)*(x - 3)", "2x^2 - 5x - 3", ("2x^2 - 6x + x - 3.", "Combine -6x + x.", "2x^2 - 5x - 3")),
    ),
    _mk(
        "E5", 1, "Degree & Classification of Polynomials", "बहुपद की घात और वर्गीकरण",
        "Find the degree of single- and multi-variable polynomials and spot non-polynomials.",
        "एक व बहुचर बहुपदों की घात बताएँ और अ-बहुपद पहचानें।",
        ("E1",), ("B1", "N4"),
        "The degree of a term is the sum of exponents of its variables. The polynomial's degree is the highest term degree. Negative or fractional powers like 1/x or sqrt(x) are NOT polynomials.",
        "पद की घात उसके चरों के घातांकों का योग है। बहुपद में सभी चर घातांक पूर्ण संख्या होने चाहिए।",
        ("polynomial",),
        _w("Degree of 4x^3 - 2x^2y^2 + 7", ["Term degrees: 3, 2+2=4, 0", "Highest degree = 4"], "Add exponents in multi-variable terms.", "बहुचर पद में घातांक जोड़ें।"),
        _f("Degree of 5x^2 + 3x^5 - 9", ["Degrees: 2, 5, 0"], "Highest degree:", "अधिकतम घात:", "5"),
        ("What is the degree of 3x^4 - 5x^2 + 1?", "3x^4 - 5x^2 + 1 की घात क्या है?", "deg(3x^4 - 5x^2 + 1)", "4", ("Find the highest power of x.", "It is 4.", "4")),
        ("What is the degree of 2x^2*y^3 + 7x?", "2x^2*y^3 + 7x की घात क्या है?", "deg(2x^2*y^3 + 7x)", "5", ("Add powers in x^2*y^3: 2 + 3.", "Compare 5 and 1.", "5")),
        ("What is the degree of the non-zero constant 7?", "अशून्य अचर 7 की घात क्या है?", "deg(7)", "0", ("7 = 7 * x^0.", "Power of x is 0.", "0")),
    ),
    _mk(
        "E6", 1, "Polynomial Evaluation & Zeros", "बहुपद का मान और शून्यक",
        "Evaluate p(a) and test whether a number is a zero of a polynomial.",
        "p(a) का मान निकालें और जाँचें कि कोई संख्या बहुपद का शून्यक है या नहीं।",
        ("F5", "E5"), ("B2", "N1"),
        "A number a is a zero of p(x) if p(a) = 0. Substitute a carefully in brackets and simplify.",
        "यदि p(a) = 0 हो, तो a बहुपद p(x) का शून्यक कहलाता है।",
        ("polynomial", "variable"),
        _w("Find p(2) for p(x) = x^2 - 3x + 2", ["p(2) = 2^2 - 3(2) + 2 = 4 - 6 + 2 = 0", "So 2 is a zero."], "Check if result equals 0.", "जाँचें कि मान 0 आता है या नहीं।"),
        _f("Find p(-1) for p(x) = x^2 + 2x + 1", ["(-1)^2 + 2(-1) + 1 = 1 - 2 + 1"], "Value of p(-1):", "p(-1) का मान:", "0"),
        ("If p(x) = 2x - 6, find p(3)", "यदि p(x) = 2x - 6, तो p(3) निकालें", "2*(3) - 6", "0", ("Substitute x = 3.", "6 - 6", "0")),
        ("If p(x) = x^2 - 5x + 6, find p(1)", "यदि p(x) = x^2 - 5x + 6, तो p(1) निकालें", "1^2 - 5*(1) + 6", "2", ("1 - 5 + 6.", "Simplify.", "2")),
        ("Find the zero of p(x) = 3x + 12", "p(x) = 3x + 12 का शून्यक निकालें", "3x + 12 = 0", "-4", ("Set 3x + 12 = 0.", "3x = -12", "-4")),
    ),
    _mk(
        "E7", 1, "Polynomial Addition & Subtraction", "बहुपदों का जोड़ और घटाव",
        "Subtract one polynomial from another by flipping all signs of the subtracted polynomial.",
        "घटाए जाने वाले बहुपद के सभी चिह्न बदलकर बहुपदों को जोड़ें या घटाएँ।",
        ("E2", "E3"), ("B2", "B7"),
        "When subtracting (A) - (B), wrap B in parentheses and distribute the minus sign to EVERY term of B before combining like terms.",
        "(A) - (B) करते समय B को कोष्ठक में रखकर ऋण चिह्न को B के हर पद में लागू करें।",
        ("polynomial", "like_terms"),
        _w("Subtract (x^2 - 3x + 1) from (3x^2 + 2x - 4)", ["(3x^2 + 2x - 4) - (x^2 - 3x + 1)", "3x^2 + 2x - 4 - x^2 + 3x - 1", "2x^2 + 5x - 5"], "Notice 'from' puts the second polynomial first!", "'में से' होने पर दूसरा बहुपद पहले आता है।"),
        _f("(4x^2 + 5x) - (2x^2 - 3x + 1)", ["4x^2 + 5x - 2x^2 + 3x - 1"], "Simplify:", "सरल करें:", "2x^2 + 8x - 1"),
        ("Add: (2x^2 + 3x) + (x^2 - x + 4)", "जोड़ें: (2x^2 + 3x) + (x^2 - x + 4)", "(2x^2 + 3x) + (x^2 - x + 4)", "3x^2 + 2x + 4", ("Combine x^2, x, and constant terms.", "3x^2 + 2x + 4", "3x^2 + 2x + 4")),
        ("Subtract: (5x^2 + 2x) - (2x^2 - 3x)", "घटाएँ: (5x^2 + 2x) - (2x^2 - 3x)", "(5x^2 + 2x) - (2x^2 - 3x)", "3x^2 + 5x", ("Flip signs: -2x^2 + 3x.", "5x^2 - 2x^2 + 2x + 3x", "3x^2 + 5x")),
        ("Subtract (x - 4) from (3x + 2)", "(3x + 2) में से (x - 4) घटाएँ", "(3x + 2) - (x - 4)", "2x + 6", ("Write (3x + 2) - (x - 4).", "3x + 2 - x + 4", "2x + 6")),
    ),
    _mk(
        "E8", 1, "Laws of Exponents", "घातांक के नियम",
        "Apply product, quotient, power-of-power, and zero/negative exponent laws.",
        "गुणन, भाग, घात की घात और शून्य/ऋण घातांक नियम लागू करें।",
        ("F4", "E1"), ("B4", "N4"),
        "Product rule: x^a * x^b = x^(a+b) (add powers, don't multiply!). Power of power: (x^a)^b = x^(a*b). Quotient: x^a / x^b = x^(a-b).",
        "गुणा में घातें जुड़ती हैं: x^a * x^b = x^(a+b)। घात की घात में गुणा होती है: (x^a)^b = x^(ab)।",
        ("variable",),
        _w("Simplify (x^3 * x^4) / x^2", ["Numerator: x^(3+4) = x^7", "Divide: x^(7-2) = x^5"], "Add powers in product, subtract in quotient.", "गुणा में जोड़ें, भाग में घटाएँ।"),
        _f("Simplify (x^2)^3 * x^4", ["(x^2)^3 = x^6", "x^6 * x^4"], "Final power of x:", "अंतिम घात:", "x^10"),
        ("Simplify: x^3 * x^5", "सरल करें: x^3 * x^5", "x^3 * x^5", "x^8", ("Add exponents: 3 + 5.", "Do not multiply 3 * 5.", "x^8")),
        ("Simplify: (x^3)^4", "सरल करें: (x^3)^4", "(x^3)^4", "x^12", ("Multiply exponents: 3 * 4.", "x^12", "x^12")),
        ("Simplify: x^7 / x^2", "सरल करें: x^7 / x^2", "x^7 / x^2", "x^5", ("Subtract exponents: 7 - 2.", "x^5", "x^5")),
    ),

    # ---------------- UNIT 2: ALGEBRAIC IDENTITIES (I1-I6) ----------------
    _mk(
        "I1", 2, "Square of a Sum: (a + b)^2", "योग का वर्ग: (a + b)^2",
        "Expand (a + b)^2 = a^2 + 2ab + b^2 without omitting the 2ab middle term.",
        "(a + b)^2 = a^2 + 2ab + b^2 का सही विस्तार करें और 2ab न छोड़ें।",
        ("E4",), ("B3", "N3"),
        "(a + b)^2 means (a + b)(a + b) = a^2 + 2ab + b^2. Always include the middle term 2ab!",
        "(a + b)^2 का अर्थ a^2 + 2ab + b^2 होता है, केवल a^2 + b^2 नहीं!",
        ("identity",),
        _w("Expand (x + 5)^2", ["a = x, b = 5", "x^2 + 2(x)(5) + 5^2 = x^2 + 10x + 25"], "Middle term is 2*x*5 = 10x.", "मध्य पद 2*x*5 = 10x है।"),
        _f("Expand (2x + 3)^2", ["(2x)^2 + 2(2x)(3) + 3^2", "4x^2 + 12x + ..."], "Complete the last term:", "अंतिम पद लिखें:", "4x^2 + 12x + 9"),
        ("Expand: (x + 4)^2", "विस्तार करें: (x + 4)^2", "(x + 4)^2", "x^2 + 8x + 16", ("Use a^2 + 2ab + b^2.", "2*x*4 = 8x.", "x^2 + 8x + 16")),
        ("Expand: (x + 1)^2", "विस्तार करें: (x + 1)^2", "(x + 1)^2", "x^2 + 2x + 1", ("Don't forget + 2x.", "x^2 + 2*x*1 + 1^2", "x^2 + 2x + 1")),
        ("Expand: (3x + 2)^2", "विस्तार करें: (3x + 2)^2", "(3x + 2)^2", "9x^2 + 12x + 4", ("(3x)^2 = 9x^2.", "2*(3x)*2 = 12x.", "9x^2 + 12x + 4")),
    ),
    _mk(
        "I2", 2, "Square of a Difference: (a - b)^2", "अंतर का वर्ग: (a - b)^2",
        "Expand (a - b)^2 = a^2 - 2ab + b^2 with a positive +b^2 at the end.",
        "(a - b)^2 = a^2 - 2ab + b^2 का विस्तार +b^2 के साथ करें।",
        ("I1",), ("B3", "N3"),
        "In (a - b)^2 = a^2 - 2ab + b^2, the middle term is -2ab, and the last term (-b)^2 = +b^2 is ALWAYS positive.",
        "(a - b)^2 में मध्य पद -2ab होता है और अंतिम पद +b^2 हमेशा धनात्मक होता है।",
        ("identity",),
        _w("Expand (x - 4)^2", ["x^2 - 2(x)(4) + (-4)^2", "x^2 - 8x + 16"], "Last term is +16, not -16.", "अंतिम पद +16 है, -16 नहीं।"),
        _f("Expand (2x - 5)^2", ["4x^2 - 2(2x)(5) + 25"], "Write simplified form:", "सरल रूप लिखें:", "4x^2 - 20x + 25"),
        ("Expand: (x - 3)^2", "विस्तार करें: (x - 3)^2", "(x - 3)^2", "x^2 - 6x + 9", ("a^2 - 2ab + b^2.", "(-3)^2 = +9.", "x^2 - 6x + 9")),
        ("Expand: (x - 6)^2", "विस्तार करें: (x - 6)^2", "(x - 6)^2", "x^2 - 12x + 36", ("2*x*6 = 12x.", "x^2 - 12x + 36", "x^2 - 12x + 36")),
        ("Expand: (3x - 1)^2", "विस्तार करें: (3x - 1)^2", "(3x - 1)^2", "9x^2 - 6x + 1", ("(3x)^2 - 2(3x)(1) + 1.", "9x^2 - 6x + 1", "9x^2 - 6x + 1")),
    ),
    _mk(
        "I3", 2, "Difference of Squares: (a + b)(a - b)", "वर्गों का अंतर: (a + b)(a - b)",
        "Use (a + b)(a - b) = a^2 - b^2 in both expansion and factoring directions.",
        "(a + b)(a - b) = a^2 - b^2 का उपयोग विस्तार और गुणनखंड दोनों में करें।",
        ("E4",), ("B3", "N3"),
        "When multiplying a sum and difference of the same two terms, the +ab and -ab cancel out, leaving a^2 - b^2.",
        "समान पदों के योग और अंतर का गुणनफल a^2 - b^2 होता है; मध्य पद कट जाते हैं।",
        ("identity",),
        _w("Expand (2x + 5)(2x - 5)", ["(2x)^2 - 5^2 = 4x^2 - 25"], "Square both 2x and 5.", "2x और 5 दोनों का वर्ग करें।"),
        _f("Expand (x + 7)(x - 7)", ["x^2 - 7^2"], "Simplify:", "सरल करें:", "x^2 - 49"),
        ("Expand: (x + 5)(x - 5)", "विस्तार करें: (x + 5)(x - 5)", "(x + 5)*(x - 5)", "x^2 - 25", ("a = x, b = 5.", "x^2 - 5^2", "x^2 - 25")),
        ("Expand: (3x + 2)(3x - 2)", "विस्तार करें: (3x + 2)(3x - 2)", "(3x + 2)*(3x - 2)", "9x^2 - 4", ("(3x)^2 = 9x^2.", "9x^2 - 4", "9x^2 - 4")),
        ("Evaluate using identity: 52 * 48", "सर्वसमिका से मान: 52 * 48", "(50+2)*(50-2)", "2496", ("Write as (50+2)(50-2).", "2500 - 4", "2496")),
    ),
    _mk(
        "I4", 2, "Product (x + a)(x + b)", "गुणनफल (x + a)(x + b)",
        "Expand (x + a)(x + b) = x^2 + (a + b)x + ab rapidly and accurately.",
        "(x + a)(x + b) = x^2 + (a + b)x + ab से त्वरित विस्तार करें।",
        ("E4",), ("B3", "B10"),
        "Add a and b for the x-coefficient; multiply a and b for the constant term!",
        "x के गुणांक के लिए a और b को जोड़ें; अचर पद के लिए a और b का गुणा करें।",
        ("identity",),
        _w("Expand (x + 7)(x - 2)", ["Sum: 7 + (-2) = 5", "Product: 7 * (-2) = -14", "x^2 + 5x - 14"], "Watch signs when adding and multiplying.", "जोड़ व गुणा में चिह्न ध्यान रखें।"),
        _f("Expand (x - 4)(x - 5)", ["Sum: -4 + (-5) = -9", "Product: (-4)*(-5) = 20"], "Write polynomial:", "बहुपद लिखें:", "x^2 - 9x + 20"),
        ("Expand: (x + 2)(x + 9)", "विस्तार करें: (x + 2)(x + 9)", "(x + 2)*(x + 9)", "x^2 + 11x + 18", ("2 + 9 = 11, 2 * 9 = 18.", "x^2 + 11x + 18", "x^2 + 11x + 18")),
        ("Expand: (x + 6)(x - 1)", "विस्तार करें: (x + 6)(x - 1)", "(x + 6)*(x - 1)", "x^2 + 5x - 6", ("6 - 1 = 5, 6 * (-1) = -6.", "x^2 + 5x - 6", "x^2 + 5x - 6")),
        ("Expand: (x - 3)(x - 7)", "विस्तार करें: (x - 3)(x - 7)", "(x - 3)*(x - 7)", "x^2 - 10x + 21", ("-3 - 7 = -10, (-3)(-7) = +21.", "x^2 - 10x + 21", "x^2 - 10x + 21")),
    ),
    _mk(
        "I5", 2, "Numeric Arithmetic Tricks via Identities", "सर्वसमिका से संख्यात्मक गणना",
        "Compute squares like 98^2 and products like 103 * 97 using identities.",
        "98^2 और 103 * 97 जैसी गणनाएँ सर्वसमिकाओं से करें।",
        ("I1", "I2", "I3"), ("B3", "N3"),
        "Split numbers near 100 or 1000: 98^2 = (100 - 2)^2 = 10000 - 400 + 4 = 9604.",
        "100 के पास की संख्याओं को तोड़ें: 98^2 = (100 - 2)^2 = 10000 - 400 + 4 = 9604।",
        ("identity",),
        _w("Compute 102^2", ["(100 + 2)^2 = 10000 + 400 + 4 = 10404"], "Include 2*100*2 = 400!", "2*100*2 = 400 न भूलें!"),
        _f("Compute 99^2", ["(100 - 1)^2 = 10000 - 200 + 1"], "Final value:", "अंतिम मान:", "9801"),
        ("Compute 98^2 using identity", "सर्वसमिका से 98^2 निकालें", "(100 - 2)^2", "9604", ("(100 - 2)^2 = 10000 - 400 + 4.", "9604", "9604")),
        ("Compute 103 * 97 using identity", "सर्वसमिका से 103 * 97 निकालें", "(100 + 3)*(100 - 3)", "9991", ("(100+3)(100-3) = 10000 - 9.", "9991", "9991")),
        ("Compute 105^2 using identity", "सर्वसमिका से 105^2 निकालें", "(100 + 5)^2", "11025", ("10000 + 1000 + 25.", "11025", "11025")),
    ),
    _mk(
        "I6", 2, "Additional Syllabus Identities (Verify)", "अतिरिक्त पाठ्यक्रम सर्वसमिकाएँ (Verify)",
        "Expand (a + b + c)^2 and (a + b)^3 where included in your board syllabus.",
        "जहाँ लागू हो वहाँ (a+b+c)^2 और (a+b)^3 का विस्तार करें।",
        ("I1", "I2"), ("B3", "N3"),
        "Note: Check your Class 9/10 syllabus (verify). (a+b+c)^2 = a^2+b^2+c^2+2ab+2bc+2ca, and (a+b)^3 = a^3+3a^2b+3ab^2+b^3.",
        "नोट: अपने पाठ्यक्रम की जाँच करें (verify)। (a+b)^3 = a^3 + 3a^2b + 3ab^2 + b^3।",
        ("identity",),
        _w("Expand (x + 2)^3", ["x^3 + 3(x^2)(2) + 3(x)(4) + 8", "x^3 + 6x^2 + 12x + 8"], "Cubic expansion has 4 terms.", "घन विस्तार में 4 पद होते हैं।"),
        _f("Expand (x + 1)^3", ["x^3 + 3x^2 + 3x + ..."], "Last term:", "अंतिम पद:", "x^3 + 3x^2 + 3x + 1"),
        ("Expand: (x + 1)^3", "विस्तार करें: (x + 1)^3", "(x + 1)^3", "x^3 + 3x^2 + 3x + 1", ("Use a^3 + 3a^2b + 3ab^2 + b^3.", "x^3 + 3x^2 + 3x + 1", "x^3 + 3x^2 + 3x + 1")),
        ("Expand: (x - 1)^3", "विस्तार करें: (x - 1)^3", "(x - 1)^3", "x^3 - 3x^2 + 3x - 1", ("Signs alternate: +, -, +, -.", "x^3 - 3x^2 + 3x - 1", "x^3 - 3x^2 + 3x - 1")),
        ("Expand: (x + y + 1)^2", "विस्तार करें: (x + y + 1)^2", "(x + y + 1)^2", "x^2 + y^2 + 2xy + 2x + 2y + 1", ("Square all three + twice each pair.", "x^2+y^2+1+2xy+2x+2y", "x^2 + y^2 + 2xy + 2x + 2y + 1")),
        verify_syllabus=True,
    ),

    # ---------------- UNIT 3: FACTORISATION (FA1-FA6) ----------------
    _mk(
        "FA1", 3, "Common Factor Extraction (HCF)", "उभयनिष्ठ गुणनखंड (HCF)",
        "Factor out the greatest common factor of numbers and variables.",
        "संख्याओं और चरों का महत्तम उभयनिष्ठ गुणनखंड बाहर निकालें।",
        ("E3",), ("B14", "N5"),
        "Find the HCF of all terms, write it outside brackets, and divide EVERY term inside by it. If a term equals the HCF, its leftover is 1, not 0!",
        "सभी पदों का HCF बाहर लिखें और अंदर के हर पद को उससे भाग दें। पूरा पद बाहर आने पर अंदर 1 बचता है, 0 नहीं!",
        ("factorisation",),
        _w("Factorise 6x^2 + 3x", ["HCF is 3x", "3x(2x + 1)"], "Check by expanding: 3x*2x + 3x*1 = 6x^2 + 3x.", "वापस गुणा करके जाँचें।"),
        _f("Factorise 4x^3 - 8x^2", ["HCF is 4x^2", "4x^2(...)"], "Write inside bracket:", "कोष्ठक पूरा करें:", "4x^2*(x - 2)"),
        ("Factorise: 5x + 15", "गुणनखंड करें: 5x + 15", "5x + 15", "5*(x + 3)", ("HCF of 5 and 15 is 5.", "Divide both terms by 5.", "5*(x + 3)")),
        ("Factorise: 4x^2 + 4x", "गुणनखंड करें: 4x^2 + 4x", "4x^2 + 4x", "4x*(x + 1)", ("HCF is 4x.", "4x/4x leaves 1.", "4x*(x + 1)")),
        ("Factorise: 6a^2*b + 9a*b^2", "गुणनखंड करें: 6a^2*b + 9a*b^2", "6a^2*b + 9a*b^2", "3ab*(2a + 3b)", ("HCF is 3ab.", "Divide each term by 3ab.", "3ab*(2a + 3b)")),
    ),
    _mk(
        "FA2", 3, "Factorisation by Grouping", "समूहीकरण द्वारा गुणनखंडन",
        "Group pairs of terms to reveal a common binomial factor.",
        "उभयनिष्ठ द्विपद निकालने के लिए पदों के जोड़े बनाएँ।",
        ("FA1",), ("B2", "N5"),
        "Pair the four terms (2+2), factor out each pair's HCF, and watch the sign of the second pair so both brackets match!",
        "चार पदों के दो जोड़े बनाएँ, दोनों से HCF निकालें और दूसरे जोड़े का चिह्न ध्यान से लें ताकि कोष्ठक समान बनें।",
        ("factorisation",),
        _w("Factorise x^2 + 3x + 2x + 6", ["x(x+3) + 2(x+3)", "(x+3)(x+2)"], "Both brackets are (x+3).", "दोनों कोष्ठक (x+3) समान हैं।"),
        _f("Factorise ax + ay - bx - by", ["a(x+y) - b(x+y)"], "Factor out (x+y):", "(x+y) बाहर लें:", "(a - b)*(x + y)"),
        ("Factorise: x^2 + 2x + 5x + 10", "गुणनखंड करें: x^2 + 2x + 5x + 10", "x^2 + 7x + 10", "(x + 2)*(x + 5)", ("Group (x^2+2x) + (5x+10).", "x(x+2)+5(x+2)", "(x + 2)*(x + 5)")),
        ("Factorise: xy + 2x + 3y + 6", "गुणनखंड करें: xy + 2x + 3y + 6", "x*y + 2x + 3y + 6", "(x + 3)*(y + 2)", ("x(y+2) + 3(y+2).", "Factor out (y+2).", "(x + 3)*(y + 2)")),
        ("Factorise: 2x^2 - 4x - 3x + 6", "गुणनखंड करें: 2x^2 - 4x - 3x + 6", "2x^2 - 7x + 6", "(2x - 3)*(x - 2)", ("2x(x-2) - 3(x-2).", "Watch the minus sign on -3.", "(2x - 3)*(x - 2)")),
    ),
    _mk(
        "FA3", 3, "Factorising via Identities", "सर्वसमिका द्वारा गुणनखंडन",
        "Recognise a^2 - b^2 and perfect-square trinomials to factorise directly.",
        "a^2 - b^2 और पूर्ण वर्ग त्रिपद पहचानकर सीधे गुणनखंड करें।",
        ("I1", "I2", "I3", "FA1"), ("B3", "N3", "N5"),
        "Spot squares at the ends: a^2 - b^2 = (a+b)(a-b), and a^2 +/- 2ab + b^2 = (a +/- b)^2.",
        "किनारों पर वर्ग पहचानें: a^2 - b^2 = (a+b)(a-b) और a^2 +/- 2ab + b^2 = (a +/- b)^2।",
        ("identity", "factorisation"),
        _w("Factorise 9x^2 - 16", ["(3x)^2 - 4^2", "(3x + 4)(3x - 4)"], "Take square roots of both terms.", "दोनों पदों का वर्गमूल लें।"),
        _f("Factorise x^2 + 10x + 25", ["x^2 + 2(x)(5) + 5^2"], "Write as square:", "वर्ग रूप में लिखें:", "(x + 5)^2"),
        ("Factorise: x^2 - 36", "गुणनखंड करें: x^2 - 36", "x^2 - 36", "(x - 6)*(x + 6)", ("x^2 - 6^2.", "(x-6)(x+6)", "(x - 6)*(x + 6)")),
        ("Factorise: 4x^2 - 9", "गुणनखंड करें: 4x^2 - 9", "4x^2 - 9", "(2x - 3)*(2x + 3)", ("(2x)^2 - 3^2.", "(2x-3)(2x+3)", "(2x - 3)*(2x + 3)")),
        ("Factorise: x^2 - 12x + 36", "गुणनखंड करें: x^2 - 12x + 36", "x^2 - 12x + 36", "(x - 6)^2", ("Check middle term: -2*x*6 = -12x.", "(x - 6)^2", "(x - 6)^2")),
    ),
    _mk(
        "FA4", 3, "Factorising x^2 + bx + c", "x^2 + bx + c का गुणनखंडन",
        "Find two numbers with sum b and product c to factorise monic quadratics.",
        "ऐसी दो संख्याएँ खोजें जिनका योग b और गुणनफल c हो।",
        ("I4", "FA2"), ("B10", "N5"),
        "For x^2 + bx + c = (x + p)(x + q), we need p + q = b AND p * q = c. Check signs carefully!",
        "p + q = b और p * q = c वाली दो संख्याएँ खोजें।",
        ("factorisation",),
        _w("Factorise x^2 + 7x + 12", ["3 + 4 = 7 and 3 * 4 = 12", "(x + 3)(x + 4)"], "Test factor pairs of 12.", "12 के गुणनखंड जोड़े जाँचें।"),
        _f("Factorise x^2 - 5x + 6", ["-2 + (-3) = -5 and (-2)(-3) = 6"], "Factored form:", "गुणनखंड रूप:", "(x - 2)*(x - 3)"),
        ("Factorise: x^2 + 5x + 6", "गुणनखंड करें: x^2 + 5x + 6", "x^2 + 5x + 6", "(x + 2)*(x + 3)", ("Find p, q with sum 5, product 6.", "2 and 3.", "(x + 2)*(x + 3)")),
        ("Factorise: x^2 - x - 6", "गुणनखंड करें: x^2 - x - 6", "x^2 - x - 6", "(x - 3)*(x + 2)", ("Sum -1, product -6.", "-3 and +2.", "(x - 3)*(x + 2)")),
        ("Factorise: x^2 - 8x + 15", "गुणनखंड करें: x^2 - 8x + 15", "x^2 - 8x + 15", "(x - 3)*(x - 5)", ("Sum -8, product +15.", "-3 and -5.", "(x - 3)*(x - 5)")),
    ),
    _mk(
        "FA5", 3, "Splitting Middle Term: ax^2 + bx + c", "मध्य पद विभाजन: ax^2 + bx + c",
        "Split bx into px + qx where p + q = b and p*q = a*c, then group.",
        "bx को px + qx में बाँटें जहाँ p+q=b और p*q=a*c हो, फिर समूहीकरण करें।",
        ("FA2", "FA4"), ("B10", "N5"),
        "Multiply a * c first! Find two numbers adding to b and multiplying to a * c, split bx, and factor by grouping.",
        "पहले a * c गुणा करें! फिर ऐसी दो संख्याएँ खोजें जिनका योग b और गुणनफल a*c हो।",
        ("factorisation",),
        _w("Factorise 2x^2 + 7x + 3", ["a*c = 6; 6 + 1 = 7, 6*1 = 6", "2x^2 + 6x + x + 3", "2x(x+3)+1(x+3) = (2x+1)(x+3)"], "Always use a*c, not just c!", "केवल c नहीं, a*c का उपयोग करें!"),
        _f("Factorise 3x^2 + 7x + 2", ["a*c = 6; split 7x = 6x + x", "3x(x+2) + 1(x+2)"], "Factored form:", "गुणनखंड रूप:", "(3x + 1)*(x + 2)"),
        ("Factorise: 2x^2 + 5x + 2", "गुणनखंड करें: 2x^2 + 5x + 2", "2x^2 + 5x + 2", "(2x + 1)*(x + 2)", ("a*c = 4. Split 5x = 4x + x.", "2x(x+2)+1(x+2)", "(2x + 1)*(x + 2)")),
        ("Factorise: 3x^2 - 5x - 2", "गुणनखंड करें: 3x^2 - 5x - 2", "3x^2 - 5x - 2", "(3x + 1)*(x - 2)", ("a*c = -6. Split -5x = -6x + x.", "3x(x-2)+1(x-2)", "(3x + 1)*(x - 2)")),
        ("Factorise: 6x^2 + 11x + 3", "गुणनखंड करें: 6x^2 + 11x + 3", "6x^2 + 11x + 3", "(2x + 3)*(3x + 1)", ("a*c = 18. Split 11x = 9x + 2x.", "3x(2x+3)+1(2x+3)", "(2x + 3)*(3x + 1)")),
    ),
    _mk(
        "FA6", 3, "Remainder & Factor Theorem (Verify)", "शेषफल और गुणनखंड प्रमेय (Verify)",
        "Find remainders via p(a) and test (x - a) factors for higher-degree polynomials.",
        "p(a) से शेषफल निकालें और (x - a) गुणनखंड की जाँच करें।",
        ("E6", "FA4"), ("N5", "N1"),
        "Note: Check board syllabus (verify). Remainder when p(x) is divided by (x - a) is p(a). If p(a) = 0, then (x - a) is a factor.",
        "नोट: पाठ्यक्रम जाँचें (verify)। (x - a) से भाग देने पर शेषफल p(a) होता है।",
        ("polynomial", "factorisation"),
        _w("Remainder when x^3 - 2x + 4 is divided by (x - 2)", ["p(2) = 8 - 4 + 4 = 8"], "Plug x = 2 (opposite sign of -2).", "x = 2 रखें (चिह्न उलटकर)।"),
        _f("Find remainder when x^2 + 3x - 1 is divided by (x - 1)", ["p(1) = 1 + 3 - 1"], "Remainder:", "शेषफल:", "3"),
        ("Remainder when p(x) = x^2 + 4x + 5 is divided by (x - 1)?", "x^2 + 4x + 5 को (x - 1) से भाग देने पर शेषफल?", "p(1) for x^2 + 4x + 5", "10", ("Compute p(1).", "1 + 4 + 5", "10")),
        ("Remainder when p(x) = x^3 - 1 is divided by (x - 1)?", "x^3 - 1 को (x - 1) से भाग देने पर शेषफल?", "p(1) for x^3 - 1", "0", ("Compute 1^3 - 1.", "0 means (x-1) is a factor.", "0")),
        ("Remainder when p(x) = 2x^2 + 3x + 1 is divided by (x + 1)?", "2x^2 + 3x + 1 को (x + 1) से भाग देने पर शेषफल?", "p(-1) for 2x^2 + 3x + 1", "0", ("Set x + 1 = 0 -> x = -1.", "2(1) + 3(-1) + 1", "0")),
        verify_syllabus=True,
    ),

    # ---------------- UNIT 4: LINEAR EQUATIONS & GRAPHS (L1-L5) ----------------
    _mk(
        "L1", 4, "One-Variable Linear Equations", "एक चर वाले रैखिक समीकरण",
        "Solve ax + b = cx + d by balancing sides and flipping signs on transposition.",
        "दोनों पक्षों को संतुलित कर और पक्षांतर में चिह्न बदलकर रैखिक समीकरण हल करें।",
        ("F1", "E2"), ("B5", "B6", "N6"),
        "Whatever you do to one side, do to the other. Moving +b across '=' makes it -b; moving a multiplier a across '=' divides the other side!",
        "पक्षांतर करने पर + का - और गुणा का भाग हो जाता है।",
        ("linear_eq",),
        _w("Solve 3x - 5 = 16", ["3x = 16 + 5 = 21", "x = 21 / 3 = 7"], "Transpose -5 as +5.", "-5 को दूसरी ओर +5 लिखें।"),
        _f("Solve 5x + 2 = 2x + 14", ["5x - 2x = 14 - 2", "3x = 12"], "Solve for x:", "x निकालें:", "4"),
        ("Solve: 2x + 7 = 15", "हल करें: 2x + 7 = 15", "2x + 7 = 15", "4", ("Subtract 7: 2x = 8.", "Divide by 2.", "4")),
        ("Solve: 5x - 3 = 2x + 9", "हल करें: 5x - 3 = 2x + 9", "5x - 3 = 2x + 9", "4", ("3x = 12.", "x = 12/3", "4")),
        ("Solve: 7 - 2x = 1", "हल करें: 7 - 2x = 1", "7 - 2x = 1", "3", ("-2x = 1 - 7 = -6.", "Divide by -2.", "3")),
    ),
    _mk(
        "L2", 4, "Linear Equations with Brackets & Fractions", "कोष्ठक और भिन्न वाले समीकरण",
        "Clear denominators with LCM and expand brackets before solving.",
        "LCM से हर हटाएँ और कोष्ठक खोलकर समीकरण हल करें।",
        ("F2", "E3", "L1"), ("B5", "B6", "B11", "N6"),
        "Multiply EVERY term on both sides by the LCM of denominators first (don't forget whole-number terms!), then expand brackets and solve.",
        "दोनों पक्षों के हर एक पद को हरों के LCM से गुणा करें (पूर्ण संख्याओं को न भूलें)।",
        ("linear_eq",),
        _w("Solve x/2 + 3 = 7", ["Multiply all by 2: x + 6 = 14", "x = 8"], "Remember to multiply 3 by 2 as well.", "3 को भी 2 से गुणा करें।"),
        _f("Solve 2(x - 1) = x + 5", ["2x - 2 = x + 5", "2x - x = 5 + 2"], "Value of x:", "x का मान:", "7"),
        ("Solve: 3(x - 2) = 12", "हल करें: 3(x - 2) = 12", "3*(x - 2) = 12", "6", ("Expand: 3x - 6 = 12.", "3x = 18", "6")),
        ("Solve: x/3 + 2 = 5", "हल करें: x/3 + 2 = 5", "x/3 + 2 = 5", "9", ("x/3 = 3.", "Multiply by 3.", "9")),
        ("Solve: (x + 1)/2 = 4", "हल करें: (x + 1)/2 = 4", "(x + 1)/2 = 4", "7", ("Multiply both sides by 2: x + 1 = 8.", "Subtract 1.", "7")),
    ),
    _mk(
        "L3", 4, "One-Variable Word Problems", "एक चर वाली शब्द समस्याएँ",
        "Translate everyday age, number, and perimeter problems into linear equations.",
        "आयु, संख्या और परिमाप प्रश्नों को रैखिक समीकरण में बदलकर हल करें।",
        ("L1", "L2"), ("B5", "N6"),
        "Name the unknown x, write each sentence as algebra, solve for x, and check your answer back in the story!",
        "अज्ञात को x मानें, वाक्य को समीकरण में लिखें और अंत में उत्तर की जाँच करें।",
        ("linear_eq", "variable"),
        _w("Twice a number plus 5 is 19. Find the number.", ["2x + 5 = 19", "2x = 14", "x = 7"], "Check: 2(7)+5 = 19.", "जाँच: 2(7)+5 = 19।"),
        _f("A number increased by 9 equals 24. Equation: x + 9 = 24", ["x = 24 - 9"], "Number:", "संख्या:", "15"),
        ("Three times a number minus 4 is 17. Find the number.", "एक संख्या के तिगुने से 4 घटाने पर 17 आता है। संख्या?", "3x - 4 = 17", "7", ("Write 3x - 4 = 17.", "3x = 21", "7")),
        ("Sum of two consecutive integers is 25. Find the smaller integer.", "दो क्रमागत पूर्णांकों का योग 25 है। छोटा पूर्णांक?", "x + (x + 1) = 25", "12", ("2x + 1 = 25.", "2x = 24", "12")),
        ("Perimeter of a square is 36 cm. Find its side.", "एक वर्ग का परिमाप 36 सेमी है। भुजा ज्ञात करें।", "4x = 36", "9", ("Perimeter = 4 * side.", "36 / 4", "9")),
    ),
    _mk(
        "L4", 4, "Plotting & Reading Coordinate Points", "निर्देशांक बिंदु पढ़ना और अंकित करना",
        "Plot (x, y) on the Cartesian plane and identify quadrants and axes.",
        "कार्तीय तल पर (x, y) बिंदु अंकित करें और चतुर्थांश पहचानें।",
        ("F1",), ("N7",),
        "Always go horizontal (x) FIRST, then vertical (y) SECOND! A point on the x-axis has y = 0; on the y-axis, x = 0.",
        "हमेशा पहले क्षैतिज (x) और फिर ऊर्ध्वाधर (y) चलें! x-अक्ष पर y = 0 होता है।",
        ("variable",),
        _w("Which quadrant is (-3, 4) in?", ["x < 0 (left), y > 0 (up)", "Quadrant II"], "Quadrants go counter-clockwise I, II, III, IV.", "चतुर्थांश वामावर्त I, II, III, IV होते हैं।"),
        _f("Find y if (5, y) lies on the x-axis", ["Every point on x-axis has y = 0"], "Value of y:", "y का मान:", "0"),
        ("In which quadrant does (-2, -5) lie? (Write 1, 2, 3, or 4)", "(-2, -5) किस चतुर्थांश में है? (1, 2, 3 या 4 लिखें)", "quadrant(-2, -5)", "3", ("Both x and y are negative.", "Left and down is Quadrant 3.", "3")),
        ("What is the x-coordinate of (0, 7)?", "(0, 7) का x-निर्देशांक क्या है?", "x_coord(0, 7)", "0", ("First number in (x, y) is x.", "0", "0")),
        ("If (x, 0) is 4 units right of origin, find x", "मूल बिंदु से 4 इकाई दाएँ (x, 0) में x?", "x_coord(4, 0)", "4", ("Right of origin is positive x.", "4", "4")),
    ),
    _mk(
        "L5", 4, "Graphing Linear Equations in Two Variables", "दो चरों वाले रैखिक समीकरण का ग्राफ",
        "Build (x, y) tables for ax + by = c and find x- and y-intercepts.",
        "ax + by = c के लिए (x, y) सारणी बनाएँ और अक्षों के प्रतिच्छेद बिंदु निकालें।",
        ("L1", "L4"), ("N7",),
        "To graph a line, pick at least 2–3 easy x values (like x = 0) and solve for y. Every point on the line makes ax + by = c true.",
        "रेखा खींचने के लिए x = 0 रखकर y और y = 0 रखकर x निकालें।",
        ("linear_eq",),
        _w("Find y-intercept of 2x + y = 6", ["Set x = 0: 0 + y = 6 -> (0, 6)"], "y-intercept occurs at x = 0.", "y-अंतःखंड x = 0 पर होता है।"),
        _f("For y = 2x + 1, find y when x = 3", ["y = 2(3) + 1"], "Value of y:", "y का मान:", "7"),
        ("For y = 3x - 2, find y when x = 2", "y = 3x - 2 में x = 2 पर y निकालें", "3*(2) - 2", "4", ("Substitute x = 2.", "6 - 2", "4")),
        ("Find the x-intercept (x value when y = 0) of x + 2y = 8", "x + 2y = 8 का x-अंतःखंड (y=0 पर x)", "x + 2*0 = 8", "8", ("Put y = 0.", "x = 8", "8")),
        ("Find y when x = 0 in 3x + 4y = 12", "3x + 4y = 12 में x = 0 पर y निकालें", "3*0 + 4y = 12", "3", ("4y = 12.", "Divide by 4.", "3")),
    ),

    # ---------------- UNIT 5: PAIRS OF LINEAR EQUATIONS (P1-P5) ----------------
    _mk(
        "P1", 5, "Solving Pairs by Graphing", "ग्राफ द्वारा समीकरण युग्म हल करना",
        "Read the intersection point (x, y) of two lines and verify it satisfies both equations.",
        "दो रेखाओं का प्रतिच्छेद बिंदु (x, y) पढ़ें और दोनों समीकरणों में जाँचें।",
        ("L5",), ("N7", "N8"),
        "The solution of a pair of linear equations is the point (x, y) where their lines cross — it must satisfy BOTH equations!",
        "दो रेखाओं का प्रतिच्छेद बिंदु (x, y) दोनों समीकरणों को संतुष्ट करता है।",
        ("linear_eq",),
        _w("Check where y = x + 1 and y = 5 - x cross", ["At x=2: y=3 in both!", "Intersection is (2, 3)"], "Plug (2,3) into both equations.", "(2, 3) को दोनों में जाँचें।"),
        _f("Lines x = 4 and y = x - 1 meet at x = 4. Find y.", ["y = 4 - 1"], "y-coordinate:", "y-निर्देशांक:", "3"),
        ("Where do x + y = 6 and x = 2 intersect? Find y.", "x + y = 6 और x = 2 कहाँ मिलते हैं? y निकालें।", "2 + y = 6", "4", ("Substitute x = 2.", "y = 4", "4")),
        ("If (3, k) lies on 2x + y = 10, find k.", "यदि (3, k) रेखा 2x + y = 10 पर है, k निकालें।", "2*(3) + k = 10", "4", ("6 + k = 10.", "k = 4", "4")),
        ("Lines y = 2x and y = x + 3 meet at what x?", "y = 2x और y = x + 3 किस x पर मिलते हैं?", "2x = x + 3", "3", ("Set 2x = x + 3.", "x = 3", "3")),
    ),
    _mk(
        "P2", 5, "Solving by Substitution", "प्रतिस्थापन विधि",
        "Isolate one variable in Eq 1 and substitute into Eq 2 cleanly.",
        "पहले समीकरण से एक चर का मान निकालकर दूसरे समीकरण में रखें।",
        ("L2", "P1"), ("B5", "N8"),
        "Express x (or y) from the simpler equation, substitute it in brackets into the OTHER equation (never back into the same equation!), solve, then back-substitute.",
        "एक समीकरण से x निकालकर दूसरे समीकरण में कोष्ठक में रखें (उसी समीकरण में नहीं!)।",
        ("linear_eq",),
        _w("Solve y = 2x, x + y = 9", ["x + (2x) = 9 -> 3x = 9 -> x = 3", "y = 6"], "Substitute into the second equation.", "दूसरे समीकरण में मान रखें।"),
        _f("Solve x = y + 2, x + y = 10", ["(y + 2) + y = 10 -> 2y = 8 -> y = 4"], "Find x:", "x निकालें:", "6"),
        ("Solve x = 2y and x + y = 12. Find y.", "x = 2y और x + y = 12 हल करें। y निकालें।", "2y + y = 12", "4", ("3y = 12.", "y = 4", "4")),
        ("Solve y = x - 1 and 2x + y = 8. Find x.", "y = x - 1 और 2x + y = 8 हल करें। x निकालें।", "2x + (x - 1) = 8", "3", ("3x - 1 = 8 -> 3x = 9.", "x = 3", "3")),
        ("Solve x + y = 7 and y = 3. Find x.", "x + y = 7 और y = 3 हल करें। x निकालें।", "x + 3 = 7", "4", ("Substitute y = 3.", "x = 4", "4")),
    ),
    _mk(
        "P3", 5, "Solving by Elimination", "विलोपन विधि",
        "Scale equations if needed and add/subtract to eliminate one variable.",
        "एक चर को हटाने के लिए समीकरणों को गुणा कर जोड़ें या घटाएँ।",
        ("L1", "P2"), ("B2", "N8"),
        "When subtracting Eq 2 from Eq 1, flip the sign of EVERY term in Eq 2 (especially the constant on the right!).",
        "समीकरण घटाते समय दूसरे समीकरण के हर पद का चिह्न बदलें (दाएँ अचर का भी!)।",
        ("elimination",),
        _w("Solve x + y = 10, x - y = 4", ["Add: 2x = 14 -> x = 7", "y = 3"], "Opposite signs on y cancel when added.", "विपरीत चिह्न जोड़ने पर कट जाते हैं।"),
        _f("Solve 2x + y = 11, x + y = 7", ["Subtract Eq2 from Eq1: (2x-x) + (y-y) = 11 - 7"], "Find x:", "x निकालें:", "4"),
        ("Solve x + y = 8 and x - y = 2. Find x.", "x + y = 8 और x - y = 2 हल करें। x निकालें।", "2x = 10", "5", ("Add both equations: 2x = 10.", "x = 5", "5")),
        ("Solve 3x + y = 10 and x + y = 6. Find x.", "3x + y = 10 और x + y = 6 हल करें। x निकालें।", "2x = 4", "2", ("Subtract second from first: 2x = 4.", "x = 2", "2")),
        ("Solve 2x + 3y = 13 and 2x - y = 5. Find y.", "2x + 3y = 13 और 2x - y = 5 हल करें। y निकालें।", "4y = 8", "2", ("Subtract: 3y - (-y) = 4y, 13 - 5 = 8.", "y = 2", "2")),
    ),
    _mk(
        "P4", 5, "One, None, or Infinitely Many Solutions", "अद्वितीय, कोई नहीं, या अनंत हल",
        "Classify pairs by comparing ratios a1/a2, b1/b2, c1/c2.",
        "अनुपात a1/a2, b1/b2, c1/c2 से हलों की संख्या पहचानें।",
        ("P1", "P3"), ("N9",),
        "a1/a2 != b1/b2 -> 1 unique solution (intersecting). a1/a2 = b1/b2 != c1/c2 -> 0 solutions (parallel). All three equal -> infinitely many solutions (coincident).",
        "a1/a2 != b1/b2 -> 1 हल; a1/a2 = b1/b2 != c1/c2 -> 0 हल (समांतर); तीनों बराबर -> अनंत हल।",
        ("linear_eq",),
        _w("Classify 2x + 4y = 8 and x + 2y = 4", ["2/1 = 4/2 = 8/4 = 2", "Infinitely many solutions"], "All three ratios equal 2.", "तीनों अनुपात 2 के बराबर हैं।"),
        _f("Find k for no solution: kx + 2y = 5 and 3x + y = 4", ["k/3 = 2/1 != 5/4"], "Value of k:", "k का मान:", "6"),
        ("How many solutions: x + y = 5 and x + y = 9? (0, 1, or inf)", "x+y=5 और x+y=9 के कितने हल हैं? (0, 1 या inf)", "ratios(1,1,5;1,1,9)", "0", ("1/1 = 1/1 != 5/9 (parallel lines).", "0 solutions.", "0")),
        ("How many solutions: x + y = 5 and x - y = 1? (0, 1, or inf)", "x+y=5 और x-y=1 के कितने हल हैं? (0, 1 या inf)", "ratios(1,1,5;1,-1,1)", "1", ("1/1 != 1/(-1).", "Unique solution.", "1")),
        ("Find k for infinitely many solutions: 2x + 3y = 7 and 4x + ky = 14", "अनंत हल के लिए k निकालें: 2x+3y=7, 4x+ky=14", "2/4 = 3/k", "6", ("Set 2/4 = 3/k.", "k = 6", "6")),
    ),
    _mk(
        "P5", 5, "Two-Unknown Word Problems", "दो अज्ञात वाली शब्द समस्याएँ",
        "Set up two linear equations for sum/difference, coins, ages, or fares.",
        "योग/अंतर, सिक्के, आयु या किराये के दो समीकरण बनाकर हल करें।",
        ("L3", "P3"), ("N8",),
        "Define BOTH x and y clearly with units, write two independent equations, solve by elimination/substitution, and verify both sentences.",
        "x और y दोनों को इकाई सहित मानें, दो समीकरण बनाएँ और हल की जाँच करें।",
        ("elimination",),
        _w("Sum of two numbers is 15, difference is 3. Find larger.", ["x+y=15, x-y=3 -> 2x=18 -> x=9"], "Check: 9+6=15, 9-6=3.", "जाँच: 9+6=15, 9-6=3।"),
        _f("2 pens + 1 book = 50, 1 pen + 1 book = 40. Find pen price.", ["Subtract: 1 pen = 50 - 40"], "Pen price:", "पेन का मूल्य:", "10"),
        ("Sum of two numbers is 20 and difference is 4. Find the larger number.", "दो संख्याओं का योग 20 व अंतर 4 है। बड़ी संख्या?", "x+y=20, x-y=4", "12", ("Add: 2x = 24.", "x = 12", "12")),
        ("Cost of 3 apples and 2 mangoes is 80; 3 apples and 1 mango is 65. Cost of 1 mango?", "3 सेब + 2 आम = 80; 3 सेब + 1 आम = 65। 1 आम का मूल्य?", "3a+2m=80, 3a+m=65", "15", ("Subtract equations.", "m = 15", "15")),
        ("A father is 3 times his son's age. Sum of ages is 48. Find son's age.", "पिता की आयु पुत्र की 3 गुनी है। दोनों का योग 48 है। पुत्र की आयु?", "f=3s, f+s=48", "12", ("3s + s = 48 -> 4s = 48.", "s = 12", "12")),
    ),

    # ---------------- UNIT 6: QUADRATIC EQUATIONS & PARABOLAS (Q1-Q8) ----------------
    _mk(
        "Q1", 6, "Standard Form & Identifying a, b, c", "मानक रूप और a, b, c पहचानना",
        "Rearrange quadratics to ax^2 + bx + c = 0 and read signed a, b, c.",
        "द्विघात समीकरण को ax^2 + bx + c = 0 में लिखकर चिह्न सहित a, b, c निकालें।",
        ("E1", "L1"), ("N10",),
        "Move everything to one side so the other side is 0! Include signs: in 2x^2 - 5x = 3, standard form is 2x^2 - 5x - 3 = 0, so c = -3.",
        "सभी पदों को एक पक्ष में लाकर दाईं ओर 0 बनाएँ। चिह्न सहित a, b, c पढ़ें।",
        ("polynomial",),
        _w("Find c in 3x^2 - 4x = 7", ["3x^2 - 4x - 7 = 0", "a=3, b=-4, c=-7"], "Transpose 7 before reading c!", "c पढ़ने से पहले 7 को बाईं ओर लाएँ।"),
        _f("Find b in 2x^2 = 5x + 1", ["2x^2 - 5x - 1 = 0"], "Value of b:", "b का मान:", "-5"),
        ("In x^2 - 7x + 10 = 0, what is b?", "x^2 - 7x + 10 = 0 में b क्या है?", "b in x^2 - 7x + 10 = 0", "-7", ("Include the minus sign.", "-7", "-7")),
        ("Rewrite 2x^2 + 3x = 5 in standard form and find c.", "2x^2 + 3x = 5 को मानक रूप में लिखकर c बताएँ।", "2x^2 + 3x - 5 = 0", "-5", ("Subtract 5 from both sides.", "c = -5", "-5")),
        ("In 4x^2 - 9 = 0, what is b?", "4x^2 - 9 = 0 में b क्या है?", "b in 4x^2 - 9 = 0", "0", ("There is no x term.", "b = 0", "0")),
    ),
    _mk(
        "Q2", 6, "Solving Quadratics by Factorising", "गुणनखंड से द्विघात हल करना",
        "Use the zero-product rule after factoring ax^2 + bx + c = 0.",
        "ax^2 + bx + c = 0 के गुणनखंड कर शून्य-गुणनफल नियम से दोनों मूल निकालें।",
        ("FA4", "FA5", "Q1"), ("B10", "B12", "N11"),
        "Set the equation to 0 FIRST! Factorise into (x - r1)(x - r2) = 0, then set EACH factor = 0. Never divide both sides by x (you'll lose x = 0)!",
        "पहले दाईं ओर 0 बनाएँ, गुणनखंड करें, और प्रत्येक कोष्ठक = 0 रखें। दोनों पक्षों को x से भाग न दें!",
        ("factorisation",),
        _w("Solve x^2 - 5x = 0", ["x(x - 5) = 0", "x = 0 or x = 5"], "Factor out x instead of dividing by x.", "x से भाग देने के बजाय x उभयनिष्ठ लें।"),
        _f("Solve x^2 - 5x + 6 = 0", ["(x - 2)(x - 3) = 0"], "Roots (comma-separated):", "मूल (अल्पविराम से):", "2, 3"),
        ("Solve: x^2 - 5x + 6 = 0 (enter roots separated by comma)", "हल करें: x^2 - 5x + 6 = 0 (मूल अल्पविराम से लिखें)", "x^2 - 5x + 6 = 0", "2, 3", ("Factor as (x-2)(x-3) = 0.", "Flip signs to get roots.", "2, 3")),
        ("Solve: x^2 - 4x = 0 (enter roots separated by comma)", "हल करें: x^2 - 4x = 0 (मूल अल्पविराम से लिखें)", "x^2 - 4x = 0", "0, 4", ("Factor x(x - 4) = 0.", "Do not drop x = 0!", "0, 4")),
        ("Solve: x^2 + x - 6 = 0 (enter roots separated by comma)", "हल करें: x^2 + x - 6 = 0 (मूल अल्पविराम से लिखें)", "x^2 + x - 6 = 0", "-3, 2", ("Factor (x + 3)(x - 2) = 0.", "Roots are -3 and 2.", "-3, 2")),
    ),
    _mk(
        "Q3", 6, "Completing the Square", "पूर्ण वर्ग विधि",
        "Add (b/2)^2 to both sides to turn x^2 + bx into a perfect square.",
        "x^2 + bx को पूर्ण वर्ग बनाने के लिए दोनों पक्षों में (b/2)^2 जोड़ें।",
        ("I1", "I2", "Q1"), ("N3", "N12"),
        "Make the x^2 coefficient 1, take half of b, square it -> (b/2)^2, and add it to BOTH sides before taking +/- square root.",
        "x^2 का गुणांक 1 करें, फिर b के आधे का वर्ग (b/2)^2 दोनों पक्षों में जोड़ें।",
        ("identity",),
        _w("Complete the square for x^2 + 6x = 7", ["Half of 6 is 3; 3^2 = 9", "x^2 + 6x + 9 = 7 + 9 = 16", "(x+3)^2 = 16 -> x = 1 or -7"], "Remember +/- on square root!", "वर्गमूल में +/- दोनों लें।"),
        _f("What number completes the square for x^2 + 8x + ___ ?", ["Half of 8 is 4", "4^2"], "Missing constant:", "लुप्त संख्या:", "16"),
        ("What constant completes the square: x^2 + 10x + ___?", "पूर्ण वर्ग बनाने हेतु x^2 + 10x + ___ में क्या आएगा?", "complete(x^2 + 10x)", "25", ("Half of 10 is 5.", "5^2 = 25", "25")),
        ("Solve (x - 2)^2 = 9 (enter roots separated by comma)", "हल करें: (x - 2)^2 = 9", "(x - 2)^2 = 9", "-1, 5", ("x - 2 = +3 or -3.", "x = 5 or -1", "-1, 5")),
        ("Solve x^2 + 4x - 5 = 0 by completing square", "पूर्ण वर्ग से x^2 + 4x - 5 = 0 हल करें", "x^2 + 4x - 5 = 0", "-5, 1", ("(x + 2)^2 = 9.", "x + 2 = +/- 3", "-5, 1")),
    ),
    _mk(
        "Q4", 6, "The Quadratic Formula", "द्विघात सूत्र (श्रीधराचार्य सूत्र)",
        "Apply x = (-b +/- sqrt(b^2 - 4ac)) / (2a) accurately with signs.",
        "x = (-b +/- sqrt(b^2 - 4ac)) / (2a) को सही चिह्नों के साथ लागू करें।",
        ("F5", "Q1"), ("B2", "B13", "N10"),
        "The denominator 2a divides the ENTIRE numerator (-b +/- sqrt(D)), not just the square root! Watch -b when b is negative: -(-5) = +5.",
        "2a पूरे अंश (-b +/- sqrt(D)) को विभाजित करता है, केवल वर्गमूल को नहीं!",
        ("discriminant",),
        _w("Solve x^2 - 4x + 3 = 0 via formula", ["a=1, b=-4, c=3", "D = 16 - 12 = 4", "x = (4 +/- 2)/2 -> 3, 1"], "-(-4) = +4.", "-(-4) = +4 होता है।"),
        _f("For x^2 - 6x + 5 = 0, compute -b and 2a", ["a=1, b=-6 -> -b = 6, 2a = 2"], "Enter roots (comma-separated):", "मूल लिखें:", "1, 5"),
        ("Solve x^2 - 3x + 2 = 0 (enter roots separated by comma)", "हल करें: x^2 - 3x + 2 = 0", "x^2 - 3x + 2 = 0", "1, 2", ("D = 9 - 8 = 1.", "(3 +/- 1)/2", "1, 2")),
        ("Solve x^2 + 2x - 8 = 0 (enter roots separated by comma)", "हल करें: x^2 + 2x - 8 = 0", "x^2 + 2x - 8 = 0", "-4, 2", ("D = 4 + 32 = 36.", "(-2 +/- 6)/2", "-4, 2")),
        ("Solve 2x^2 - 5x + 2 = 0 (enter roots separated by comma)", "हल करें: 2x^2 - 5x + 2 = 0", "2x^2 - 5x + 2 = 0", "0.5, 2", ("D = 25 - 16 = 9.", "(5 +/- 3)/4", "0.5, 2")),
    ),
    _mk(
        "Q5", 6, "Discriminant & Nature of Roots", "विविक्तकर और मूलों की प्रकृति",
        "Compute D = b^2 - 4ac to determine 2 distinct, 1 repeated, or 0 real roots.",
        "D = b^2 - 4ac निकालकर बताएँ कि मूल वास्तविक व भिन्न, समान या काल्पनिक हैं।",
        ("Q1", "Q4"), ("N1", "N13"),
        "D > 0 -> 2 distinct real roots; D = 0 -> 2 equal real roots; D < 0 -> no real roots. Remember (-b)^2 is positive!",
        "D > 0 -> 2 भिन्न वास्तविक मूल; D = 0 -> 2 समान मूल; D < 0 -> कोई वास्तविक मूल नहीं।",
        ("discriminant",),
        _w("Find D for 2x^2 - 4x + 2 = 0", ["D = (-4)^2 - 4(2)(2) = 16 - 16 = 0", "Equal real roots"], "(-4)^2 = +16.", "(-4)^2 = +16 होता है।"),
        _f("Find D for x^2 + 3x + 5 = 0", ["D = 3^2 - 4(1)(5) = 9 - 20"], "Value of D:", "D का मान:", "-11"),
        ("Find D for x^2 - 5x + 6 = 0", "x^2 - 5x + 6 = 0 का विविक्तकर D निकालें", "D(x^2 - 5x + 6)", "1", ("(-5)^2 - 4(1)(6).", "25 - 24", "1")),
        ("How many real roots does x^2 + 4x + 5 = 0 have? (0, 1, or 2)", "x^2 + 4x + 5 = 0 के कितने वास्तविक मूल हैं?", "real_roots(x^2 + 4x + 5)", "0", ("D = 16 - 20 = -4 < 0.", "0 real roots.", "0")),
        ("Find k so x^2 + kx + 9 = 0 (k > 0) has equal roots", "समान मूलों के लिए k > 0 निकालें: x^2 + kx + 9 = 0", "k^2 - 36 = 0", "6", ("Set D = 0 -> k^2 - 4(1)(9) = 0.", "k = 6", "6")),
    ),
    _mk(
        "Q6", 6, "Quadratic Word Problems", "द्विघात शब्द समस्याएँ",
        "Model area, consecutive product, and speed problems; reject invalid roots.",
        "क्षेत्रफल, गुणनफल और चाल के द्विघात प्रश्न बनाएँ तथा अमान्य ऋणात्मक मूल हटाएँ।",
        ("Q2", "Q4"), ("N11",),
        "Write the quadratic from the story, solve for BOTH roots, then check physical sense (lengths and speeds cannot be negative!).",
        "कहानी से द्विघात बनाएँ, दोनों मूल निकालें और ऋणात्मक लंबाई/चाल जैसे अमान्य मान हटाएँ।",
        ("polynomial",),
        _w("Rectangle length is x+3, width is x, area is 28. Find width.", ["x(x+3)=28 -> x^2+3x-28=0", "(x+7)(x-4)=0 -> x=4 (reject -7)"], "Width must be positive.", "चौड़ाई धनात्मक होनी चाहिए।"),
        _f("Product of two consecutive positive integers is 30. Equation: x(x+1)=30", ["x^2 + x - 30 = 0 -> (x+6)(x-5)=0"], "Smaller positive integer:", "छोटा धनात्मक पूर्णांक:", "5"),
        ("Square of a positive number minus twice the number is 15. Find the number.", "एक धनात्मक संख्या के वर्ग में से उसका दुगुना घटाने पर 15 आता है। संख्या?", "x^2 - 2x = 15", "5", ("x^2 - 2x - 15 = 0.", "(x-5)(x+3)=0, x > 0", "5")),
        ("Area of a rectangle is 24 cm^2 and length is 2 cm more than width. Find width.", "आयत का क्षेत्रफल 24 सेमी^2 व लंबाई चौड़ाई से 2 सेमी अधिक है। चौड़ाई?", "w*(w+2)=24", "4", ("w^2 + 2w - 24 = 0.", "(w+6)(w-4)=0", "4")),
        ("Sum of a positive number and its square is 20. Find the number.", "एक धनात्मक संख्या और उसके वर्ग का योग 20 है। संख्या?", "x^2 + x = 20", "4", ("x^2 + x - 20 = 0.", "(x+5)(x-4)=0", "4")),
    ),
    _mk(
        "Q7", 6, "Parabola Shape, Vertex & x-Intercepts", "परवलय का आकार, शीर्ष और x-अंतःखंड",
        "Connect y = ax^2 + bx + c opening direction, vertex, and roots.",
        "y = ax^2 + bx + c के खुलने की दिशा, शीर्ष और मूलों को जोड़ें।",
        ("L4", "Q5"), ("N7", "N13"),
        "If a > 0, the parabola opens upward (U-shape); if a < 0, downward. Its x-intercepts are the real roots of ax^2 + bx + c = 0, and its vertex x is -b/(2a).",
        "a > 0 होने पर परवलय ऊपर की ओर खुलता है; x-अंतःखंड ही समीकरण के वास्तविक मूल होते हैं।",
        ("discriminant",),
        _w("Vertex x-coordinate of y = x^2 - 6x + 5", ["x = -(-6)/(2*1) = 3"], "Use x = -b / (2a).", "x = -b / (2a) सूत्र लगाएँ।"),
        _f("Find y-intercept (y when x=0) of y = 2x^2 - 3x + 7", ["y = 0 - 0 + 7"], "y-intercept:", "y-अंतःखंड:", "7"),
        ("Find the x-coordinate of the vertex of y = x^2 - 8x + 12", "y = x^2 - 8x + 12 के शीर्ष का x-निर्देशांक", "-(-8)/(2*1)", "4", ("Use -b/(2a).", "8 / 2", "4")),
        ("Find the y-intercept of y = 3x^2 + 2x - 5", "y = 3x^2 + 2x - 5 का y-अंतःखंड", "3*0^2 + 2*0 - 5", "-5", ("Set x = 0.", "-5", "-5")),
        ("Does y = 2x^2 - 5x + 1 open up or down? (enter up or down)", "y = 2x^2 - 5x + 1 ऊपर खुलेगा या नीचे? (up या down)", "sign(a=2)", "up", ("a = +2 > 0.", "Positive a opens up.", "up")),
    ),
    _mk(
        "Q8", 6, "Checking Quadratic Roots by Substitution", "प्रतिस्थापन से द्विघात मूलों की जाँच",
        "Verify candidate roots by substituting back into the original equation.",
        "प्रस्तावित मूलों को मूल समीकरण में वापस रखकर सत्यापित करें।",
        ("F5", "Q2"), ("N1", "N11"),
        "Before finishing a quadratic problem, substitute each root back into the ORIGINAL equation to verify LHS = RHS = 0!",
        "प्रत्येक मूल को मूल समीकरण में रखकर जाँचें कि बायाँ पक्ष = दायाँ पक्ष आता है या नहीं।",
        ("variable",),
        _w("Check if x = 3 is a root of x^2 - 5x + 6 = 0", ["3^2 - 5(3) + 6 = 9 - 15 + 6 = 0", "Yes, 100% verified."], "Always check in the original equation.", "हमेशा मूल समीकरण में जाँचें।"),
        _f("Evaluate x^2 - 4x + 3 at x = 3", ["9 - 12 + 3"], "Result:", "परिणाम:", "0"),
        ("Evaluate x^2 - 2x - 8 at x = 4 (is it 0?)", "x = 4 पर x^2 - 2x - 8 का मान", "4^2 - 2*4 - 8", "0", ("16 - 8 - 8.", "0", "0")),
        ("Evaluate 2x^2 - 3x - 2 at x = 2", "x = 2 पर 2x^2 - 3x - 2 का मान", "2*2^2 - 3*2 - 2", "0", ("8 - 6 - 2.", "0", "0")),
        ("If x = 2 is a root of x^2 + kx - 6 = 0, find k", "यदि x = 2 समीकरण x^2 + kx - 6 = 0 का मूल है, k निकालें", "4 + 2k - 6 = 0", "1", ("Substitute x = 2: 4 + 2k - 6 = 0.", "2k = 2", "1")),
    ),

    # ---------------- UNIT 7: SEQUENCES & PROGRESSIONS (S1-S6) ----------------
    _mk(
        "S1", 7, "Pattern Rules & Next Terms", "पैटर्न नियम और अगले पद",
        "Find step differences and extend number or visual sequences.",
        "क्रमिक अंतर पहचानें और संख्या/आकृति अनुक्रम आगे बढ़ाएँ।",
        ("F1",), ("N14",),
        "Check the difference between consecutive terms first: a2 - a1, a3 - a2. If constant, add it to get the next term!",
        "पहले लगातार पदों का अंतर देखें। यदि अंतर समान है, तो उसे जोड़कर अगला पद पाएँ।",
        ("ap",),
        _w("Next term of 4, 9, 14, 19, ...", ["Difference is +5 each time", "19 + 5 = 24"], "Check all consecutive differences.", "सभी क्रमिक अंतर जाँचें।"),
        _f("Next term of 20, 17, 14, ...", ["Difference is -3", "14 - 3"], "Next term:", "अगला पद:", "11"),
        ("Find the next term: 3, 7, 11, 15, ...", "अगला पद निकालें: 3, 7, 11, 15, ...", "15 + 4", "19", ("Common step is +4.", "15 + 4", "19")),
        ("Find the next term: 30, 25, 20, 15, ...", "अगला पद निकालें: 30, 25, 20, 15, ...", "15 - 5", "10", ("Subtract 5 each step.", "15 - 5", "10")),
        ("Find the 5th term: 2, 6, 10, 14, ...", "5वाँ पद निकालें: 2, 6, 10, 14, ...", "14 + 4", "18", ("Difference is +4.", "14 + 4", "18")),
    ),
    _mk(
        "S2", 7, "Arithmetic Progressions & Common Difference", "समांतर श्रेणी और सार्व अंतर",
        "Identify first term a and signed common difference d = a2 - a1.",
        "प्रथम पद a और चिह्न सहित सार्व अंतर d = a2 - a1 पहचानें।",
        ("S1",), ("N14",),
        "Common difference d = a(n+1) - a(n) (next minus previous!). Decreasing sequences have NEGATIVE d.",
        "सार्व अंतर d = अगला पद - पिछला पद। घटती श्रेणी में d ऋणात्मक होता है।",
        ("ap",),
        _w("Find d for 10, 6, 2, -2", ["d = 6 - 10 = -4"], "Always subtract previous from next.", "हमेशा अगले में से पिछला घटाएँ।"),
        _f("Find d for -5, -2, 1, 4", ["d = -2 - (-5)"], "Value of d:", "d का मान:", "3"),
        ("Find d for the AP: 5, 8, 11, 14", "AP 5, 8, 11, 14 का सार्व अंतर d निकालें", "8 - 5", "3", ("a2 - a1.", "8 - 5", "3")),
        ("Find d for the AP: 12, 7, 2, -3", "AP 12, 7, 2, -3 का सार्व अंतर d निकालें", "7 - 12", "-5", ("7 - 12 is negative.", "-5", "-5")),
        ("Find a + d for the AP: 4, 10, 16, ...", "AP 4, 10, 16, ... के लिए a + d निकालें", "4 + 6", "10", ("a = 4, d = 6.", "a + d is the 2nd term!", "10")),
    ),
    _mk(
        "S3", 7, "nth Term of an AP: a_n = a + (n - 1)d", "समांतर श्रेणी का nवाँ पद",
        "Compute any nth term or find n using a_n = a + (n - 1)d.",
        "a_n = a + (n - 1)d से कोई भी nवाँ पद या पदों की संख्या n निकालें।",
        ("S2", "L1"), ("N14",),
        "Notice (n - 1), NOT n! The 1st term has 0 steps of d; the 10th term has 9 steps of d.",
        "सूत्र में (n - 1) होता है, n नहीं! 10वें पद में d के 9 कदम होते हैं।",
        ("ap",),
        _w("Find 10th term of 2, 5, 8, ...", ["a=2, d=3, n=10", "a_10 = 2 + 9(3) = 29"], "Use (10 - 1) = 9, not 10.", "10 नहीं, (10-1)=9 से गुणा करें।"),
        _f("Find 8th term of 3, 7, 11, ...", ["a=3, d=4, n=8", "3 + 7(4)"], "8th term:", "8वाँ पद:", "31"),
        ("Find the 10th term of AP: 3, 5, 7, ...", "AP 3, 5, 7, ... का 10वाँ पद निकालें", "3 + 9*2", "21", ("a=3, d=2, n-1=9.", "3 + 18", "21")),
        ("Find the 6th term of AP: 20, 17, 14, ...", "AP 20, 17, 14, ... का 6वाँ पद निकालें", "20 + 5*(-3)", "5", ("a=20, d=-3, n-1=5.", "20 - 15", "5")),
        ("Which term of 5, 10, 15, ... is 50?", "5, 10, 15, ... का कौन-सा पद 50 है?", "5 + (n-1)*5 = 50", "10", ("5n = 50.", "n = 10", "10")),
    ),
    _mk(
        "S4", 7, "Sum of First n Terms: S_n", "प्रथम n पदों का योग S_n",
        "Use S_n = (n/2)[2a + (n-1)d] or (n/2)(a + l) accurately.",
        "S_n = (n/2)[2a + (n-1)d] या (n/2)(a + l) से योग निकालें।",
        ("S3",), ("N14", "N15"),
        "Use S_n = (n/2)(a + l) when first term a and last term l are known; otherwise (n/2)[2a + (n-1)d]. Don't confuse S_n (sum) with a_n (single term)!",
        "प्रथम व अंतिम पद ज्ञात हों तो (n/2)(a + l) लगाएँ; अन्यथा (n/2)[2a + (n-1)d]।",
        ("ap",),
        _w("Sum of first 10 terms of 1, 2, 3, ..., 10", ["S_10 = (10/2)(1 + 10) = 5 * 11 = 55"], "Shortcut with first and last term.", "प्रथम व अंतिम पद से त्वरित हल।"),
        _f("Sum of first 5 terms of 2, 4, 6, 8, 10", ["(5/2)(2 + 10) = (5/2)*12"], "Sum:", "योग:", "30"),
        ("Find sum of first 5 terms of AP: 2, 5, 8, 11, 14", "AP 2, 5, 8, 11, 14 के प्रथम 5 पदों का योग", "(5/2)*(2 + 14)", "40", ("a = 2, l = 14, n = 5.", "(5/2)*16", "40")),
        ("Find sum of first 10 natural numbers: 1+2+...+10", "प्रथम 10 प्राकृत संख्याओं का योग", "(10/2)*(1 + 10)", "55", ("5 * 11.", "55", "55")),
        ("Find S_4 for AP: a = 3, d = 4", "a = 3, d = 4 के लिए S_4 निकालें", "(4/2)*(2*3 + 3*4)", "36", ("2 * (6 + 12).", "2 * 18", "36")),
    ),
    _mk(
        "S5", 7, "AP Word Problems", "समांतर श्रेणी की शब्द समस्याएँ",
        "Model savings, rows, salaries, and instalments as APs.",
        "बचत, पंक्तियों, वेतन और किस्तों को समांतर श्रेणी में बदलकर हल करें।",
        ("S3", "S4"), ("N14", "N15"),
        "Extract a (starting value), d (constant change per step), and check whether the question asks for a specific step (a_n) or total accumulated (S_n).",
        "पता करें कि प्रश्न एक पद (a_n) पूछ रहा है या कुल योग (S_n)।",
        ("ap",),
        _w("Save 100 in week 1, +20 each week. How much saved IN week 6?", ["a=100, d=20, n=6 -> a_6 = 100 + 5(20) = 200"], "Single week -> a_n.", "एक सप्ताह की बचत -> a_n।"),
        _f("Same savings (100, +20/wk). TOTAL saved in 3 weeks?", ["100 + 120 + 140"], "Total saved:", "कुल बचत:", "360"),
        ("A plant is 10 cm tall and grows 3 cm/week. Height after 5 weeks (week 6)?", "पौधा 10 सेमी का है और प्रति सप्ताह 3 सेमी बढ़ता है। 5 सप्ताह बाद ऊँचाई?", "10 + 5*3", "25", ("a = 10, d = 3, 5 growths.", "10 + 15", "25")),
        ("Rows have 20, 22, 24, ... seats. Seats in row 6?", "पंक्तियों में 20, 22, 24, ... सीटें हैं। 6वीं पंक्ति में सीटें?", "20 + 5*2", "30", ("a=20, d=2, n=6.", "20 + 10", "30")),
        ("Total seats in the first 3 rows (20, 22, 24)?", "प्रथम 3 पंक्तियों (20, 22, 24) में कुल सीटें?", "20 + 22 + 24", "66", ("Use S_3 = (3/2)(20+24).", "66", "66")),
    ),
    _mk(
        "S6", 7, "GP & Recursive Sequences (Verify)", "गुणोत्तर व पुनरावर्ती श्रेणी (Verify)",
        "Extend geometric progressions (constant ratio r) where required by syllabus.",
        "जहाँ पाठ्यक्रम में हो वहाँ गुणोत्तर श्रेणी (समान अनुपात r) आगे बढ़ाएँ।",
        ("F4", "S1"), ("N14",),
        "Note: Check board syllabus (verify — mainly ICSE/optional). In a GP, each term is multiplied by a constant ratio r, not added by d.",
        "नोट: पाठ्यक्रम जाँचें (verify)। गुणोत्तर श्रेणी में हर पद समान अनुपात r से गुणा होता है।",
        ("ap",),
        _w("Next term of GP 3, 6, 12, 24, ...", ["Ratio r = 6/3 = 2", "24 * 2 = 48"], "Multiply by r, don't add.", "जोड़ें नहीं, r से गुणा करें।"),
        _f("Find common ratio r of 2, 6, 18, 54", ["r = 6 / 2"], "Ratio r:", "अनुपात r:", "3"),
        ("Find next term of GP: 2, 6, 18, ...", "GP 2, 6, 18, ... का अगला पद", "18 * 3", "54", ("Ratio r = 3.", "18 * 3", "54")),
        ("Find 4th term of GP: 5, 10, 20, ...", "GP 5, 10, 20, ... का 4था पद", "20 * 2", "40", ("r = 2.", "20 * 2", "40")),
        ("If a_1 = 2 and a_(n+1) = 2*a_n + 1, find a_3", "यदि a_1 = 2 और a_(n+1) = 2*a_n + 1, तो a_3?", "2*(2*2+1)+1", "11", ("a_2 = 2(2)+1 = 5.", "a_3 = 2(5)+1", "11")),
        verify_syllabus=True,
    ),

    # ---------------- UNIT 8: MIXED MASTERY (M1-M4) ----------------
    _mk(
        "M1", 8, "Interleaved Mixed Practice", "मिश्रित अंतर-अध्याय अभ्यास",
        "Identify the right method across expressions, identities, linear, and quadratics.",
        "व्यंजक, सर्वसमिका, रैखिक और द्विघात के बीच सही विधि चुनें।",
        ("I3", "FA5", "L2", "Q2"), ("B3", "B5", "B10", "N5"),
        "Mixed practice trains method selection: ask yourself first — am I expanding, factoring, or solving an equation?",
        "मिश्रित अभ्यास में पहले पहचानें: क्या हमें विस्तार करना है, गुणनखंड करना है या समीकरण हल करना है?",
        ("identity", "factorisation", "linear_eq"),
        _w("Distinguish (x+3)^2 vs (x+3)^2 = 16", ["First is an expression -> x^2+6x+9", "Second is an equation -> x=1 or x=-7"], "Expressions simplify; equations solve for x.", "व्यंजक सरल होते हैं; समीकरण हल होते हैं।"),
        _f("Factorise 4x^2 - 1", ["(2x)^2 - 1^2"], "Factored form:", "गुणनखंड रूप:", "(2x - 1)*(2x + 1)"),
        ("Expand: (x - 5)^2", "विस्तार करें: (x - 5)^2", "(x - 5)^2", "x^2 - 10x + 25", ("Square of a difference.", "x^2 - 10x + 25", "x^2 - 10x + 25")),
        ("Factorise: x^2 + 6x + 8", "गुणनखंड करें: x^2 + 6x + 8", "x^2 + 6x + 8", "(x + 2)*(x + 4)", ("Sum 6, product 8.", "(x+2)(x+4)", "(x + 2)*(x + 4)")),
        ("Solve: 2(x + 3) = 14", "हल करें: 2(x + 3) = 14", "2*(x + 3) = 14", "4", ("x + 3 = 7.", "x = 4", "4")),
        is_mastery_set=True,
    ),
    _mk(
        "M2", 8, "Case-Based Multi-Step Problems", "केस-आधारित बहु-चरणीय प्रश्न",
        "Connect algebra equations, area/AP models, and interpretation in one scenario.",
        "एक ही परिदृश्य में समीकरण, क्षेत्रफल/AP और व्याख्या जोड़ें।",
        ("P5", "Q6", "S5"), ("N8", "N11", "N15"),
        "Read the full case once, break it into sub-questions (a, b, c), and reuse your solved value cleanly.",
        "पूरे केस को पढ़ें, उप-प्रश्नों में बाँटें और प्राप्त मान आगे उपयोग करें।",
        ("ap", "linear_eq"),
        _w("Park path width w around 10x8 lawn gives area 120", ["(10+2w)(8+2w)=120"], "Expand carefully and solve quadratic.", "सावधानी से विस्तार कर द्विघात हल करें।"),
        _f("Ticket Rs 50 adult, Rs 30 child. 2 adults + c children = 190", ["100 + 30c = 190 -> 30c = 90"], "Number of children:", "बच्चों की संख्या:", "3"),
        ("A stall charges Rs 100 base + Rs 25 per item. Total Rs 225 means how many items?", "स्टॉल शुल्क 100 + 25 प्रति वस्तु। कुल 225 में कितनी वस्तुएँ?", "100 + 25x = 225", "5", ("25x = 125.", "x = 5", "5")),
        ("Seats in 4 rows form an AP: 12, 15, 18, 21. Total seats?", "4 पंक्तियों की सीटें 12, 15, 18, 21 हैं। कुल सीटें?", "12 + 15 + 18 + 21", "66", ("(4/2)*(12+21).", "66", "66")),
        ("A square garden of side x has area 49 m^2. Find x.", "वर्ग बगीचे का क्षेत्रफल 49 मी^2 है। भुजा x निकालें।", "x^2 = 49", "7", ("x > 0.", "7", "7")),
        is_mastery_set=True,
    ),
    _mk(
        "M3", 8, "Board-Style Practice Set", "बोर्ड-शैली अभ्यास सेट",
        "Solve mixed 1-, 2-, and 3-mark algebra questions accurately.",
        "1, 2 और 3 अंकों के मिश्रित बीजगणित प्रश्न सटीकता से हल करें।",
        ("M1", "Q4", "S4"), ("B3", "B10", "N10", "N14"),
        "Write clear line-by-line steps so every step is verifiable and no sign is dropped.",
        "स्पष्ट चरण-दर-चरण लिखें ताकि कोई चिह्न न छूटे।",
        ("discriminant", "ap"),
        _w("Find discriminant of 3x^2 - 2x - 1 = 0", ["D = (-2)^2 - 4(3)(-1) = 4 + 12 = 16"], "Double negative -4(3)(-1) = +12.", "-4(3)(-1) = +12।"),
        _f("Find 7th term of AP: 4, 9, 14, ...", ["a=4, d=5 -> 4 + 6(5)"], "7th term:", "7वाँ पद:", "34"),
        ("Find discriminant D of 2x^2 - 5x + 3 = 0", "2x^2 - 5x + 3 = 0 का विविक्तकर D निकालें", "(-5)^2 - 4*2*3", "1", ("25 - 24.", "1", "1")),
        ("Solve: 3x + 2y = 12 and x = 2. Find y.", "हल करें: 3x + 2y = 12 और x = 2। y निकालें।", "3*2 + 2y = 12", "3", ("6 + 2y = 12 -> 2y = 6.", "y = 3", "3")),
        ("Find sum of first 6 terms of AP: 2, 4, 6, ...", "AP 2, 4, 6, ... के प्रथम 6 पदों का योग", "(6/2)*(2*2 + 5*2)", "42", ("3 * (4 + 10).", "42", "42")),
        is_mastery_set=True,
    ),
    _mk(
        "M4", 8, "Error-Analysis Mastery Challenges", "त्रुटि-विश्लेषण दक्षता चुनौतियाँ",
        "Spot subtle algebra bugs in worked solutions and write the repaired line.",
        "हल किए गए उदाहरणों में सूक्ष्म बीजीय त्रुटि पहचानें और सही पंक्ति लिखें।",
        ("M1", "Q8"), ("B2", "B3", "N3", "N11"),
        "Think like a verifier: check signs, middle terms, zero roots, and denominator cancellations on every line!",
        "जाँचकर्ता की तरह सोचें: हर पंक्ति में चिह्न, मध्य पद, शून्य मूल और हर जाँचें।",
        ("identity", "factorisation"),
        _w("Buggy line: (x - 3)^2 = x^2 - 9", ["Missing -6x and +9 sign error!", "Correct: x^2 - 6x + 9"], "Write the full repaired expression.", "सही पूर्ण व्यंजक लिखें।"),
        _f("Buggy line: (2x + 4)/2 = x + 4", ["Divide BOTH terms by 2: x + 2"], "Corrected expression:", "सही व्यंजक:", "x + 2"),
        ("Fix the buggy expansion: (x + 5)^2 = x^2 + 25", "त्रुटि सुधारें: (x + 5)^2 = x^2 + 25", "(x + 5)^2", "x^2 + 10x + 25", ("Add the 2ab middle term.", "2*x*5 = 10x.", "x^2 + 10x + 25")),
        ("Fix the buggy simplification: (3x + 6)/3 = x + 6", "त्रुटि सुधारें: (3x + 6)/3 = x + 6", "(3x + 6)/3", "x + 2", ("Divide 6 by 3 as well.", "x + 2", "x + 2")),
        ("Fix the buggy equation step: 2x - 4 = 10 -> 2x = 6", "त्रुटि सुधारें: 2x - 4 = 10 -> 2x = 6 (x निकालें)", "2x - 4 = 10", "7", ("Transpose -4 as +4: 2x = 14.", "x = 7", "7")),
        is_mastery_set=True,
    ),
)

COURSE_SKILL_BY_CODE: dict[str, CourseSkill] = {s.code: s for s in COURSE_SKILLS}
CORE_SKILLS_COUNT = sum(1 for s in COURSE_SKILLS if not s.is_mastery_set)  # 49
MASTERY_SETS_COUNT = sum(1 for s in COURSE_SKILLS if s.is_mastery_set)   # 4


def validate_course_acyclic() -> bool:
    """Verify all prerequisites exist and form a DAG (no cycles)."""
    visiting: set[str] = set()
    visited: set[str] = set()

    def dfs(code: str) -> None:
        if code in visited:
            return
        if code in visiting:
            raise ValueError(f"Cycle detected in course prerequisites involving {code}")
        skill = COURSE_SKILL_BY_CODE.get(code)
        if skill is None:
            raise ValueError(f"Unknown prerequisite skill code: {code}")
        visiting.add(code)
        for pre in skill.prerequisites:
            dfs(pre)
        visiting.remove(code)
        visited.add(code)

    for s in COURSE_SKILLS:
        dfs(s.code)
    return True


validate_course_acyclic()


PLACEMENT_ITEMS: tuple[dict[str, str], ...] = (
    {"id": "PL1", "skill": "F1", "prompt_en": "Compute: -8 - (-3)", "prompt_hi": "हल करें: -8 - (-3) (NEEDS REVIEW)", "expr": "-8 - (-3)", "expected": "-5"},
    {"id": "PL2", "skill": "F2", "prompt_en": "Compute: 1/2 + 1/4", "prompt_hi": "हल करें: 1/2 + 1/4 (NEEDS REVIEW)", "expr": "1/2 + 1/4", "expected": "3/4"},
    {"id": "PL3", "skill": "F3", "prompt_en": "Compute: 3 + 4 * 5", "prompt_hi": "हल करें: 3 + 4 * 5 (NEEDS REVIEW)", "expr": "3 + 4 * 5", "expected": "23"},
    {"id": "PL4", "skill": "F5", "prompt_en": "Evaluate x^2 + 1 when x = -4", "prompt_hi": "x = -4 पर x^2 + 1 का मान (NEEDS REVIEW)", "expr": "(-4)^2 + 1", "expected": "17"},
    {"id": "PL5", "skill": "E3", "prompt_en": "Expand: -2(x - 5)", "prompt_hi": "विस्तार करें: -2(x - 5) (NEEDS REVIEW)", "expr": "-2*(x - 5)", "expected": "-2x + 10"},
    {"id": "PL6", "skill": "L1", "prompt_en": "Solve: 5x - 3 = 2x + 9 (enter x)", "prompt_hi": "हल करें: 5x - 3 = 2x + 9 (NEEDS REVIEW)", "expr": "5x - 3 = 2x + 9", "expected": "4"},
)


def _normalize_ans(s: str) -> str:
    txt = s.strip()
    if "=" in txt and "," not in txt:
        # Take RHS when student writes "x = 4" for an equation answer "4"
        parts = txt.split("=")
        if len(parts) == 2 and parts[0].strip().lower() in {"x", "y", "k", "n", "d", "w", "s", "r", "ans"}:
            txt = parts[1].strip()
    return txt


def check_skill_answer(student_answer: str, expected_answer: str) -> bool:
    """Check whether student_answer matches expected_answer via SymPy or normalized root-set comparison."""
    sa = _normalize_ans(student_answer)
    ea = expected_answer.strip()
    if not sa:
        return False

    # Comma-separated root sets (e.g. "2, 3" vs "3, 2" or "x = 2, x = 3")
    if "," in ea:
        exp_parts = [_normalize_ans(p) for p in ea.split(",") if p.strip()]
        stu_parts = [_normalize_ans(p) for p in re.split(r"[,;]|or", sa) if p.strip()]
        if len(exp_parts) != len(stu_parts):
            return False
        matched = [False] * len(exp_parts)
        for sp_item in stu_parts:
            found = False
            p_sp = parse_step(sp_item)
            for idx, ep_item in enumerate(exp_parts):
                p_ep = parse_step(ep_item)
                eq_match = (p_sp is not None and p_ep is not None and steps_equivalent(p_sp, p_ep))
                if not matched[idx] and (sp_item.lower() == ep_item.lower() or eq_match):
                    matched[idx] = True
                    found = True
                    break
            if not found:
                return False
        return all(matched)

    if sa.lower() == ea.lower():
        return True

    # Handle simple word/integer/algebraic answers
    p_stu = parse_step(sa)
    p_exp = parse_step(ea)
    if p_stu is not None and p_exp is not None:
        return steps_equivalent(p_stu, p_exp)
    return False


def evaluate_placement(answers: dict[str, str]) -> dict[str, Any]:
    """Grade placement diagnostic and decide whether Unit 0 Foundations should be unlocked."""
    results: list[dict[str, Any]] = []
    failing: list[str] = []
    for item in PLACEMENT_ITEMS:
        pid = item["id"]
        skill = item["skill"]
        raw = answers.get(pid, "")
        ok = check_skill_answer(raw, item["expected"])
        results.append({"id": pid, "skill": skill, "correct": ok})
        if not ok:
            failing.append(skill)

    unlock_unit_0 = any(code.startswith("F") for code in failing)
    recommended = failing[0] if failing else "I1"
    return {
        "unlock_unit_0": unlock_unit_0,
        "failing_prerequisites": failing,
        "recommended_skill": recommended,
        "results": results,
        "score": sum(1 for r in results if r["correct"]),
        "total": len(PLACEMENT_ITEMS),
    }
