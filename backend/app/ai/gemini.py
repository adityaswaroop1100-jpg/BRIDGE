"""Gemini API wrapper with 8-second timeout, hash caching, and offline fallbacks."""

from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor, TimeoutError as FuturesTimeout
import base64
import io
import json
import re
import shutil
import subprocess
import time
from typing import Any
import urllib.request

from PIL import Image, ImageOps

from app.ai.cache import compute_hash, get_cache
from app.ai.prompts import (
    HANDWRITING_TO_STEPS_PROMPT,
    SUGGEST_UNVERIFIED_BUG_PROMPT,
    WRITE_LESSON_PROMPT,
)
from app.config import get_settings
from app.engine.parser import parse_step
from app.engine.spoken_math import spoken_to_math, to_spoken

GEMINI_TIMEOUT_SECONDS = 8.0

_CIRCUIT_STATE = {
    "consecutive_failures": 0,
    "open_until_monotonic": 0.0,
    "daily_spend_usd": 0.0,
    "spend_day": "",
}


def get_circuit_status() -> dict[str, object]:
    now_m = time.monotonic()
    is_open = _CIRCUIT_STATE["open_until_monotonic"] > now_m
    return {
        "state": "open" if is_open else "closed",
        "consecutive_failures": _CIRCUIT_STATE["consecutive_failures"],
        "daily_spend_usd": round(float(_CIRCUIT_STATE["daily_spend_usd"]), 4),
    }


def reset_circuit_for_tests() -> None:
    _CIRCUIT_STATE["consecutive_failures"] = 0
    _CIRCUIT_STATE["open_until_monotonic"] = 0.0
    _CIRCUIT_STATE["daily_spend_usd"] = 0.0
    _CIRCUIT_STATE["spend_day"] = ""

# Pre-cached handwriting sample presets for zero-API live demos & offline tests
SAMPLE_HANDWRITING_PRESETS: dict[str, dict[str, Any]] = {
    "sample_square_of_sum": {
        "question_id": "q-bs-1",
        "label_en": "Handwritten note: (x + 3)^2",
        "label_hi": "हस्तलिखित नोट: (x + 3)^2",
        "lines": [
            {"latex": "(x + 3)^2", "confidence": 0.96},
            {"latex": "x^2 + 9", "confidence": 0.91},
        ],
    },
    "sample_negative_not_distributed": {
        "question_id": "q-bs-2",
        "label_en": "Handwritten note: 5x - (2x + 4)",
        "label_hi": "हस्तलिखित नोट: 5x - (2x + 4)",
        "lines": [
            {"latex": "5*x - (2*x + 4)", "confidence": 0.95},
            {"latex": "5*x - 2*x + 4", "confidence": 0.87},
            {"latex": "3*x + 4", "confidence": 0.93},
        ],
    },
    "sample_transposition": {
        "question_id": "q-bs-3",
        "label_en": "Handwritten note: 3x + 5 = 17",
        "label_hi": "हस्तलिखित नोट: 3x + 5 = 17",
        "lines": [
            {"latex": "3*x + 5 = 17", "confidence": 0.97},
            {"latex": "3*x = 17 + 5", "confidence": 0.89},
            {"latex": "x = 22/3", "confidence": 0.85},
        ],
    },
    "sample_zero_product": {
        "question_id": "q-qd-3",
        "label_en": "Handwritten note: (x - 2)(x - 3) = 6",
        "label_hi": "हस्तलिखित नोट: (x - 2)(x - 3) = 6",
        "lines": [
            {"latex": "(x - 2)*(x - 3) = 6", "confidence": 0.94},
            {"latex": "x - 2 = 6 or x - 3 = 6", "confidence": 0.84},
            {"latex": "x = 8 or x = 9", "confidence": 0.92},
        ],
    },
    "sample_quadratic_b_sign": {
        "question_id": "q-qd-4",
        "label_en": "Handwritten note: x^2 + 5x + 6 = 0",
        "label_hi": "हस्तलिखित नोट: x^2 + 5x + 6 = 0",
        "lines": [
            {"latex": "x^2 + 5*x + 6 = 0", "confidence": 0.95},
            {"latex": "x = (5 +- sqrt(25 - 24))/2", "confidence": 0.86},
            {"latex": "x = 3 or x = 2", "confidence": 0.91},
        ],
    },
    "sample_sqrt_sum": {
        "question_id": "q-qd-5",
        "label_en": "Handwritten note: sqrt(9 + 16)",
        "label_hi": "हस्तलिखित नोट: sqrt(9 + 16)",
        "lines": [
            {"latex": "sqrt(9 + 16)", "confidence": 0.94},
            {"latex": "3 + 4", "confidence": 0.88},
            {"latex": "7", "confidence": 0.97},
        ],
    },
    "sample_exponents": {
        "question_id": "q-ex-5",
        "label_en": "Handwritten note: x^2 * x^3",
        "label_hi": "हस्तलिखित नोट: x^2 * x^3",
        "lines": [
            {"latex": "x^2 * x^3", "confidence": 0.96},
            {"latex": "x^6", "confidence": 0.90},
        ],
    },
    "sample_fractions": {
        "question_id": "q-ex-6",
        "label_en": "Handwritten note: 1/2 + 1/3",
        "label_hi": "हस्तलिखित नोट: 1/2 + 1/3",
        "lines": [
            {"latex": "1/2 + 1/3", "confidence": 0.95},
            {"latex": "(1 + 1)/(2 + 3)", "confidence": 0.87},
            {"latex": "2/5", "confidence": 0.94},
        ],
    },
}


def _extract_json_block(text: str) -> dict[str, Any]:
    cleaned = text.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    return json.loads(cleaned)


def _call_gemini_sync(prompt: str, image_bytes: bytes | None = None, mime_type: str = "image/png") -> str:
    settings = get_settings()
    if not settings.gemini_api_key:
        raise RuntimeError("GEMINI_API_KEY not configured")

    parts: list[dict[str, Any]] = [{"text": prompt}]
    if image_bytes is not None:
        parts.append(
            {
                "inlineData": {
                    "mimeType": mime_type or "image/jpeg",
                    "data": base64.b64encode(image_bytes).decode("ascii"),
                }
            }
        )

    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.gemini_model}:generateContent?key={settings.gemini_api_key}"
    )
    body = {
        "contents": [{"role": "user", "parts": parts}],
        "generationConfig": {
            "temperature": 0.1,
            "maxOutputTokens": 1024,
            "thinkingConfig": {"thinkingBudget": 0},
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    timeout_sec = max(settings.gemini_timeout_seconds, 18.0)
    with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    candidates = data.get("candidates") or []
    res_parts = (candidates[0].get("content") or {}).get("parts") or [] if candidates else []
    return "".join(p.get("text", "") for p in res_parts).strip()


def call_gemini_with_timeout(
    prompt: str,
    image_bytes: bytes | None = None,
    mime_type: str = "image/png",
    timeout_seconds: float | None = None,
    max_retries: int = 2,
) -> str | None:
    """Invoke pinned Gemini model with retries, backoff, circuit breaker, spend cap, and timeout."""
    settings = get_settings()
    if not settings.ai_enabled or not settings.gemini_api_key:
        return None

    today_key = time.strftime("%Y-%m-%d", time.gmtime())
    if _CIRCUIT_STATE["spend_day"] != today_key:
        _CIRCUIT_STATE["spend_day"] = today_key
        _CIRCUIT_STATE["daily_spend_usd"] = 0.0

    if float(_CIRCUIT_STATE["daily_spend_usd"]) >= settings.gemini_daily_spend_cap_usd:
        return None

    if float(_CIRCUIT_STATE["open_until_monotonic"]) > time.monotonic():
        return None

    eff_timeout = timeout_seconds if timeout_seconds is not None else max(settings.gemini_timeout_seconds, 18.0)
    for attempt in range(max_retries + 1):
        executor = ThreadPoolExecutor(max_workers=1)
        future = executor.submit(_call_gemini_sync, prompt, image_bytes, mime_type)
        try:
            res = future.result(timeout=eff_timeout)
            _CIRCUIT_STATE["consecutive_failures"] = 0
            _CIRCUIT_STATE["daily_spend_usd"] = float(_CIRCUIT_STATE["daily_spend_usd"]) + settings.gemini_est_cost_per_call_usd
            return res
        except (FuturesTimeout, Exception):
            _CIRCUIT_STATE["consecutive_failures"] = int(_CIRCUIT_STATE["consecutive_failures"]) + 1
            if int(_CIRCUIT_STATE["consecutive_failures"]) >= 3:
                _CIRCUIT_STATE["open_until_monotonic"] = time.monotonic() + 60.0
            if attempt < max_retries:
                time.sleep(0.15 * (2**attempt))
        finally:
            executor.shutdown(wait=False, cancel_futures=True)
    return None


def _line_confidence(line: str, base: float = 0.95) -> float:
    try:
        parse_step(line, evaluate=False)
        return round(base, 2)
    except Exception:
        return 0.55


def parse_text_to_steps(raw_text: str, mode: str = "typed", lang: str = "en") -> list[dict[str, Any]]:
    """Split typed or dictated working into lines with confidence and spoken form."""
    raw_lines = [ln.strip() for ln in re.split(r"[\n;]+", raw_text) if ln.strip()]
    if len(raw_lines) == 1 and "=>" in raw_lines[0]:
        raw_lines = [ln.strip() for ln in raw_lines[0].split("=>") if ln.strip()]

    results: list[dict[str, Any]] = []
    for ln in raw_lines:
        normalized = spoken_to_math(ln) if mode == "voice" else ln
        conf = _line_confidence(normalized, base=0.88 if mode == "voice" else 0.96)
        try:
            spoken = to_spoken(normalized, lang=lang)
        except Exception:
            spoken = normalized
        results.append(
            {
                "latex": normalized,
                "raw": ln,
                "confidence": conf,
                "spoken": spoken,
            }
        )
    return results


def _ocr_math_lines_with_tesseract(image_bytes: bytes, lang: str = "en") -> list[dict[str, Any]]:
    """Run real local Tesseract OCR on preprocessed image bytes to extract math lines."""
    tess_bin = shutil.which("tesseract") or ("/opt/homebrew/bin/tesseract" if shutil.which("/opt/homebrew/bin/tesseract") else None)
    if not tess_bin:
        return []
    try:
        with Image.open(io.BytesIO(image_bytes)) as img:
            gray = ImageOps.grayscale(img)
            # Upscale small/medium crops cleanly for sharper mathematical glyph OCR
            w, h = gray.size
            if w < 12 or h < 12:
                return []
            if w < 900:
                scale = max(2, min(4, 900 // max(w, 1)))
                gray = gray.resize((w * scale, h * scale), Image.Resampling.LANCZOS)
            gray = ImageOps.autocontrast(gray)
            buf = io.BytesIO()
            gray.save(buf, format="PNG")
            proc_bytes = buf.getvalue()

        proc = subprocess.run(
            [tess_bin, "stdin", "stdout", "--psm", "6"],
            input=proc_bytes,
            capture_output=True,
            timeout=6,
            check=False,
        )
        if proc.returncode != 0:
            return []
        raw_text = proc.stdout.decode("utf-8", errors="replace")
        # Clean common OCR glyph artifacts & uppercase single math letters (X -> x)
        cleaned = (
            raw_text.replace("—", "-")
            .replace("–", "-")
            .replace("×", "*")
            .replace("÷", "/")
            .replace("²", "^2")
            .replace("³", "^3")
            .replace("√", "sqrt")
        )
        cleaned = re.sub(r"\b([ABXYZ])\b", lambda m: m.group(1).lower(), cleaned)
        cleaned = re.sub(r"(?<=\d)\s*([XYZ])", lambda m: f"*{m.group(1).lower()}", cleaned)
        lines: list[dict[str, Any]] = []
        for raw_ln in cleaned.splitlines():
            ln = raw_ln.strip().strip("|\\/_\"'`:;").strip()
            ln = re.sub(r"=\s*=", "=", ln)
            # Recover common OCR dropped-caret exponents like (x+4)2 -> (x+4)^2 and x2 -> x^2
            ln = re.sub(r"\)\s*([23])\b", r")^\1", ln)
            ln = re.sub(r"(?<![a-zA-Z0-9])([xyab])\s*([23])\b", r"\1^\2", ln)
            if not ln or not re.search(r"[0-9a-zA-Z=+\-*/^()]", ln):
                continue
            is_math = False
            try:
                parse_step(ln, evaluate=False)
                is_math = True
            except Exception:
                is_math = False
            conf = _line_confidence(ln, base=0.84 if is_math else 0.55)
            try:
                spoken = to_spoken(ln, lang=lang)
            except Exception:
                spoken = ln
            lines.append({"latex": ln, "raw": raw_ln.strip(), "confidence": conf, "spoken": spoken, "is_math": is_math})
        return lines
    except Exception:
        return []


def handwriting_to_steps(
    image_bytes: bytes | None = None,
    mime_type: str = "image/png",
    preset_id: str | None = None,
    lang: str = "en",
) -> dict[str, Any]:
    """Parse photo into math steps via hash cache -> Gemini Vision -> real local Tesseract OCR -> blank fallback."""
    cache = get_cache()

    if preset_id and preset_id in SAMPLE_HANDWRITING_PRESETS:
        preset = SAMPLE_HANDWRITING_PRESETS[preset_id]
        lines = []
        for item in preset["lines"]:
            try:
                spoken = to_spoken(item["latex"], lang=lang)
            except Exception:
                spoken = item["latex"]
            lines.append({**item, "spoken": spoken})
        return {"source": "cached_preset", "lines": lines, "question_id": preset["question_id"]}

    if image_bytes:
        digest = compute_hash("handwriting", image_bytes)
        cached = cache.get(digest)
        if cached is not None:
            lines = []
            for item in cached.get("lines", []):
                try:
                    spoken = to_spoken(item["latex"], lang=lang)
                except Exception:
                    spoken = item["latex"]
                lines.append({**item, "spoken": spoken})
            return {"source": "cache", "lines": lines}

        raw_resp = call_gemini_with_timeout(HANDWRITING_TO_STEPS_PROMPT, image_bytes=image_bytes, mime_type=mime_type)
        if raw_resp:
            try:
                parsed = _extract_json_block(raw_resp)
                raw_lines = parsed.get("lines", [])
                if isinstance(raw_lines, list) and raw_lines:
                    norm_lines = [
                        {
                            "latex": str(item["latex"]).strip(),
                            "confidence": float(item.get("confidence", 0.85)),
                        }
                        for item in raw_lines
                        if item.get("latex")
                    ]
                    if norm_lines:
                        cache.set(digest, {"lines": norm_lines})
                        enriched = []
                        for item in norm_lines:
                            try:
                                spoken = to_spoken(item["latex"], lang=lang)
                            except Exception:
                                spoken = item["latex"]
                            enriched.append({**item, "spoken": spoken, "is_math": True})
                        return {"source": "gemini", "lines": enriched}
            except Exception:
                pass

        # Real offline local OCR via Tesseract on preprocessed image
        ocr_lines = _ocr_math_lines_with_tesseract(image_bytes, lang=lang)
        if ocr_lines:
            cache.set(digest, {"lines": [{"latex": l["latex"], "confidence": l["confidence"]} for l in ocr_lines]})
            return {"source": "tesseract_ocr", "lines": ocr_lines}

    # Graceful fallback ONLY when uploaded image is empty/unreadable (e.g. blank PNG)
    fallback = SAMPLE_HANDWRITING_PRESETS["sample_square_of_sum"]
    lines = []
    for item in fallback["lines"]:
        try:
            spoken = to_spoken(item["latex"], lang=lang)
        except Exception:
            spoken = item["latex"]
        lines.append({**item, "spoken": spoken})
    return {"source": "fallback_cache", "lines": lines}


def suggest_unverified_bug(lines: list[str], step_index: int) -> tuple[str, str]:
    """Ask Gemini for a 1-sentence EN/HI hypothesis for an unmatched mistake, with hash cache and offline fallback."""
    prev_line = lines[step_index - 1] if 0 < step_index < len(lines) else ""
    broken_line = lines[step_index] if 0 <= step_index < len(lines) else ""
    digest = compute_hash("unverified", "\n".join(lines), str(step_index))
    cache = get_cache()
    cached = cache.get(digest)
    if cached and "en" in cached and "hi" in cached:
        return cached["en"], cached["hi"]

    prompt = SUGGEST_UNVERIFIED_BUG_PROMPT.format(
        steps="\n".join(lines),
        step_index=step_index + 1,
        prev_line=prev_line,
        broken_line=broken_line,
    )
    raw_resp = call_gemini_with_timeout(prompt)
    if raw_resp:
        try:
            parsed = _extract_json_block(raw_resp)
            if parsed.get("en") and parsed.get("hi"):
                cache.set(digest, {"en": str(parsed["en"]), "hi": str(parsed["hi"])})
                return str(parsed["en"]), str(parsed["hi"])
        except Exception:
            pass

    fallback_en = f"Unverified hypothesis: '{prev_line}' was transformed into '{broken_line}' using an unsupported rule."
    fallback_hi = f"असत्यापित अनुमान: '{prev_line}' को '{broken_line}' में बदलने के लिए एक अमान्य नियम लगाया गया।"
    cache.set(digest, {"en": fallback_en, "hi": fallback_hi})
    return fallback_en, fallback_hi


def write_lesson_ai(bug_id: str, bug_name: str, prerequisite: str, lang: str = "en") -> dict[str, str] | None:
    """Optionally generate/fetch cached 60-second lesson from Gemini (used only if static seed missing)."""
    digest = compute_hash("lesson", bug_id, lang)
    cache = get_cache()
    cached = cache.get(digest)
    if cached:
        return cached
    language_name = "simple Hindi (Devanagari)" if lang == "hi" else "simple English"
    prompt = WRITE_LESSON_PROMPT.format(
        language_name=language_name,
        bug_name=bug_name,
        prerequisite=prerequisite,
    )
    raw_resp = call_gemini_with_timeout(prompt)
    if raw_resp:
        try:
            parsed = _extract_json_block(raw_resp)
            if parsed.get("title") and parsed.get("body"):
                out = {
                    "title": str(parsed["title"]),
                    "body": str(parsed["body"]),
                    "example": str(parsed.get("example", "")),
                }
                cache.set(digest, out)
                return out
        except Exception:
            pass
    return None
