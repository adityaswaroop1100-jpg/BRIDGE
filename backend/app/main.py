"""FastAPI application entry point for BRIDGE."""

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.config import get_settings
from app.db import SessionLocal, init_db
from app.routes.ai_tutor import router as ai_tutor_router
from app.routes.attempts import router as attempts_router
from app.routes.auth import router as auth_router
from app.routes.classes import router as classes_router
from app.routes.course import router as course_router
from app.routes.database import router as database_router
from app.routes.diagnose import router as diagnose_router
from app.routes.dna import router as dna_router
from app.routes.health import router as health_router
from app.routes.learning import router as learning_router
from app.routes.ops_cms import router as ops_cms_router
from app.routes.privacy import router as privacy_router
from app.routes.science_lab import router as science_lab_router
from app.routes.sessions import router as sessions_router
from app.routes.students import router as students_router
from app.routes.support import router as support_router
from app.routes.teacher import router as teacher_router
from app.security import RateLimitMiddleware, SecurityHeadersMiddleware, install_pii_log_scrubber
from app.seed.loader import seed_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Validate config, install PII log scrubbing, initialize schema, and seed data."""
    install_pii_log_scrubber()
    settings = get_settings()
    if settings.environment == "development":
        init_db()
    db = SessionLocal()
    try:
        seed_db(db)
    finally:
        db.close()
    yield


settings = get_settings()

app = FastAPI(
    title="BRIDGE API",
    description="Verified algebra misconception diagnosis and bilingual accessible learning.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(RateLimitMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(health_router)
app.include_router(ai_tutor_router)
app.include_router(auth_router)
app.include_router(privacy_router)
app.include_router(classes_router)
app.include_router(support_router)
app.include_router(students_router)
app.include_router(attempts_router)
app.include_router(diagnose_router)
app.include_router(learning_router)
app.include_router(dna_router)
app.include_router(teacher_router)
app.include_router(database_router)
app.include_router(sessions_router)
app.include_router(course_router)
app.include_router(science_lab_router)
app.include_router(ops_cms_router)

FRONTEND_DIST = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if FRONTEND_DIST.exists():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_frontend(full_path: str):
        if full_path == "api" or full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="API endpoint not found")
        candidate = FRONTEND_DIST / full_path
        if full_path and candidate.exists() and candidate.is_file():
            headers = {"Cache-Control": "no-cache, no-store, must-revalidate"} if full_path in ("sw.js", "index.html") else {}
            return FileResponse(str(candidate), headers=headers)
        return FileResponse(str(FRONTEND_DIST / "index.html"), headers={"Cache-Control": "no-cache, no-store, must-revalidate"})
