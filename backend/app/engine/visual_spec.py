"""VisualSpec schema, validators, grounded explainer, and V1 reference spec for BRIDGE Visual Science Lab (CBSE Class 10, 086)."""

from __future__ import annotations

import re
from typing import Any, Literal

from pydantic import BaseModel, Field, model_validator


class VisualAnchor(BaseModel):
    x: float = Field(ge=0.0, le=1000.0)
    y: float = Field(ge=0.0, le=1000.0)


class VisualParameter(BaseModel):
    id: str = Field(min_length=1, max_length=64, pattern=r"^[a-zA-Z0-9_-]+$")
    label_en: str = Field(min_length=1, max_length=120)
    label_hi: str = Field(min_length=1, max_length=160)
    unit: str = Field(min_length=1, max_length=32)
    min_value: float
    max_value: float
    step: float = Field(gt=0.0)
    default_value: float

    @model_validator(mode="after")
    def _validate_range(self) -> "VisualParameter":
        if self.min_value >= self.max_value:
            raise ValueError(f"Parameter '{self.id}': min_value ({self.min_value}) must be < max_value ({self.max_value}).")
        if not (self.min_value <= self.default_value <= self.max_value):
            raise ValueError(
                f"Parameter '{self.id}': default_value ({self.default_value}) must be within [{self.min_value}, {self.max_value}]."
            )
        return self


class VisualPart(BaseModel):
    id: str = Field(min_length=1, max_length=64, pattern=r"^[a-zA-Z0-9_-]+$")
    label_en: str = Field(min_length=1, max_length=120)
    label_hi: str = Field(min_length=1, max_length=160)
    description_en: str = Field(min_length=1, max_length=600)
    description_hi: str = Field(min_length=1, max_length=800)
    anchor: VisualAnchor


class VisualStep(BaseModel):
    id: str = Field(min_length=1, max_length=64)
    order: int = Field(ge=1)
    title_en: str = Field(min_length=1, max_length=140)
    title_hi: str = Field(min_length=1, max_length=180)
    narration_en: str = Field(min_length=1, max_length=800)
    narration_hi: str = Field(min_length=1, max_length=1000)
    highlight_part_ids: list[str] = Field(default_factory=list)


class VisualCheck(BaseModel):
    id: str = Field(min_length=1, max_length=64)
    prompt_en: str = Field(min_length=1, max_length=400)
    prompt_hi: str = Field(min_length=1, max_length=500)
    expected_answer: str = Field(min_length=1, max_length=120)
    tolerance: float = Field(ge=0.0, default=0.05)
    unit: str = Field(default="")
    hint_en: str = Field(min_length=1, max_length=300)
    hint_hi: str = Field(min_length=1, max_length=400)


class VisualMisconception(BaseModel):
    id: str = Field(min_length=1, max_length=64)
    statement_en: str = Field(min_length=1, max_length=300)
    statement_hi: str = Field(min_length=1, max_length=400)
    model_key: str = Field(min_length=1, max_length=64)
    source: str = Field(min_length=1, max_length=200)
    reviewer: str = Field(default="")


class VisualSpec(BaseModel):
    id: str = Field(min_length=2, max_length=64, pattern=r"^[a-z0-9][a-z0-9_-]*$")
    type: Literal["computed", "curated"]
    chapter_code: str = Field(min_length=2, max_length=40)
    title_en: str = Field(min_length=1, max_length=160)
    title_hi: str = Field(min_length=1, max_length=200)
    short_desc_en: str = Field(min_length=10, max_length=300)
    short_desc_hi: str = Field(min_length=10, max_length=400)
    long_desc_en: str = Field(min_length=20, max_length=1600)
    long_desc_hi: str = Field(min_length=20, max_length=2000)
    parameters: list[VisualParameter] = Field(default_factory=list)
    parts: list[VisualPart] = Field(min_length=1)
    steps: list[VisualStep] = Field(min_length=1)
    checks: list[VisualCheck] = Field(default_factory=list)
    misconceptions: list[VisualMisconception] = Field(default_factory=list)
    source: str = Field(min_length=1, max_length=200)
    licence: str = Field(min_length=1, max_length=64, default="pending_check")
    status: Literal["draft", "reviewed", "live"] = "draft"
    reviewed_by: str | None = None
    has_unit_tests: bool = False


def validate_visual_spec(spec: VisualSpec, *, target_status: str | None = None) -> list[str]:
    """Validate bilingual completeness, parameter ranges, unique part IDs, and publish gates."""
    errors: list[str] = []
    check_status = target_status or spec.status

    if not spec.title_en.strip() or not spec.title_hi.strip():
        errors.append("Both title_en and title_hi are required.")
    if not spec.short_desc_en.strip() or not spec.short_desc_hi.strip():
        errors.append("Both short_desc_en and short_desc_hi are required.")
    if not spec.long_desc_en.strip() or not spec.long_desc_hi.strip():
        errors.append("Both long_desc_en and long_desc_hi are required.")
    if spec.long_desc_en.strip() == spec.short_desc_en.strip():
        errors.append("long_desc_en must provide more detail than short_desc_en.")

    seen_param_ids: set[str] = set()
    for p in spec.parameters:
        if p.id in seen_param_ids:
            errors.append(f"Duplicate parameter id '{p.id}'.")
        seen_param_ids.add(p.id)
        if not p.label_en.strip() or not p.label_hi.strip():
            errors.append(f"Parameter '{p.id}' must have both label_en and label_hi.")

    part_ids: set[str] = set()
    for part in spec.parts:
        if part.id in part_ids:
            errors.append(f"Duplicate part id '{part.id}'.")
        part_ids.add(part.id)
        if not part.label_en.strip() or not part.label_hi.strip():
            errors.append(f"Part '{part.id}' must have both label_en and label_hi.")
        if not part.description_en.strip() or not part.description_hi.strip():
            errors.append(f"Part '{part.id}' must have both description_en and description_hi.")

    for st in spec.steps:
        if not st.narration_en.strip() or not st.narration_hi.strip():
            errors.append(f"Step '{st.id}' must have both narration_en and narration_hi.")
        unknown_refs = [pid for pid in st.highlight_part_ids if pid not in part_ids]
        if unknown_refs:
            errors.append(f"Step '{st.id}' references unknown part id(s): {', '.join(unknown_refs)}.")

    if check_status in ("reviewed", "live"):
        if not spec.has_unit_tests:
            errors.append("Visual cannot be marked reviewed or live without unit tests (has_unit_tests=True).")
        if not (spec.reviewed_by and spec.reviewed_by.strip()):
            errors.append("A named science-teacher reviewer (reviewed_by) is required before review/live.")

    if check_status == "live":
        if not spec.source.strip() or spec.licence.strip().lower() in ("", "pending_check", "restricted"):
            errors.append("Approved source and non-pending licence are required before going live.")

    return errors


_EXPLAIN_STOPWORDS = {
    "the", "is", "are", "was", "in", "on", "at", "to", "of", "for", "and", "or",
    "me", "my", "this", "that", "what", "tell", "about", "explain", "how", "why",
    "does", "do", "can", "you", "it", "with", "from", "by", "as", "an",
    "क्या", "है", "हैं", "में", "पर", "को", "का", "की", "के", "और", "यह", "बताएं",
}


def explain_visual_question(spec: VisualSpec, question: str, lang: str = "en") -> dict[str, Any]:
    """Answer questions strictly from the active VisualSpec; refuse anything outside the diagram."""
    q = question.strip().lower()
    if not q:
        return {
            "in_diagram": False,
            "answer": "यह इस आरेख में नहीं है। (NEEDS REVIEW)" if lang == "hi" else "It is not in this diagram.",
            "matched_part_ids": [],
        }

    tokens = [
        tok
        for tok in re.findall(r"[a-z0-9\u0900-\u097f]+", q)
        if len(tok) >= 3 and tok not in _EXPLAIN_STOPWORDS
    ]
    matched_parts: list[VisualPart] = []
    for part in spec.parts:
        haystack = f"{part.id} {part.label_en} {part.label_hi} {part.description_en} {part.description_hi}".lower()
        hay_words = set(re.findall(r"[a-z0-9\u0900-\u097f]+", haystack))
        if any(tok in hay_words for tok in tokens):
            matched_parts.append(part)

    if matched_parts:
        lines = [
            f"{p.label_hi}: {p.description_hi}" if lang == "hi" else f"{p.label_en}: {p.description_en}"
            for p in matched_parts[:3]
        ]
        return {
            "in_diagram": True,
            "answer": " ".join(lines),
            "matched_part_ids": [p.id for p in matched_parts[:3]],
        }

    matched_params = []
    for p in spec.parameters:
        p_words = set(re.findall(r"[a-z0-9\u0900-\u097f]+", f"{p.id} {p.label_en} {p.label_hi} {p.unit}".lower()))
        if any(tok in p_words for tok in tokens):
            matched_params.append(p)
    if matched_params:
        desc = (
            ", ".join(f"{p.label_hi} ({p.min_value}–{p.max_value} {p.unit})" for p in matched_params)
            if lang == "hi"
            else ", ".join(f"{p.label_en} ({p.min_value}–{p.max_value} {p.unit})" for p in matched_params)
        )
        return {
            "in_diagram": True,
            "answer": desc,
            "matched_part_ids": [],
        }

    if any(phrase in q for phrase in ("what is this diagram", "diagram overview", "summary of this", "यह आरेख क्या है")):
        return {
            "in_diagram": True,
            "answer": spec.long_desc_hi if lang == "hi" else spec.long_desc_en,
            "matched_part_ids": [],
        }

    return {
        "in_diagram": False,
        "answer": "यह इस आरेख में नहीं है। (NEEDS REVIEW)" if lang == "hi" else "It is not in this diagram.",
        "matched_part_ids": [],
    }


def compute_v1_reference_balance(left_mass_g: float, left_arm_cm: float, right_arm_cm: float) -> dict[str, float]:
    """Exact rotational equilibrium reference calculation for the V1 framework demo visual."""
    left_torque = round(left_mass_g * left_arm_cm, 3)
    right_mass_g = round(left_torque / max(right_arm_cm, 1.0), 3)
    return {
        "left_torque_g_cm": left_torque,
        "required_right_mass_g": right_mass_g,
    }


V1_REFERENCE_VISUAL_SPEC = VisualSpec(
    id="v1-beam-balance-ref",
    type="computed",
    chapter_code="086-V1-REF",
    title_en="Balanced Beam & Torque Sandbox (Framework Reference)",
    title_hi="संतुलित दंड और बल आघूर्ण संदर्भ (NEEDS REVIEW)",
    short_desc_en="Interactive computed beam balance demonstrating the BRIDGE VisualSpec framework.",
    short_desc_hi="BRIDGE VisualSpec ढाँचे को दिखाने वाला संगणित दंड संतुलन आरेख। (NEEDS REVIEW)",
    long_desc_en=(
        "This V1 framework reference visual computes exact rotational equilibrium (m1 * d1 = m2 * d2) "
        "using a color-blind-safe SVG stage, keyboard-navigable parts list, reduced-motion step player, "
        "and bilingual narration transcript."
    ),
    long_desc_hi=(
        "यह V1 संदर्भ आरेख सटीक घूर्णन संतुलन (m1 * d1 = m2 * d2) की गणना करता है और कीबोर्ड-सुलभ भाग, "
        "स्टेप प्लेयर और द्विभाषी प्रतिलेख प्रदान करता है। (NEEDS REVIEW)"
    ),
    parameters=[
        VisualParameter(
            id="left_mass_g",
            label_en="Left Mass",
            label_hi="बायाँ द्रव्यमान (NEEDS REVIEW)",
            unit="g",
            min_value=10.0,
            max_value=100.0,
            step=5.0,
            default_value=40.0,
        ),
        VisualParameter(
            id="left_arm_cm",
            label_en="Left Distance from Fulcrum",
            label_hi="आलंब से बाईं दूरी (NEEDS REVIEW)",
            unit="cm",
            min_value=5.0,
            max_value=25.0,
            step=1.0,
            default_value=15.0,
        ),
        VisualParameter(
            id="right_arm_cm",
            label_en="Right Distance from Fulcrum",
            label_hi="आलंब से दाईं दूरी (NEEDS REVIEW)",
            unit="cm",
            min_value=5.0,
            max_value=25.0,
            step=1.0,
            default_value=20.0,
        ),
    ],
    parts=[
        VisualPart(
            id="fulcrum",
            label_en="Central Fulcrum",
            label_hi="केंद्रीय आलंब (NEEDS REVIEW)",
            description_en="The fixed pivot point supporting the beam at 0 cm.",
            description_hi="वह स्थिर आधार बिंदु जो दंड को 0 सेमी पर सहारा देता है। (NEEDS REVIEW)",
            anchor=VisualAnchor(x=500.0, y=260.0),
        ),
        VisualPart(
            id="left_weight",
            label_en="Left Load (m1)",
            label_hi="बायाँ भार m1 (NEEDS REVIEW)",
            description_en="Adjustable load hanging at distance d1 on the left arm.",
            description_hi="बाईं भुजा पर d1 दूरी पर लटका समायोज्य भार। (NEEDS REVIEW)",
            anchor=VisualAnchor(x=240.0, y=200.0),
        ),
        VisualPart(
            id="right_weight",
            label_en="Balancing Load (m2)",
            label_hi="संतुलन भार m2 (NEEDS REVIEW)",
            description_en="Computed balancing mass m2 = (m1 * d1) / d2 on the right arm.",
            description_hi="दाईं भुजा पर संगणित संतुलन द्रव्यमान m2 = (m1 * d1) / d2। (NEEDS REVIEW)",
            anchor=VisualAnchor(x=780.0, y=200.0),
        ),
    ],
    steps=[
        VisualStep(
            id="step-1",
            order=1,
            title_en="Identify the Fulcrum",
            title_hi="आलंब की पहचान करें (NEEDS REVIEW)",
            narration_en="All distances d1 and d2 are measured from the central fulcrum at 0 cm.",
            narration_hi="सभी दूरियाँ d1 और d2 केंद्रीय आलंब (0 सेमी) से मापी जाती हैं। (NEEDS REVIEW)",
            highlight_part_ids=["fulcrum"],
        ),
        VisualStep(
            id="step-2",
            order=2,
            title_en="Compute Left Turning Effect",
            title_hi="बाएँ बल आघूर्ण की गणना (NEEDS REVIEW)",
            narration_en="Multiply Left Mass (m1) by Left Distance (d1) to get the anticlockwise moment.",
            narration_hi="वामावर्त आघूर्ण के लिए बाएँ द्रव्यमान (m1) को दूरी (d1) से गुणा करें। (NEEDS REVIEW)",
            highlight_part_ids=["left_weight"],
        ),
        VisualStep(
            id="step-3",
            order=3,
            title_en="Balance on the Right Arm",
            title_hi="दाईं भुजा पर संतुलन (NEEDS REVIEW)",
            narration_en="Divide the left moment by d2 to find the exact balancing mass m2.",
            narration_hi="संतुलन द्रव्यमान m2 पाने के लिए बाएँ आघूर्ण को d2 से भाग दें। (NEEDS REVIEW)",
            highlight_part_ids=["right_weight"],
        ),
    ],
    checks=[
        VisualCheck(
            id="chk-1",
            prompt_en="If m1 = 40 g at d1 = 15 cm, what mass m2 balances it at d2 = 20 cm?",
            prompt_hi="यदि m1 = 40 g, d1 = 15 cm है, तो d2 = 20 cm पर कितना m2 संतुलन बनाएगा? (NEEDS REVIEW)",
            expected_answer="30",
            tolerance=0.05,
            unit="g",
            hint_en="Compute (40 * 15) / 20.",
            hint_hi="(40 * 15) / 20 की गणना करें। (NEEDS REVIEW)",
        )
    ],
    misconceptions=[
        VisualMisconception(
            id="misc-equal-mass",
            statement_en="Equal masses always balance regardless of distance from the fulcrum.",
            statement_hi="दूरी चाहे जो हो, बराबर द्रव्यमान हमेशा संतुलन में रहते हैं। (NEEDS REVIEW)",
            model_key="equal_mass_ignores_distance",
            source="Original BRIDGE V1 reference model",
            reviewer="",
        )
    ],
    source="Original BRIDGE SVG & formula m1*d1 = m2*d2 (V1 framework reference)",
    licence="pending_check",
    status="draft",
    reviewed_by=None,
    has_unit_tests=True,
)
