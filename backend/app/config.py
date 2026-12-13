"""Central typed configuration for BRIDGE with startup validation."""

from __future__ import annotations

from functools import lru_cache
import os
from pathlib import Path
from typing import Literal

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent
DEFAULT_SQLITE_URL = (
    "sqlite:////tmp/bridge.db"
    if os.environ.get("VERCEL")
    else f"sqlite:///{BACKEND_DIR / 'bridge.db'}"
)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    environment: Literal["development", "staging", "production"] = "development"
    demo_mode: bool = True

    database_url: str = DEFAULT_SQLITE_URL
    session_secret: str = "dev-only-insecure-session-secret-change-in-prod-32chars"
    session_ttl_minutes: int = 480

    # Gemini & Auth Verification
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"
    gemini_timeout_seconds: float = 8.0
    gemini_daily_spend_cap_usd: float = 5.0
    gemini_est_cost_per_call_usd: float = 0.002
    ai_enabled: bool = True
    firebase_project_id: str = ""
    per_user_daily_ai_limit: int = 40

    # Strict CORS allow-list (comma-separated in env or JSON list)
    cors_origins: list[str] = Field(
        default_factory=lambda: [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:8000",
            "http://127.0.0.1:8000",
        ]
    )

    # SymPy & Upload Safety Bounds
    max_upload_bytes: int = 4 * 1024 * 1024  # 4 MB
    sympy_max_expr_len: int = 250
    sympy_max_ast_nodes: int = 120
    sympy_max_exponent: int = 20
    sympy_timeout_seconds: float = 2.0

    # Rate Limiting & Lockout
    rate_limit_per_minute: int = 300
    login_max_attempts: int = 5
    login_lockout_minutes: int = 15

    # Evaluation & Retention
    accuracy_min_threshold: float = 0.80
    retention_days: int = 365
    grievance_email: str = "grievance@bridge-learning.example"

    @model_validator(mode="after")
    def validate_production_constraints(self) -> "Settings":
        if self.environment == "production":
            if self.demo_mode:
                raise ValueError("DEMO_MODE must be false in production.")
            if self.database_url.startswith("sqlite"):
                raise ValueError("SQLite is not permitted in production; configure PostgreSQL DATABASE_URL.")
            if len(self.session_secret) < 32 or "dev-only-insecure" in self.session_secret:
                raise ValueError("A strong >=32 char SESSION_SECRET is required in production.")
        if "*" in self.cors_origins:
            raise ValueError("Wildcard '*' is not allowed in CORS_ORIGINS.")
        return self


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
