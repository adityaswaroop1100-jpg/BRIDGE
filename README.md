# BRIDGE

**BRIDGE** finds the exact wrong rule behind a Class 6–10 algebra student's mistakes, **proves** it with SymPy against their own working steps, teaches only the missing concept in Hindi or English (marked `NEEDS REVIEW` until human sign-off), verifies repair with **Immediate Twin Redo** & **Catch the Bug**, and confirms long-term retention via a **3 / 10 / 30-day spaced retest** scheduler and **Knowledge DNA**.

## Core Architecture & Features
- **Deterministic SymPy Engine (`backend/app/engine/`)**: Zero LLM-guessed grading. 15 misconception bug rules (`bugs.py`), 160 parametric problem templates (`templates.py`: 120 algebra + 40 Class 6–8 foundation), 12-node concept DAG (`concept_graph.py`), AST-bounded parser (`parser.py`), and bilingual spoken math (`spoken_math.py`).
- **Student Daily Loop (`backend/app/routes/sessions.py`, `HomePage.tsx`, `KnowledgeDnaPage.tsx`)**: Daily 10-minute plan mixing due retests, active bugs, and foundation gaps; 2-step Hint Ladder locking worked solutions until attempt submission; automatic 60s fix + twin redo; calm zero-leaderboard design with opt-in streaks (OFF by default) and saved display/reading/audio preferences.
- **Teacher & Content Governance (`backend/app/routes/ops_cms.py`, `TeacherHeatmapPage.tsx`)**: Strict per-teacher classroom isolation, passwordless 15-min single-use Magic Links, class practice assignment, Attention + 5-min reteach plans, bilingual & large-print PDF worksheets with SymPy answer keys, Content CMS publish gate (`draft -> reviewed -> live`), Guardian weekly summaries + consent-gated reminders, and anonymised Research Mode CSV exports.
- **Database & Migrations (`backend/app/models.py`, `backend/alembic/`)**: 34 SQLAlchemy tables managed with Alembic (`0001`–`0002`), PostgreSQL 16 production support (plus RLS script `postgres_rls_and_role.sql`), and SQLite local dev (`backend/bridge.db`).

## Setup & Run

### 1. Backend (FastAPI + SymPy)
```bash
cd backend
.venv/bin/alembic upgrade head
.venv/bin/uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

### 3. Automated Checks
```bash
cd backend && .venv/bin/pytest -v
cd backend && PYTHONPATH=. .venv/bin/python scripts/evaluate_real.py
cd backend && PYTHONPATH=. .venv/bin/python scripts/check_go_no_go.py
cd frontend && npm test && npm run build && npm run test:e2e
```

## Documentation & Governance
- [GAP_REPORT.md](file:///Users/adityaswaroop/Desktop/Bridge/GAP_REPORT.md) & [HUMAN_TASKS.md](file:///Users/adityaswaroop/Desktop/Bridge/HUMAN_TASKS.md) — Audit & pending human tasks (`HT-01`..`HT-11`, never auto-closed)
- [ARCHITECTURE.md](file:///Users/adityaswaroop/Desktop/Bridge/ARCHITECTURE.md) & [SECURITY.md](file:///Users/adityaswaroop/Desktop/Bridge/SECURITY.md) — System design, SymPy sandbox, Auth, PII scrub, Postgres RLS
- [PRIVACY.md](file:///Users/adityaswaroop/Desktop/Bridge/PRIVACY.md) & [ACCESSIBILITY.md](file:///Users/adityaswaroop/Desktop/Bridge/ACCESSIBILITY.md) — DPDP alignment, Guardian controls, saved display preferences, manual NVDA/TalkBack script
- [CONTENT_SOURCES.md](file:///Users/adityaswaroop/Desktop/Bridge/CONTENT_SOURCES.md) & [LIMITATIONS.md](file:///Users/adityaswaroop/Desktop/Bridge/LIMITATIONS.md) — Source registry (`pending_check` preserved) & honest scope boundaries
- [LAUNCH_CHECKLIST.md](file:///Users/adityaswaroop/Desktop/Bridge/LAUNCH_CHECKLIST.md), [GO_NO_GO.md](file:///Users/adityaswaroop/Desktop/Bridge/GO_NO_GO.md), [DISASTER_RECOVERY.md](file:///Users/adityaswaroop/Desktop/Bridge/DISASTER_RECOVERY.md), & [RUNBOOK.md](file:///Users/adityaswaroop/Desktop/Bridge/RUNBOOK.md)
