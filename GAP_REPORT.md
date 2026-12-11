# BRIDGE Phase 0 Gap Report (Code & Database Audit)

**Audit Date:** 2026-12-11  
**Scope:** Full read-only audit of `/Users/adityaswaroop/Desktop/Bridge` against `BRIDGE_Prototype_to_Production_Readiness_Plan.docx` (Sections 21, 22, 27, 28 & Global Rules 1–8). **Zero application code files were modified in this step.**

---

## 1. Current State & Status of Earlier Readiness Work
Previous commits already implemented a significant share of Section 22 scaffolded phases **alongside** newer custom curriculum/tool additions. However, the prior `GAP_REPORT.md` (2026-12-10) was out of date, and multiple critical foundation, database, auth, content-governance, and rule-compliance gaps remain.

| Plan Phase (Section 22) | Repo Status | Verified Evidence in Codebase | Remaining Gaps / Blockers |
|---|---|---|---|
| **Phase 0 — Audit** | **Complete (Updated)** | `GAP_REPORT.md`, `HUMAN_TASKS.md` | Needs user sign-off on conflicts listed in Section 5 before Phase 1. |
| **Phase 1 — Config, Secrets & Security** | **Mostly Done** | `backend/app/config.py` (`Settings`), `backend/.env.example`, `frontend/.env.example`, `.gitignore`, `backend/app/engine/parser.py` (AST bounds + timeout), `backend/app/security.py` (EXIF strip, 4 MB limit, CORS, CSP/HSTS, rate limiter), `scripts/audit_deps.sh`. | No `.env` file present locally; `RateLimitMiddleware` is in-memory per process; CSP allows `'unsafe-inline'` styles & YouTube frames; local runs over HTTP without TLS termination. |
| **Phase 2 — Database & Recovery** | **Partial (Local SQLite active)** | `backend/app/models.py` (19 tables incl. `ai_cost_events`), `backend/alembic/versions/0001_initial_schema.py`, `docker-compose.yml` (Postgres 16), `backend/scripts/backup_restore.sh`, `retention_job.py`, `DISASTER_RECOVERY.md`. | **SQLite (`backend/bridge.db`) is still the active backend DB** and was created via `create_all()` (`alembic_version` table does **not** exist in `bridge.db`). No managed Postgres (Supabase/Neon) provisioned; restore/DR not tested on Postgres; no Postgres RLS policies yet. |
| **Phase 3 — Auth, Roles, Consent & Guardian View** | **Partial (Needs Fixes)** | `backend/app/auth.py` (Argon2, HMAC tokens, lockout, RBAC), `backend/app/routes/auth.py`, `frontend/src/pages/LoginPage.tsx`, `frontend/src/pages/PrivacySupportPage.tsx`. | 1. `POST /api/students` (Self-Study), `POST /api/students/firebase`, `/api/check-homework`, and `/api/students/{id}/join-class` bypass `Consent` checks. 2. Firebase UID login does not verify a server-side Firebase ID token. 3. Selecting a notebook in Login "Self-Study" sets `localStorage` with no backend session token (breaks in `DEMO_MODE=false`). 4. Duplicate nicknames inside the same class are not uniquely guarded. 5. Teacher sign-in supports password only (no magic link yet). |
| **Phase 4 — Privacy, Legal & Content Sources** | **Partial (Content Governance Gap)** | `backend/app/routes/privacy.py` (notices with `NEEDS HUMAN REVIEW`, export, delete), `PRIVACY.md`, `CONTENT_SOURCES.md`, `scrub_pii` in `security.py`. | **12 items in `study_materials.json` and 145 chapters in `syllabus_cbse_icse.json` (+ 6 PDF books in `study_docs/`) have NO `content_sources` entries.** Log scrubbing exists as a helper (`scrub_pii`) but is not wired as a global logging filter. Legal & institutional DPDP sign-off (`HT-05`, `HT-06`) pending. |
| **Phase 5 — Reliability, Cost & Model Pinning** | **Partial** | `backend/app/ai/gemini.py` (timeouts, retries, circuit breaker, hash cache, pinned `gemini-2.5-flash`, spend cap, Tesseract OCR fallback), `/api/attempts/parse-async`, `/api/health`, `/api/ready`, `/api/admin/ops`. | Per-user daily rate caps not yet enforced alongside per-IP limiter; cost dashboard tracks SQLite rows only when Gemini runs; Sentry/APM not wired. |
| **Phase 6 — Engine Hardening & Fairness** | **Partial (Placeholder Data)** | `backend/scripts/evaluate_real.py`, `feedback_reports`, `unmatched_candidates` queue & `/api/feedback`. | **`real_labeled.csv` has only 8 synthetic sample rows (`sample_heldout`)**, NOT 100+ real consented student solutions (`HT-01`/`HT-02`). **`BugDefinition.status` seeds as `"reviewed"`** instead of `"draft"` / `NEEDS REVIEW`. Less than 5 unit tests explicitly tagged per bug in data-driven governance table. |
| **Phase 7 — Teacher Tools** | **Partial** | `backend/app/routes/classes.py`, `backend/app/routes/teacher.py`, `TeacherHeatmapPage.tsx`. | Dev `/api/teacher/heatmap` aggregates globally across all students instead of class-scoped; no teacher assignment/worksheet PDF generator yet (Section 28 Milestone 5). |
| **Phase 8 — Accessibility & Language** | **Partial** | `axe-core` Vitest + Playwright checks, `<html lang>` sync, dyslexia spacing, high contrast, bilingual `spoken_math.py`, `ACCESSIBILITY.md`. | **Hindi strings (`translations.ts`, `bugs.py`, `lessons.json`, `syllabus_cbse_icse.json`) are displayed live without universal `NEEDS REVIEW` tags/quarantine.** Human Hindi review (`HT-07`) & blind/low-vision user testing + NVDA/TalkBack/VoiceOver verification (`HT-08`) pending. Dyslexia font/line-length selector & 200% zoom Playwright assertion not automated yet. |
| **Phase 9 — PWA, Offline & Performance** | **Scaffolded** | `manifest.webmanifest`, `sw.js`, `offlineQueue.ts`, lazy routes, `imageCompress.ts`. | First-screen 3G Lighthouse budget (`>= 95` a11y, `>= 80` perf) and cheap Android hardware testing (`HT-08`/`Gate 5`) not yet measured/verified; `StudyHubPage` / `SyllabusHubPage` PDFs are not cached in `sw.js`. |
| **Phase 10 — Testing & CI** | **Partial** | `97` backend `pytest` cases, `2` frontend Vitest tests, Playwright E2E + `axe-core`, `.github/workflows/ci.yml`, `load_test.py`. | Guardian journey & 2-teacher Playwright E2E not tested; `load_test.py` (50 concurrent users) not run against Postgres staging; CI installs deps without running Playwright `bridge.spec.ts` on single-port container or checking Section 28 features. |
| **Phase 11 — Deployment & Observability** | **Scaffolded locally** | `Dockerfile`, `frontend/Dockerfile`, `docker-compose.yml`, `RUNBOOK.md`. | Not deployed to managed staging/prod hosts; no HTTPS reverse proxy, Sentry error tracking, or external uptime monitor configured. |
| **Phase 12 — Support & Feedback** | **Partial** | `SupportTicket` & `/api/support/tickets`, admin triage queue, `PrivacySupportPage.tsx`. | Support/help UI access & named human support owner (`HT-09`) pending. |
| **Phase 13 — Docs & Launch Gate** | **Artifact Present / Blocked on Gates** | `README.md`, `ARCHITECTURE.md`, `SECURITY.md`, `PRIVACY.md`, `ACCESSIBILITY.md`, `DISASTER_RECOVERY.md`, `CONTENT_SOURCES.md`, `RUNBOOK.md`, `LIMITATIONS.md`, `LAUNCH_CHECKLIST.md`, `GO_NO_GO.md`, `LICENSE` (placeholder), `check_go_no_go.py`. | Gate 7 remains **NO-GO** until DB migration, Consent/Auth fixes, and `HT-01`..`HT-11` are complete. |
| **Section 28 Milestones M1–M10 (Features)** | **Not Started** | _(Held pending Section 22 Phases 0–3 approval)_ | Concept graph, parameterized templates, daily 10-min sessions, 2-step hint ladder, 3/10/30 scheduler, teacher worksheets/assignments, CMS publish blocking, guardian summaries, reminders, research mode. |

---

## 2. Database Audit (Current Configuration & Live Row State)

### A. Primary Backend Relational Database — SQLite (`backend/bridge.db`)
- **Connection:** Configured in `backend/app/config.py` (`DEFAULT_SQLITE_URL = sqlite:///backend/bridge.db`, `backend/.env` is not present) and initialized in `backend/app/db.py` (`WAL` journal mode, `busy_timeout=30000`).
- **Migration Drift:** `backend/alembic/versions/0001_initial_schema.py` exists for all 19 tables, **but `backend/bridge.db` was created by `Base.metadata.create_all()` in `main.py`**, so `alembic_version` is missing in the live DB file.
- **Live Tables Inspected in `backend/bridge.db` (19 tables):**
  - `users`: **60** rows (`demo-aarav`, `demo-meera`, `class-01..40`, demo/test users)
  - `auth_credentials`: **18**, `schools_classes`: **1** (`BRDG9A`), `enrollments`: **55**, `consents`: **55**, `guardians`: **1**
  - `bugs`: **15**, `lessons`: **30** (15 EN + 15 HI), `questions`: **19**, `past_paper_links`: **8**, `content_sources`: **41**
  - `attempts`: **65**, `bug_records`: **89**, `retest_results`: **2**, `audit_log`: **13**, `ai_cost_events`: **11**
  - `feedback_reports`: **0**, `support_tickets`: **0**, `unmatched_candidates`: **0**
- **Postgres Readiness Gap:** `config.py` rejects `sqlite://` when `ENVIRONMENT=production`, and `docker-compose.yml` defines a local `postgres:16-alpine` service, **but no managed Postgres (Supabase / Neon / Cloud SQL) database is provisioned, migrated, backed up, or RLS-protected yet.**

### B. Client Cloud Database — Firebase Cloud Firestore (`bridge-ghci-27`)
- **Configuration:** `.firebaserc` (`bridge-ghci-27`), `firebase.json`, `firestore.indexes.json`, deployed-style `firestore.rules` (owner-only read/write rules under `users/{uid}/attempts`, `bug_records`, `retest_results`), loaded in browser via `frontend/src/firebase/config.ts` and `sync.ts`.
- **Current State:** `frontend/.env.local` is absent on disk, so `isFirebaseConfigured` is `false` locally.
- **Architectural Gap:** Backend FastAPI has **zero Firebase Admin SDK integration**—it does not verify Firebase ID tokens on `POST /api/students/firebase` and reads/writes solely to SQLite/Postgres, leaving user progress split across two unconnected databases when Firebase env vars are active.

---

## 3. Security, Privacy & Auth Findings
1. **[Critical] Unauthenticated / Non-Consented Flows in `DEMO_MODE=true` & Added Routes:**
   - `enforce_student_access` (`backend/app/auth.py:160`) returns immediately without checking tokens whenever `DEMO_MODE=true`.
   - `POST /api/students` (`database.py`), `POST /api/students/firebase` (`database.py`), `POST /api/check-homework` (`diagnose.py`), and `POST /api/students/{id}/join-class` (`dna.py`) allow creating users or saving attempts **without recording a `Consent` entry** (under-18 DPDP requirement).
   - `POST /api/feedback` (`support.py:43`) defaults missing actors to `"demo-aarav"`.
2. **[High] Missing Firebase Token Verification:**
   - `POST /api/students/firebase` accepts arbitrary `uid` values in JSON without validating a Firebase ID token.
3. **[High] Incomplete Session Auth in Frontend `LoginPage.tsx` Self-Study:**
   - Selecting an existing personal profile in `LoginPage.tsx` calls `onSelectStudent(id)` (`App.tsx:283`) and sets `bridge_logged_in=true` without acquiring a backend session cookie/JWT, failing with `401 Unauthorized` when `DEMO_MODE=false`.
4. **[High] Unscoped Class Nickname Collision (`auth.py:183`):**
   - `student_login_pin` queries `.first()` matching `(Enrollment.class_id, User.name)`. Duplicate nicknames in the same class cannot be disambiguated during PIN verification.
5. **[High] Dual-Database Split & Missing Managed Postgres / Backups:**
   - SQLite single-file DB is active locally; Postgres backup/restore and least-privilege DB role setup are unverified on a live Postgres instance.
6. **[Medium] In-Memory Rate Limiter & Inline Styles CSP (`security.py`):**
   - `RateLimitMiddleware` resets on process restart and does not enforce per-user AI caps across workers; CSP permits `'unsafe-inline'` for `style-src`.

---

## 4. Conflicts Between Readiness Document & Codebase (Requires User Decision Before Phase 1+)
1. **Conflict A — Database Engine (Managed Postgres vs Firebase Firestore + Local SQLite):**
   - Readiness doc (Sections 2, 3, 22 Phase 2) requires moving from local SQLite to a **managed Postgres-compatible database** (e.g., Supabase or Neon) with Alembic migrations and DB RLS. Meanwhile, Firebase Cloud Firestore (`bridge-ghci-27`) was added client-side. Please confirm: should **Postgres** (via Alembic + Supabase/Neon) be the sole authoritative backend system of record (with Firebase Auth strictly as verified Google sign-in), or how should Firestore sync behave?
2. **Conflict B — Rule #5 "Keep ALL Hindi Text & Lessons Marked `NEEDS REVIEW` Outside Live Content":**
   - Currently `loader.py` seeds all 15 `BugDefinition` rows with `status="reviewed"`, and `translations.ts`, `lessons.json`, `bugs.py`, `study_materials.json`, and `syllabus_cbse_icse.json` display unreviewed Hindi content live in the app without universal `NEEDS REVIEW` quarantine. Strict compliance with Section 28 Global Rule #4 would disable/banner unreviewed Hindi output until `HT-07` signs off. Confirm preferred gating behavior for Phases 1–3 vs Phase 4/8.
3. **Conflict C — Extra Curriculum & Tool Features Added Prior to This Plan:**
   - `StudyHubPage.tsx` (12 YouTube study cards), `SyllabusHubPage.tsx` (145 CBSE/ICSE Class 8–10 chapters + 6 generated PDF books in `study_docs/`), `/api/check-homework`, `/api/practice/rule-drill`, and Tesseract OCR are not part of Section 28 and currently lack `content_sources` registration (`HT-06`). Confirm whether to keep them gated under feature flags and add them to `CONTENT_SOURCES.md` (`pending_check`), or keep only the Section 22/28 scope.
4. **Conflict D — Placeholder `real_labeled.csv` Passing Threshold:**
   - `backend/app/seed/real_labeled.csv` has 8 synthetic rows (`sample_heldout`), allowing `evaluate_real.py` and `check_go_no_go.py` to print PASS on fake held-out data instead of real student data (`HT-01`).

---

## 5. Prioritised Fix Plan (Locked to Sequential Phases After Approval)
1. **Phase 1 (Foundation — Config & Security):** Create verified `.env` / environment guardrails, wire global PII log scrubbing (`scrub_pii`), add Firebase ID token verification or restrict Firebase sync behind verified tokens, tighten CSP/security headers, and fix synthetic `evaluate_real.py` gate reporting.
2. **Phase 2 (Foundation — Managed Postgres & Alembic Migrations):** Provision managed Postgres (or verified local Postgres first per user confirmation), stamp/migrate strictly via `alembic upgrade head` (no `create_all()` in prod/staging), keep `DEMO_MODE=false` zero-seed guarantee for prod, verify `backup_restore.sh` against live Postgres, and document least-privilege DB role + RLS.
3. **Phase 3 (Foundation — Auth, Roles, Consent & Access Isolation):** Enforce `Consent` before storing any student working beyond pseudonymous ID across ALL routes (`Self-Study`, `Firebase`, `/api/check-homework`, `join-class`), issue real session tokens for self-study notebooks, enforce unique `(class_id, nickname)` per class, add teacher magic-link/token login parity, scope teacher analytics strictly by owned class, and test 2-teacher & 2-student isolation end-to-end.
4. **Phases 4–13 (Hardening) -> Followed ONLY after Phases 0–3 approval by Section 28 Milestones M1–M10.**
