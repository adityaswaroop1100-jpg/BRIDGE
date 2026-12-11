# BRIDGE Go / No-Go Sign-Off Sheet

This document tracks final launch readiness across the 7 release gates defined in [BRIDGE_Prototype_to_Production_Readiness_Plan.docx](file:///Users/adityaswaroop/.gemini/antigravity/brain/a91e61b8-6b94-4e0c-830a-abc4130f1906/.user_uploaded/media_1796972559863_e878e9c3.docx).
**Strict Rule:** Automated technical checks NEVER mark human, legal, real-student pilot, or physical assistive-technology sign-offs as complete. Check [HUMAN_TASKS.md](file:///Users/adityaswaroop/Desktop/Bridge/HUMAN_TASKS.md) before signing off Gate 7.

| Gate | Scope | Status | Evidence / Blocker | Owner |
|---|---|---|---|---|
| Gate 1 — Security & Stability | Secrets removed, Fail-fast Prod Config, SymPy AST sandbox & timeout, EXIF strip, PII log scrub, Magic Links, CSP/RateLimit | Automated Ready | `pytest`, `SECURITY.md`, `backend/alembic/postgres_rls_and_role.sql` | Engineering |
| Gate 2 — Data, Auth & Child Safety | 34 ORM tables via Alembic `0001`–`0002`, RBAC/PIN auth, Consent enforcement, Guardian summary, Anonymised Research CSV, DPDP notice/export/delete | Automated Ready / Legal Pending | Code & migrations verified; `HT-04`, `HT-05`, `HT-06` Pending in `HUMAN_TASKS.md` | Legal / School (_TBD_) |
| Gate 3 — Real-Student Accuracy & Curriculum Engine | 160 parametric templates, 12-node DAG, Daily Session, Hint Ladder, 3/10/30 spaced retest, CMS gate, fairness slices | Fixtures Pass / Real Field Data & Hindi Review Pending | `evaluate_real.py` passes on sample CSV (`PLACEHOLDER_SAMPLE_ONLY`); `HT-01`, `HT-02`, `HT-07` Pending | Maths Lead / Hindi Lead (_TBD_) |
| Gate 4 — Accessibility & PWA | Semantic UI, Spoken Math, Saved Dyslexia/Spacing/Contrast prefs, Offline queue & SW, live browser `axe-core` & 200% zoom | Automated Ready / Field AT Pending | `npm test` + Playwright `axe-core`; `HT-08` (NVDA/TalkBack/VoiceOver & blind learners) Pending | Accessibility Lead (_TBD_) |
| Gate 5 — Pilot & Supportability | Teacher class manager, Attention & 5-min reteach plan, Printable EN/HI PDF worksheets, feedback triage, opt-in reminders | Automated Ready / Pilot Pending | Endpoints & UI verified; `HT-03`, `HT-09` Pending | Support / School (_TBD_) |
| Gate 6 — CI, Infra & Ops | GitHub CI, Dockerfiles, Runbook, Load test, Cost/per-user AI caps & Kill switch | Repo Artifacts Ready / Staging Pending | `.github/workflows/ci.yml`, `docker-compose.yml`, `RUNBOOK.md`, `load_test.py`; managed Postgres deploy & `HT-10`/`HT-11` Pending | Ops Owner (_TBD_) |
| Gate 7 — Final Sign-Off | Combined go/no-go decision for public school pilot | **NO-GO for public launch until `HT-01`..`HT-11` signed off** | Safe for local/staging evaluation; complete `HUMAN_TASKS.md` before school rollout | Product Owner (_TBD_) |
