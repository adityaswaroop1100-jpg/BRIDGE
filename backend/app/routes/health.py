"""Health and readiness check endpoints."""

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.config import get_settings
from app.db import get_db
from app.models import Attempt, BugRecord, PastPaperLink, Question, Student
from app.seed.loader import load_lessons

router = APIRouter(prefix="/api", tags=["health"])


@router.get("/health")
def health_check(db: Session = Depends(get_db)):
    """Verify API and database health and report seed status."""
    settings = get_settings()
    db.execute(text("SELECT 1"))
    return {
        "status": "ok",
        "environment": settings.environment,
        "demo_mode": settings.demo_mode,
        "database": "connected",
        "database_dialect": "postgresql" if settings.database_url.startswith("postgresql") else "sqlite",
        "gemini_configured": bool(settings.gemini_api_key),
        "gemini_model": settings.gemini_model,
        "counts": {
            "students": db.query(Student).filter(Student.role == "student", Student.deleted_at.is_(None)).count(),
            "questions": db.query(Question).count(),
            "attempts": db.query(Attempt).count(),
            "bug_records": db.query(BugRecord).count(),
            "past_paper_links": db.query(PastPaperLink).count(),
            "lessons": len(load_lessons()),
        },
    }


@router.get("/ready")
def readiness_check(db: Session = Depends(get_db)):
    """Readiness probe verifying DB connectivity and curriculum load."""
    db.execute(text("SELECT 1"))
    q_count = db.query(Question).count()
    return {"ready": True, "questions_loaded": q_count}
