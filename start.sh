#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"
PORT="${BRIDGE_PORT:-8000}"

echo "==> Checking CBSE & ICSE Class 8-10 study PDF books..."
if [ ! -d "$ROOT_DIR/study_docs" ] || [ "$(ls -1 "$ROOT_DIR/study_docs"/*.pdf 2>/dev/null | wc -l)" -lt 6 ]; then
  (cd "$BACKEND_DIR" && .venv/bin/python scripts/generate_study_pdfs.py)
fi

echo "==> Building production React bundle (frontend/dist)..."
(cd "$FRONTEND_DIR" && npm run build)

echo "==> Starting BRIDGE unified server on http://127.0.0.1:${PORT}"
cd "$BACKEND_DIR"
exec .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port "$PORT"
