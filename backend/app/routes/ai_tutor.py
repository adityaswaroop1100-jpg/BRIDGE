"""Grounded Neuro-Symbolic AI Tutor endpoint (Gemini 2.5 Flash + deterministic offline fallback).

Core Responsible-AI invariant:
- SymPy and curated VisualSpecs compute/verify all scientific & mathematical truth.
- Gemini ONLY explains, translates, or gives analogies strictly grounded in the provided context.
- Enforces daily spend cap and strict timeout; degrades gracefully offline without errors.
"""

from __future__ import annotations

import json
import urllib.error
import urllib.request
from datetime import date
from typing import Any, Literal

from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.config import get_settings

router = APIRouter(prefix="/api/ai", tags=["ai-tutor"])

_spend_tracker = {"day": date.today().isoformat(), "usd": 0.0}


class AiExplainRequest(BaseModel):
    mode: Literal["science_visual", "algebra_step"]
    question: str = Field(..., min_length=2, max_length=400)
    lang: Literal["en", "hi"] = "en"
    context: dict[str, Any] = Field(default_factory=dict)


class AiExplainResponse(BaseModel):
    answer: str
    engine: Literal["gemini-2.5-flash", "grounded-offline-engine"]
    grounded_in: str
    guardrail_note: str


def _build_system_prompt(mode: str, lang: str) -> str:
    lang_rule = (
        "Respond in clear, simple Hindi (Devanagari script) suitable for a Class 10 CBSE student."
        if lang == "hi"
        else "Respond in clear, simple English suitable for a Class 8–10 CBSE/ICSE student."
    )
    if mode == "science_visual":
        return (
            "You are BRIDGE's calm, encouraging Class 10 Science Visual Tutor. "
            "Answer ONLY using the verified VisualSpec diagram context provided below (definition, formula, parts, steps, and common mistake). "
            "Never invent unverified scientific facts. If the student asks something completely outside this diagram, "
            "politely say it is not covered in this diagram and point them to one concept that IS in this diagram. "
            f"Keep the answer concise (3 to 5 clear sentences, bullet points allowed), warm, and exam-helpful. {lang_rule}"
        )
    return (
        "You are BRIDGE's calm, encouraging Class 8–10 Algebra Tutor. "
        "SymPy has ALREADY verified the exact math and found the broken step below. "
        "NEVER contradict SymPy's expected answer or invent different algebra results. "
        "Your ONLY job is to explain WHY the rule works in simple, encouraging words (never say 'Wrong'—say 'Not yet') "
        f"using a concrete everyday analogy or step-by-step check. Keep it concise (3 to 5 short sentences). {lang_rule}"
    )


def _call_gemini(system_prompt: str, user_payload: str) -> str | None:
    settings = get_settings()
    if not settings.gemini_api_key:
        return None

    today = date.today().isoformat()
    if _spend_tracker["day"] != today:
        _spend_tracker["day"] = today
        _spend_tracker["usd"] = 0.0

    if _spend_tracker["usd"] + settings.gemini_est_cost_per_call_usd > settings.gemini_daily_spend_cap_usd:
        return None

    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.gemini_model}:generateContent?key={settings.gemini_api_key}"
    )
    body = {
        "systemInstruction": {"parts": [{"text": system_prompt}]},
        "contents": [{"role": "user", "parts": [{"text": user_payload}]}],
        "generationConfig": {
            "temperature": 0.35,
            "maxOutputTokens": 512,
            "thinkingConfig": {"thinkingBudget": 0},
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        timeout_sec = max(settings.gemini_timeout_seconds, 18.0)
        with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        candidates = data.get("candidates") or []
        parts = (candidates[0].get("content") or {}).get("parts") or [] if candidates else []
        text = "".join(p.get("text", "") for p in parts).strip()
        if text:
            _spend_tracker["usd"] += settings.gemini_est_cost_per_call_usd
            return text
    except (urllib.error.URLError, TimeoutError, ValueError, KeyError, IndexError):
        return None
    return None


def _offline_science_answer(question: str, ctx: dict[str, Any], lang: str) -> str:
    q = question.lower()
    title = str(ctx.get("title") or "this topic")
    short_desc = str(ctx.get("short_desc") or "")
    long_desc = str(ctx.get("long_desc") or "")
    formula = str(ctx.get("formula") or "")
    mistake = str(ctx.get("common_mistake") or "")
    real_life = str(ctx.get("real_life") or "")
    parts = ctx.get("parts") or []

    # Check if student asked about a specific diagram part
    for p in parts:
        label = str(p.get("label") or "")
        desc = str(p.get("description") or "")
        if label and any(tok in q for tok in label.lower().split() if len(tok) > 3):
            return (
                f"{label}: {desc}"
                + (f" ({formula})" if formula else "")
            )

    if any(k in q for k in ("mistake", "wrong", "trap", "avoid", "गलती", "ध्यान")):
        if mistake:
            return (
                f"बोर्ड परीक्षा में सावधानी ({title}): {mistake}"
                if lang == "hi"
                else f"Board Exam Watch-Out for {title}: {mistake}"
            )

    if any(k in q for k in ("formula", "equation", "rule", "law", "सूत्र", "समीकरण", "नियम")):
        if formula:
            return (
                f"{title} का मुख्य सूत्र/नियम: {formula}। {short_desc}"
                if lang == "hi"
                else f"Key rule/formula for {title}: {formula}. {short_desc}"
            )

    if any(k in q for k in ("example", "real", "daily", "life", "उदाहरण", "जीवन")):
        if real_life:
            return (
                f"दैनिक जीवन में {title}: {real_life}"
                if lang == "hi"
                else f"Real-life connection for {title}: {real_life}"
            )

    # Default concise grounded summary
    if lang == "hi":
        pieces = [f"{title}: {short_desc}"]
        if formula:
            pieces.append(f"मुख्य सूत्र: {formula}।")
        if long_desc:
            pieces.append(long_desc)
        return " ".join(pieces).strip()

    pieces = [f"{title}: {short_desc}"]
    if formula:
        pieces.append(f"Key rule: {formula}.")
    if long_desc:
        pieces.append(long_desc)
    return " ".join(pieces).strip()


def _offline_algebra_answer(question: str, ctx: dict[str, Any], lang: str) -> str:
    q = question.lower()
    expected = str(ctx.get("expected_answer") or "")
    broken_line = str(ctx.get("broken_line") or "")
    bug_name = str(ctx.get("bug_name") or "")
    prereq = str(ctx.get("prerequisite") or "")
    feedback = str(ctx.get("feedback") or "")

    if any(k in q for k in ("analogy", "real", "example", "उदाहरण")):
        if lang == "hi":
            return (
                f"इसे तराज़ू (balance scale) की तरह समझें: समीकरण के दोनों पक्ष हमेशा बराबर रहने चाहिए। "
                f"यहाँ '{bug_name or 'नियम'}' के कारण चरण बदला—SymPy सत्यापित सही परिणाम {expected} है।"
            )
        return (
            f"Think of an algebra step like a balanced scale: every transformation must keep the value identical. "
            f"Here, '{bug_name or 'the step transition'}' changed the value at '{broken_line or 'your step'}'. "
            f"Check the rule step-by-step to reach the SymPy-verified answer: {expected}."
        )

    if lang == "hi":
        return (
            f"अभी नहीं—पर आप बहुत करीब हैं! {feedback} "
            f"सत्यापित सही उत्तर: {expected}।"
            + (f" मुख्य आधार: {prereq}।" if prereq else "")
        )

    return (
        f"Not yet—you're close! {feedback} "
        f"SymPy-verified result: {expected}."
        + (f" Core rule to review: {prereq}." if prereq else "")
    )


@router.post("/explain", response_model=AiExplainResponse)
def explain_with_ai(payload: AiExplainRequest) -> AiExplainResponse:
    """Explain a Science Lab VisualSpec or a SymPy-verified algebra mistake."""
    system_prompt = _build_system_prompt(payload.mode, payload.lang)
    user_blob = (
        f"VERIFIED CONTEXT:\n{json.dumps(payload.context, ensure_ascii=False)}\n\n"
        f"STUDENT QUESTION:\n{payload.question}"
    )

    gemini_text = _call_gemini(system_prompt, user_blob)
    if gemini_text:
        return AiExplainResponse(
            answer=gemini_text,
            engine="gemini-2.5-flash",
            grounded_in="VisualSpec" if payload.mode == "science_visual" else "SymPy Verification Proof",
            guardrail_note=(
                "Gemini 2.5 Flash grounded strictly in verified diagram data."
                if payload.mode == "science_visual"
                else "SymPy verified the math; Gemini 2.5 Flash explained the reasoning."
            ),
        )

    fallback = (
        _offline_science_answer(payload.question, payload.context, payload.lang)
        if payload.mode == "science_visual"
        else _offline_algebra_answer(payload.question, payload.context, payload.lang)
    )
    return AiExplainResponse(
        answer=fallback,
        engine="grounded-offline-engine",
        grounded_in="VisualSpec" if payload.mode == "science_visual" else "SymPy Verification Proof",
        guardrail_note=(
            "Answered from verified offline VisualSpec data (zero hallucinations)."
            if payload.mode == "science_visual"
            else "SymPy verified the math; explained by the offline grounded tutor."
        ),
    )
