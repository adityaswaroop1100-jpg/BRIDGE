# BRIDGE Operations Runbook

## 1. Deployment (Docker Compose / Managed PostgreSQL)

1. Provision a managed **PostgreSQL 16** database and create non-demo env files from `.env.example`:
   - `ENVIRONMENT=production`
   - `DEMO_MODE=false`
   - `DATABASE_URL=postgresql+psycopg://...`
   - `SESSION_SECRET=<at least 32 random bytes>`
   - `CORS_ORIGINS=https://your-bridge-domain.example`
   - `GEMINI_API_KEY=<server-side secret>`
   - `GEMINI_MODEL=gemini-2.5-flash`
2. Start services:
   ```bash
   docker compose up -d --build
   ```
   The container entrypoint automatically runs `alembic upgrade head` before launching `uvicorn`.
3. Verify health and readiness:
   - `GET /api/health` -> `status: ok`, `database: connected`
   - `GET /api/ready` -> verifies DB connectivity and active Gemini configuration.

## 2. Emergency Kill-Switch (`AI_ENABLED=false`)

If Gemini API experiences an outage, safety issue, or unexpected spend:
1. Set `AI_ENABLED=false` (or let the built-in 3-failure circuit breaker / `DAILY_AI_SPEND_CAP_USD` cap trip automatically).
2. Typed algebra steps, presets, SymPy diagnosis, Diagnostic Twins, lessons, Knowledge DNA, and spaced retests continue functioning **100% deterministically** without Gemini.

## 3. Rollback & Backup Restore

- See `DISASTER_RECOVERY.md` for `pg_dump` / `pg_restore` and Alembic downgrade commands (`backend/scripts/backup_restore.sh`).
- Before schema upgrades, always take a pre-migration database snapshot.

## 4. Retention Expiry & Audit

- Schedule daily execution of:
  ```bash
  cd backend && PYTHONPATH=. python scripts/retention_job.py --apply
  ```
  (Run without `--apply` for a dry-run count of records past `RETENTION_DAYS`).
- Monitor daily AI spend and latency via admin endpoint `GET /api/ops/costs`.

## 5. Key Rotation

- **Gemini API Key**: Create new key in Google AI Studio, update backend `GEMINI_API_KEY`, restart backend workers, revoke old key.
- **Session Secret (`SESSION_SECRET`)**: Rotate secret env var and restart backend; active sessions expire cleanly and users re-authenticate with PIN/password.

## 6. Cloud Firestore Curriculum Seeding

To sync public read-only collections (`questions`, `lessons`, `past_papers`) matching `firestore.rules`:
```bash
cd backend && python scripts/seed_firestore.py --dry-run
GOOGLE_OAUTH_ACCESS_TOKEN=<admin-token> python scripts/seed_firestore.py --project-id <FIREBASE_PROJECT_ID>
```
