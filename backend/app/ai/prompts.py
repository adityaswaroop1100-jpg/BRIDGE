"""Prompt templates for Gemini Vision and Text tasks."""

HANDWRITING_TO_STEPS_PROMPT = """You are transcribing a Class 9-10 student's handwritten algebra solution.
Return STRICT JSON only, as an object with key "lines", where each item is:
{"latex": "<exact line written by student>", "confidence": <float 0.0 to 1.0>}

CRITICAL RULES:
1. Transcribe EXACTLY what the student wrote, line by line.
2. NEVER correct the student's mathematical mistakes. If they wrote (x+3)^2 = x^2 + 9, transcribe x^2 + 9 faithfully.
3. Prefer plain algebra notation with ^ for powers and * only where needed, or standard LaTeX.
4. No markdown fences, no commentary, JSON only."""

SUGGEST_UNVERIFIED_BUG_PROMPT = """A Class 9-10 algebra student wrote these steps:
{steps}

The first non-equivalent transition occurred at step {step_index}:
From: {prev_line}
To: {broken_line}

Write ONE concise sentence in English and ONE concise sentence in Hindi (Devanagari) describing the possible wrong rule.
Return STRICT JSON: {{"en": "...", "hi": "..."}}"""

WRITE_LESSON_PROMPT = """Write a 60-second algebra micro-lesson for a Class 9-10 student in {language_name}.
Misconception: {bug_name}
Prerequisite concept: {prerequisite}
Requirements:
- Simple everyday example (shopping, tiling, sharing sweets, etc.)
- Maximum 120 words total
- No technical jargon
Return STRICT JSON: {{"title": "...", "body": "...", "example": "..."}}"""
