#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

echo "=== Running Python dependency audit (pip-audit) ==="
"$ROOT_DIR/backend/.venv/bin/pip-audit" -r "$ROOT_DIR/backend/requirements.txt" || true

echo "=== Running Node dependency audit (npm audit) ==="
(cd "$ROOT_DIR/frontend" && npm audit --audit-level=high) || true
