"""Vercel Python Serverless entrypoint for BRIDGE FastAPI + SymPy API."""

from pathlib import Path
import sys

ROOT_DIR = Path(__file__).resolve().parent.parent
BACKEND_DIR = ROOT_DIR / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.db import SessionLocal, init_db  # noqa: E402
from app.main import app  # noqa: E402
from app.security import install_pii_log_scrubber  # noqa: E402
from app.seed.loader import seed_db  # noqa: E402

# Ensure DB schema and demo/core seed exist on serverless cold start
install_pii_log_scrubber()
init_db()
_db = SessionLocal()
try:
    seed_db(_db)
finally:
    _db.close()

__all__ = ["app"]
