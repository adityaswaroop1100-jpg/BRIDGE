"""Milestone 2 spoken-math unit tests (30+ tests covering structure, Hindi, and dictation)."""

import pytest

from app.engine.spoken_math import spoken_to_math, to_spoken


def test_exact_prompt_example_square_of_sum():
    assert to_spoken("(x+2)^2") == "open bracket, x plus 2, close bracket, squared"


@pytest.mark.parametrize(
    "expr,expected_fragments",
    [
        ("x + 3", ["x", "plus", "3"]),
        ("x - 4", ["x", "minus", "4"]),
        ("2*x + 5", ["2 x", "plus", "5"]),
        ("(a + b)^2", ["open bracket", "a plus b", "close bracket", "squared"]),
        ("(x - 3)^3", ["open bracket", "x minus 3", "close bracket", "cubed"]),
        ("x^4", ["x", "to the power of", "4"]),
        ("-(a + b)", ["negative", "open bracket", "a plus b", "close bracket"]),
        ("5*x - (2*x + 4)", ["5 x", "minus", "open bracket", "2 x plus 4", "close bracket"]),
        ("3*(x + 4)", ["3", "open bracket", "x plus 4", "close bracket"]),
        ("(2*x)^2", ["open bracket", "2 x", "close bracket", "squared"]),
        ("2*x^2", ["2", "x", "squared"]),
        ("sqrt(a^2 + b^2)", ["square root of", "open bracket", "a squared plus b squared", "close bracket"]),
        ("sqrt(x)", ["square root of", "x"]),
        ("(4*x + 6)/2", ["open bracket", "4 x plus 6", "close bracket", "divided by", "2"]),
        ("1/2 + 1/3", ["1 over 2", "plus", "1 over 3"]),
        ("a/b + c/d", ["a over b", "plus", "c over d"]),
        ("3*x + 5 = 17", ["3 x plus 5", "equals", "17"]),
        ("(x - 2)*(x - 3) = 0", ["open bracket", "x minus 2", "close bracket", "equals", "0"]),
        ("(x - 2)*(x - 3) = 6", ["equals", "6"]),
        ("x = 2 or x = 3", ["x equals 2", "or", "x equals 3"]),
        ("x = -2 or x = -3", ["negative 2", "or", "negative 3"]),
        ("x = (-5 +- 1)/2", ["plus or minus"]),
        ("(-a)*(-b)", ["negative a", "negative b"]),
        ("x^2 * x^3", ["x squared", "times", "x cubed"]),
        ("a^2 + 2*a*b + b^2", ["a squared", "plus", "b squared"]),
        ("1/x", ["1 over x"]),
        ("1/(x + 1)", ["1 divided by", "open bracket", "x plus 1", "close bracket"]),
        ("-7", ["negative 7"]),
        ("0", ["0"]),
    ],
)
def test_to_spoken_english_variants(expr: str, expected_fragments: list[str]):
    spoken = to_spoken(expr, lang="en")
    for frag in expected_fragments:
        assert frag in spoken, f"Expected '{frag}' in '{spoken}' for '{expr}'"


@pytest.mark.parametrize(
    "expr,expected_fragments",
    [
        ("(x+2)^2", ["कोष्ठक शुरू", "x धन 2", "कोष्ठक बंद", "का वर्ग"]),
        ("3*x + 5 = 17", ["3 x धन 5", "बराबर", "17"]),
        ("sqrt(a^2 + b^2)", ["का वर्गमूल", "कोष्ठक शुरू", "कोष्ठक बंद"]),
        ("1/2 + 1/3", ["1 बटा 2", "धन", "1 बटा 3"]),
        ("x = 2 or x = 3", ["x बराबर 2", "या", "x बराबर 3"]),
    ],
)
def test_to_spoken_hindi_variants(expr: str, expected_fragments: list[str]):
    spoken = to_spoken(expr, lang="hi")
    for frag in expected_fragments:
        assert frag in spoken, f"Expected '{frag}' in '{spoken}' for '{expr}'"


@pytest.mark.parametrize(
    "dictated,expected_substring",
    [
        ("open bracket x plus 2 close bracket squared", "(x + 2)^2"),
        ("three x plus five equals seventeen", "3 x + 5 = 17"),
        ("square root of a squared plus b squared", "sqrt(a^2 + b^2)"),
        ("कोष्ठक शुरू x धन तीन कोष्ठक बंद बराबर पाँच", "(x + 3) = 5"),
    ],
)
def test_spoken_to_math_dictation_normalization(dictated: str, expected_substring: str):
    normalized = spoken_to_math(dictated)
    assert expected_substring in normalized
