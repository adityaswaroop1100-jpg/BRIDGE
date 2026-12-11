# BRIDGE Security Policy & Threat Controls

## Implemented Controls

- **Secrets Management (`backend/app/config.py`, `frontend/src/firebase/config.ts`)**:
  - Zero committed secrets; `.env` ignored by `.gitignore`; templates provided in `backend/.env.example` and `frontend/.env.example`.
  - Production startup fails fast if `DATABASE_URL` uses SQLite, `SESSION_SECRET` is shorter than 32 characters, or `DEMO_MODE=true`.
  - `GEMINI_API_KEY` stays strictly server-side; `PER_USER_DAILY_AI_LIMIT` and `GEMINI_DAILY_SPEND_CAP_USD` cap AI calls per user and globally.
- **Symbolic Execution Sandboxing (`backend/app/engine/parser.py`)**:
  - Raw student input never reaches `eval()`, `exec()`, `sympify()`, or arbitrary Python parsing.
  - Enforces 250-character limit, forbidden-token filter (`__`, `import`, `eval`, `exec`, `open`, `os`, `sys`), AST depth/node cap (`<= 120` nodes), integer exponent cap (`<= 20`), and a 2-second timeout per equivalence check.
- **Upload Safety & PII Scrubbing (`backend/app/security.py`)**:
  - Validates uploads strictly by PIL magic bytes (`PNG`, `JPEG`, `WEBP`), enforces a 4 MB ceiling, and re-encodes in memory to strip EXIF/GPS metadata.
  - `PIIScrubFilter` + `scrub_pii()` redact email addresses, 10–13 digit phone numbers, and Bearer tokens from diagnostic/feedback strings and Python logs.
- **Authentication, Consent & Isolation (`backend/app/auth.py`, `backend/app/routes/auth.py`, `classes.py`, `ops_cms.py`)**:
  - Passwords and student class PINs hashed with Argon2id (`argon2-cffi`); teacher passwordless Magic Links use single-use SHA-256 tokens expiring in 15 minutes (`magic_link_tokens`).
  - Failed logins lock for 15 minutes after 5 failed attempts (`HTTP 423`).
  - Unique `(class_id, nickname)` returns `409 Conflict` when joining a class; class rosters, PIN resets, heatmaps, practice assignment, attention plans, and PDF worksheets enforce teacher ownership (`403`).
  - Attempt/retest persistence and reminder subscriptions require active `Consent` (`ensure_active_consent`).
- **HTTP & Postgres Hardening (`backend/app/security.py`, `backend/alembic/postgres_rls_and_role.sql`)**:
  - `SecurityHeadersMiddleware` sets CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security` outside development.
  - PostgreSQL least-privilege `bridge_app` role and Row-Level Security policies provided in `backend/alembic/postgres_rls_and_role.sql`.
- **Firestore Security (`firestore.rules`)**:
  - Enforces strict per-UID owner access, strict schema & payload size limits, and immutable creation timestamps.

## Known Operational Requirements

- Dependency scans (`pip-audit` and `npm audit`) run in `.github/workflows/ci.yml` and `scripts/audit_deps.sh`.
- External security review / managed hosting hardening remain tracked in [HUMAN_TASKS.md](file:///Users/adityaswaroop/Desktop/Bridge/HUMAN_TASKS.md).
