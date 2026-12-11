"""Student and diagnostic question routes."""

import json
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.auth import can_access_student, enforce_student_access, get_optional_user
from app.config import get_settings
from app.db import get_db
from app.engine.spoken_math import to_spoken
from app.models import Attempt, Question, Student, User

router = APIRouter(prefix="/api", tags=["students"])


class StudentUpdate(BaseModel):
    language: str | None = None
    mode: str | None = None


@router.get("/students")
def list_students(
    include_class: bool = False,
    actor: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """List demo and custom students (strictly scoped when DEMO_MODE=false)."""
    if not get_settings().demo_mode and actor is None:
        raise HTTPException(status_code=401, detail="Authentication required.")

    query = db.query(Student).filter(Student.role == "student", Student.deleted_at.is_(None))
    if not include_class:
        query = query.filter((Student.is_demo.is_(True)) | (~Student.id.like("class-%")))
    students = query.order_by(Student.is_demo.desc(), Student.id.asc()).all()
    if not get_settings().demo_mode and actor is not None:
        students = [s for s in students if can_access_student(actor, s.id, db)]
    return {
        "students": [
            {
                "id": s.id,
                "name": s.name,
                "language": s.language,
                "mode": s.mode,
                "is_demo": s.is_demo,
                "attempt_count": db.query(Attempt).filter(Attempt.student_id == s.id).count(),
            }
            for s in students
        ]
    }


@router.get("/students/{student_id}")
def get_student(
    student_id: str,
    actor: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    enforce_student_access(student_id, actor, db)
    student = db.query(Student).filter(Student.id == student_id).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")
    return {
        "id": student.id,
        "name": student.name,
        "language": student.language,
        "mode": student.mode,
        "is_demo": student.is_demo,
    }


@router.patch("/students/{student_id}")
def update_student(
    student_id: str,
    payload: StudentUpdate,
    actor: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    enforce_student_access(student_id, actor, db)
    student = db.query(Student).filter(Student.id == student_id).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")
    if payload.language in ("hi", "en"):
        student.language = payload.language
    if payload.mode in ("universal", "voice"):
        student.mode = payload.mode
    db.commit()
    db.refresh(student)
    return {
        "id": student.id,
        "name": student.name,
        "language": student.language,
        "mode": student.mode,
    }


@router.get("/questions")
def list_questions(
    topic: str | None = Query(default=None),
    limit: int = Query(default=5, ge=1, le=30),
    lang: str = Query(default="en"),
    db: Session = Depends(get_db),
):
    """Return diagnostic questions for a chosen topic (brackets_and_signs, quadratics, or all)."""
    query = db.query(Question)
    if topic and topic != "all":
        query = query.filter(Question.topic == topic)
    effective_limit = 20 if topic == "all" and limit == 5 else limit
    questions = query.order_by(Question.id.asc()).limit(effective_limit).all()
    out = []
    for q in questions:
        steps = json.loads(q.solution_steps)
        try:
            spoken_prompt = to_spoken(steps[0], lang=lang) if steps else q.text
        except Exception:
            spoken_prompt = q.text
        out.append(
            {
                "id": q.id,
                "topic": q.topic,
                "text": q.text,
                "text_hi": q.text_hi or q.text,
                "correct_answer": q.correct_answer,
                "solution_steps": steps,
                "spoken_prompt": spoken_prompt,
            }
        )
    return {"questions": out}
