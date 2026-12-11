"""Attempt parsing (image/typed/voice) and student confirmation routes."""

import base64
from datetime import datetime, timezone
import json
import uuid
from typing import Any

from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, HTTPException, Request, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.ai.gemini import SAMPLE_HANDWRITING_PRESETS, handwriting_to_steps, parse_text_to_steps
from app.auth import enforce_student_access, ensure_active_consent, get_optional_user
from app.config import get_settings
from app.db import get_db
from app.engine.parser import parse_step, steps_equivalent
from app.engine.spoken_math import to_spoken
from app.engine.steps import locate_and_match, normalize_steps_with_question
from app.models import AICostEvent, Attempt, Question, Student, User
from app.security import validate_and_strip_image

router = APIRouter(prefix="/api/attempts", tags=["attempts"])

_PARSE_JOBS: dict[str, dict[str, Any]] = {}


class ConfirmAttemptRequest(BaseModel):
    student_id: str
    question_id: str
    input_type: str = "typed"  # photo | typed | voice
    steps: list[str] = Field(min_length=1, max_length=30)


@router.get("/presets")
def list_handwriting_presets():
    """Return pre-cached handwriting demo samples for zero-setup testing."""
    return {
        "presets": [
            {
                "id": pid,
                "question_id": info["question_id"],
                "label_en": info["label_en"],
                "label_hi": info["label_hi"],
                "lines": info["lines"],
            }
            for pid, info in SAMPLE_HANDWRITING_PRESETS.items()
        ]
    }


@router.post("/parse")
async def parse_attempt(
    request: Request,
    file: UploadFile | None = File(default=None),
    text: str | None = Form(default=None),
    dictated_text: str | None = Form(default=None),
    preset_id: str | None = Form(default=None),
    input_type: str = Form(default="typed"),
    lang: str = Form(default="en"),
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Parse handwritten image, typed steps, or dictated text into lines with confidence.

    Supports both multipart/form-data (for image uploads) and application/json bodies.
    """
    content_type = request.headers.get("content-type", "")
    image_bytes: bytes | None = None
    mime_type = "image/png"

    if "application/json" in content_type:
        body: dict[str, Any] = await request.json()
        text = body.get("text")
        dictated_text = body.get("dictated_text")
        preset_id = body.get("preset_id")
        input_type = body.get("input_type", "typed")
        lang = body.get("lang", "en")
        image_b64 = body.get("image_base64")
        if image_b64:
            if "," in image_b64:
                image_b64 = image_b64.split(",", 1)[1]
            try:
                raw_bytes = base64.b64decode(image_b64, validate=True)
            except Exception as exc:
                raise HTTPException(status_code=400, detail="Invalid base64 image payload.") from exc
            image_bytes, mime_type = validate_and_strip_image(raw_bytes)
            input_type = "photo"
    elif file is not None:
        raw_bytes = await file.read()
        image_bytes, mime_type = validate_and_strip_image(raw_bytes)
        input_type = "photo"

    if preset_id or image_bytes is not None:
        settings = get_settings()
        if actor is not None:
            today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
            used_today = (
                db.query(AICostEvent)
                .filter(
                    AICostEvent.user_id == actor.id,
                    AICostEvent.operation == "handwriting",
                    AICostEvent.created_at >= today_start,
                )
                .count()
            )
            if used_today >= settings.per_user_daily_ai_limit:
                raise HTTPException(
                    status_code=429,
                    detail="Daily AI handwriting parse limit reached. Please type or dictate your steps instead.",
                )
        result = handwriting_to_steps(
            image_bytes=image_bytes,
            mime_type=mime_type,
            preset_id=preset_id,
            lang=lang,
        )
        db.add(
            AICostEvent(
                user_id=actor.id if actor else None,
                operation="handwriting",
                model_version=settings.gemini_model,
                cached=result.get("source") == "cache",
                estimated_cost_usd=0.0 if result.get("source") == "cache" else 0.0005,
                latency_ms=0,
            )
        )
        db.commit()
        return {
            "input_type": "photo",
            "source": result.get("source", "cache"),
            "lines": result["lines"],
            "question_id": result.get("question_id"),
        }

    if dictated_text is not None and dictated_text.strip():
        lines = parse_text_to_steps(dictated_text, mode="voice", lang=lang)
        return {"input_type": "voice", "source": "spoken_parser", "lines": lines}

    if text is not None and text.strip():
        lines = parse_text_to_steps(text, mode="typed", lang=lang)
        return {"input_type": input_type or "typed", "source": "text_parser", "lines": lines}

    raise HTTPException(status_code=400, detail="Provide an image file, preset_id, text, or dictated_text.")


def _is_final_answer_correct(final_step: str, expected_answer: str) -> bool:
    try:
        return steps_equivalent(
            parse_step(final_step, evaluate=False),
            parse_step(expected_answer, evaluate=False),
        )
    except Exception:
        return final_step.strip().lower() == expected_answer.strip().lower()


def _run_photo_job(job_id: str, image_bytes: bytes | None, mime_type: str, preset_id: str | None, lang: str) -> None:
    try:
        res = handwriting_to_steps(
            image_bytes=image_bytes,
            mime_type=mime_type,
            preset_id=preset_id,
            lang=lang,
        )
        _PARSE_JOBS[job_id] = {"job_id": job_id, "status": "done", "result": res}
    except Exception as exc:
        _PARSE_JOBS[job_id] = {"job_id": job_id, "status": "error", "detail": str(exc)}


@router.post("/parse-async")
async def parse_attempt_async(
    background_tasks: BackgroundTasks,
    file: UploadFile | None = File(default=None),
    preset_id: str | None = Form(default=None),
    lang: str = Form(default="en"),
):
    """Queue photo parsing as a background job so UI never hangs; returns job_id immediately."""
    image_bytes: bytes | None = None
    mime_type = "image/png"
    if file is not None:
        raw_bytes = await file.read()
        image_bytes, mime_type = validate_and_strip_image(raw_bytes)
    elif not preset_id:
        raise HTTPException(status_code=400, detail="Provide file or preset_id.")

    job_id = f"job-{uuid.uuid4().hex[:10]}"
    _PARSE_JOBS[job_id] = {"job_id": job_id, "status": "pending", "result": None}
    background_tasks.add_task(_run_photo_job, job_id, image_bytes, mime_type, preset_id, lang)
    return {"job_id": job_id, "status": "pending"}


@router.get("/jobs/{job_id}")
def get_parse_job(job_id: str):
    job = _PARSE_JOBS.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.post("/confirm")
def confirm_attempt(
    payload: ConfirmAttemptRequest,
    actor: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Save student-confirmed steps and run immediate step-level location check."""
    enforce_student_access(payload.student_id, actor, db)
    ensure_active_consent(payload.student_id, db)
    student = db.query(Student).filter(Student.id == payload.student_id).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    question = db.query(Question).filter(Question.id == payload.question_id).first()
    if question is None:
        raise HTTPException(status_code=404, detail="Question not found")

    cleaned_steps = [s.strip() for s in payload.steps if s and s.strip()]
    if not cleaned_steps:
        raise HTTPException(status_code=400, detail="At least one working step is required.")

    try:
        q_steps = json.loads(question.solution_steps)
        if q_steps:
            cleaned_steps = normalize_steps_with_question(cleaned_steps, q_steps[0])
    except Exception:
        pass

    final_answer = cleaned_steps[-1]
    is_correct = _is_final_answer_correct(final_answer, question.correct_answer)

    settings = get_settings()
    attempt = Attempt(
        id=f"att-{uuid.uuid4().hex[:10]}",
        student_id=student.id,
        question_id=question.id,
        input_type=payload.input_type,
        steps_json=json.dumps(cleaned_steps, ensure_ascii=False),
        final_answer=final_answer,
        is_correct=is_correct,
        gemini_model_version=settings.gemini_model,
    )
    db.add(attempt)
    db.add(
        AICostEvent(
            user_id=actor.id if actor else None,
            operation="diagnosis_confirm",
            model_version=settings.gemini_model,
            cached=True,
            estimated_cost_usd=0.0,
            latency_ms=0,
        )
    )
    db.commit()
    db.refresh(attempt)

    diag = locate_and_match(cleaned_steps)
    spoken_steps = []
    for s in cleaned_steps:
        try:
            spoken_steps.append(to_spoken(s, lang=student.language))
        except Exception:
            spoken_steps.append(s)

    return {
        "attempt_id": attempt.id,
        "student_id": student.id,
        "question_id": question.id,
        "steps": cleaned_steps,
        "spoken_steps": spoken_steps,
        "final_answer": final_answer,
        "is_correct": is_correct,
        "broken_step_index": diag.broken_step_index,
        "matching_bug_ids": diag.matching_bug_ids,
        "parse_error": diag.parse_error,
    }


class SpokenMathRequest(BaseModel):
    expr: str = Field(min_length=1, max_length=250)
    lang: str = "en"


@router.post("/spoken")
def convert_to_spoken(payload: SpokenMathRequest):
    """Convert an algebraic step into child-friendly spoken Hindi or English."""
    target_lang = "hi" if payload.lang == "hi" else "en"
    try:
        spoken = to_spoken(payload.expr, lang=target_lang)
    except Exception:
        spoken = payload.expr
    return {"expr": payload.expr, "lang": target_lang, "spoken": spoken}
