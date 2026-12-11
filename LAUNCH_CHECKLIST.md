# BRIDGE Launch Checklist

## Technical Gates (Verified by CI / Automated Scripts)
- [ ] Backend `pytest` passes all unit, engine, API, security, auth, privacy, and production readiness tests (`cd backend && .venv/bin/pytest -v`).
- [ ] Real/labeled accuracy check passes >= 80% threshold (`cd backend && PYTHONPATH=. .venv/bin/python scripts/evaluate_real.py --min-accuracy 0.80`).
- [ ] Frontend builds cleanly (`cd frontend && npm run build`) and passes Vitest + `axe-core` tests (`cd frontend && npm test`).
- [ ] Security & privacy headers, restricted SymPy AST bounds, EXIF-stripping upload limits, and Argon2 + lockout auth active.
- [ ] Zero dependency vulnerabilities blocked by `./scripts/audit_deps.sh` (`pip-audit` & `npm audit`).
- [ ] `check_go_no_go.py` passes all automated technical checks (`python scripts/check_go_no_go.py`).

## Infrastructure & Operational Gates (Target Environment)
- [ ] Production secrets configured in hosting environment (never committed): `DATABASE_URL` (managed Postgres 16), `SESSION_SECRET` (>= 32 chars), `CORS_ORIGINS`, `GEMINI_API_KEY`, `ENVIRONMENT=production`, `DEMO_MODE=false`.
- [ ] `docker compose up -d --build` verified on Linux staging host with managed Postgres & HTTPS TLS termination.
- [ ] Backup & restore dry-run completed against staging PostgreSQL (`backend/scripts/backup_restore.sh`) and scheduled retention job (`backend/scripts/retention_job.py --apply`).

## Human Sign-Off Gates (Tracked in `HUMAN_TASKS.md`)
- [ ] `HT-01` / `HT-02`: 100+ consented real student algebra photos & 2-teacher inter-annotator review completed.
- [ ] `HT-03` / `HT-04`: Pilot school permission and minor consent process signed off.
- [ ] `HT-05` / `HT-06`: DPDP Act 2023 legal review & content/NCERT reuse attribution check signed off.
- [ ] `HT-07` / `HT-08`: Native Hindi review & 3–5 blind/low-vision learner + NVDA/TalkBack/VoiceOver field verification signed off.
- [ ] `HT-09` / `HT-10` / `HT-11`: Named Support Owner, Ops/Cost Owner, and final `LICENSE` choice signed off.
