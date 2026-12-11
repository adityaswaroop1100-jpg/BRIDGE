"""Database explorer and record creation routes (SQLite persistence)."""

import json
import uuid

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.auth import enforce_roles_in_prod, get_optional_user, set_session_cookie
from app.config import get_settings
from app.db import DATABASE_URL, get_db
from app.models import Attempt, BugRecord, Consent, PastPaperLink, Question, RetestResult, Student, User

router = APIRouter(prefix="/api", tags=["database"])


class CreateStudentRequest(BaseModel):
    name: str
    language: str = "hi"
    mode: str = "universal"


class FirebaseSyncStudentRequest(BaseModel):
    uid: str
    email: str | None = None
    display_name: str | None = None
    language: str = "hi"
    mode: str = "universal"
    given_by: str = "guardian"  # guardian | school | self
    guardian_name: str = "Parent/Guardian"
    notice_version: str = "v1.0"


class CreateQuestionRequest(BaseModel):
    topic: str = "brackets_and_signs"
    text: str
    text_hi: str | None = None
    correct_answer: str
    solution_steps: list[str]


@router.get("/db/overview")
def get_database_overview(
    _actor: User | None = Depends(enforce_roles_in_prod("teacher", "admin")),
    db: Session = Depends(get_db),
):
    """Return live database engine info, table counts, and recent rows for each table."""
    students = db.query(Student).order_by(Student.is_demo.desc(), Student.id.asc()).limit(60).all()
    questions = db.query(Question).order_by(Question.id.asc()).limit(60).all()
    attempts = db.query(Attempt).order_by(Attempt.created_at.desc()).limit(60).all()
    bug_records = db.query(BugRecord).order_by(BugRecord.found_at.desc()).limit(100).all()
    retests = db.query(RetestResult).order_by(RetestResult.answered_at.desc()).limit(60).all()
    papers = db.query(PastPaperLink).order_by(PastPaperLink.id.asc()).limit(60).all()

    safe_db_label = (
        DATABASE_URL.split("///")[-1]
        if DATABASE_URL.startswith("sqlite") and "///" in DATABASE_URL
        else DATABASE_URL.split("://")[0] + "://***"
    )
    return {
        "engine": "SQLite (SQLAlchemy)" if DATABASE_URL.startswith("sqlite") else "PostgreSQL (SQLAlchemy)",
        "database_url": safe_db_label,
        "counts": {
            "students": db.query(Student).filter(Student.role == "student", Student.deleted_at.is_(None)).count(),
            "questions": db.query(Question).count(),
            "attempts": db.query(Attempt).count(),
            "bug_records": db.query(BugRecord).count(),
            "retest_results": db.query(RetestResult).count(),
            "past_paper_links": db.query(PastPaperLink).count(),
        },
        "tables": {
            "students": [
                {
                    "id": s.id,
                    "name": s.name,
                    "language": s.language,
                    "mode": s.mode,
                    "is_demo": s.is_demo,
                }
                for s in students
            ],
            "questions": [
                {
                    "id": q.id,
                    "topic": q.topic,
                    "text": q.text,
                    "text_hi": q.text_hi,
                    "correct_answer": q.correct_answer,
                }
                for q in questions
            ],
            "attempts": [
                {
                    "id": a.id,
                    "student_id": a.student_id,
                    "question_id": a.question_id,
                    "input_type": a.input_type,
                    "steps": json.loads(a.steps_json),
                    "final_answer": a.final_answer,
                    "is_correct": a.is_correct,
                    "created_at": a.created_at.isoformat() if a.created_at else None,
                }
                for a in attempts
            ],
            "bug_records": [
                {
                    "id": b.id,
                    "student_id": b.student_id,
                    "bug_id": b.bug_id,
                    "status": b.status,
                    "hits": b.hits,
                    "applicable_count": b.applicable_count,
                    "retest_due": b.retest_due.isoformat() if b.retest_due else None,
                }
                for b in bug_records
            ],
            "retest_results": [
                {
                    "id": r.id,
                    "bug_record_id": r.bug_record_id,
                    "question_id": r.question_id,
                    "passed": r.passed,
                    "answered_at": r.answered_at.isoformat() if r.answered_at else None,
                }
                for r in retests
            ],
            "past_paper_links": [
                {
                    "id": p.id,
                    "bug_id": p.bug_id,
                    "paper": p.paper,
                    "question_ref": p.question_ref,
                    "marks": p.marks,
                }
                for p in papers
            ],
        },
    }


@router.post("/students")
def create_student(
    payload: CreateStudentRequest,
    _actor: User | None = Depends(enforce_roles_in_prod("teacher", "admin")),
    db: Session = Depends(get_db),
):
    """Persist a new learner in SQLite."""
    name = payload.name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Student name is required")
    lang = payload.language if payload.language in ("hi", "en") else "hi"
    mode = payload.mode if payload.mode in ("universal", "voice") else "universal"

    student = Student(
        id=f"custom-{uuid.uuid4().hex[:8]}",
        name=name,
        language=lang,
        mode=mode,
        is_demo=False,
    )
    db.add(student)
    db.commit()
    db.refresh(student)
    return {
        "id": student.id,
        "name": student.name,
        "language": student.language,
        "mode": student.mode,
        "is_demo": student.is_demo,
        "attempt_count": 0,
    }


@router.post("/students/firebase")
def sync_firebase_student(
    payload: FirebaseSyncStudentRequest,
    response: Response,
    _actor: User | None = Depends(enforce_roles_in_prod("student", "teacher", "admin")),
    db: Session = Depends(get_db),
):
    """Get or create a learner row linked to a signed-in Firebase Auth UID with Consent & session."""
    uid = payload.uid.strip()
    if not uid:
        raise HTTPException(status_code=400, detail="Firebase UID is required")
    student_id = f"fb-{uid[:20]}"
    existing = db.query(Student).filter(Student.id == student_id).first()
    if existing is None:
        label = (payload.display_name or "Google Learner").strip() or "Google Learner"
        existing = Student(
            id=student_id,
            role="student",
            name=label,
            language=payload.language if payload.language in ("hi", "en") else "hi",
            mode=payload.mode if payload.mode in ("universal", "voice") else "universal",
            is_demo=False,
        )
        db.add(existing)
        db.flush()
        db.add(
            Consent(
                user_id=existing.id,
                consent_type="learning_data_processing",
                given_by=payload.given_by if payload.given_by in ("guardian", "school", "self") else "guardian",
                guardian_name=(payload.guardian_name or "Parent/Guardian").strip(),
                notice_version=payload.notice_version,
            )
        )
        db.commit()
        db.refresh(existing)
    token = set_session_cookie(response, existing)
    return {
        "id": existing.id,
        "name": existing.name,
        "language": existing.language,
        "mode": existing.mode,
        "is_demo": existing.is_demo,
        "attempt_count": db.query(Attempt).filter(Attempt.student_id == existing.id).count(),
        "access_token": token,
    }


@router.post("/questions")
def create_question(
    payload: CreateQuestionRequest,
    _actor: User | None = Depends(enforce_roles_in_prod("teacher", "admin")),
    db: Session = Depends(get_db),
):
    """Persist a new algebra question in SQLite."""
    text = payload.text.strip()
    correct = payload.correct_answer.strip()
    steps = [s.strip() for s in payload.solution_steps if s and s.strip()]
    if not text or not correct or not steps:
        raise HTTPException(status_code=400, detail="text, correct_answer, and solution_steps are required")

    q = Question(
        id=f"q-custom-{uuid.uuid4().hex[:6]}",
        topic=payload.topic if payload.topic in ("brackets_and_signs", "quadratics") else "brackets_and_signs",
        text=text,
        text_hi=(payload.text_hi or text).strip(),
        correct_answer=correct,
        solution_steps=json.dumps(steps, ensure_ascii=False),
    )
    db.add(q)
    db.commit()
    db.refresh(q)
    return {
        "id": q.id,
        "topic": q.topic,
        "text": q.text,
        "text_hi": q.text_hi,
        "correct_answer": q.correct_answer,
        "solution_steps": steps,
    }
