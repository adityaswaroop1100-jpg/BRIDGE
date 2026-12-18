<p align="center">
  <img src="frontend/public/favicon.svg" alt="BRIDGE Logo" width="84" height="84" />
</p>

<h1 align="center">BRIDGE</h1>

<p align="center">
  <strong>Neuro-Symbolic Class 8–10 Algebra &amp; Science Companion — SymPy verifies every step, interactive visuals teach every concept, and Gemini 2.5 Flash explains without hallucinations.</strong>
</p>

<p align="center">
  <a href="https://bridge-algebra-khaki.vercel.app"><strong>Live Demo ↗</strong></a>
</p>

<p align="center">
  <a href="https://github.com/adityaswaroop1100-jpg/BRIDGE/actions/workflows/ci.yml">
    <img src="https://github.com/adityaswaroop1100-jpg/BRIDGE/actions/workflows/ci.yml/badge.svg" alt="BRIDGE CI" />
  </a>
  <img src="https://img.shields.io/badge/Python-3.12%20%7C%20FastAPI-2563EB" alt="FastAPI" />
  <img src="https://img.shields.io/badge/React-TypeScript%20%7C%20Vite-4F46E5" alt="React + Vite" />
  <img src="https://img.shields.io/badge/WCAG%202.2%20AA-axe--core%200%20violations-16A34A" alt="WCAG 2.2 AA" />
</p>

---

Most homework apps either give away the final answer or rely on an LLM that hallucinates basic algebra. **BRIDGE** takes a student's multi-line working (typed, spoken, or snapped from a notebook), checks every line transition with **SymPy**, pinpoints the exact step where the math broke, and matches it against **31 deterministic algebra misconception rules**.

Once a mistake is caught, BRIDGE routes the student straight to a 60-second bilingual micro-lesson, verifies repair with an immediate twin problem, and schedules **3 / 10 / 30-day spaced retests** so the fix actually sticks.

## Preview

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/images/login-dark.png" alt="BRIDGE Login Page" />
      <br /><sub><b>Zero-PII Student Login</b> — Class code + PIN only (no email or phone required)</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/images/check-steps.png" alt="Check Steps with SymPy & OCR" />
      <br /><sub><b>Notebook Photo & Step Checker</b> — Local Tesseract OCR + line-by-line SymPy proof</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/images/course-pathway.png" alt="BRIDGE 49-Skill Algebra Course" />
      <br /><sub><b>49-Skill Algebra Pathway</b> — Units 0–8, placement check & prerequisite routing</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/images/teacher-heatmap.png" alt="Teacher Class Heatmap & 5-Min Warm-Up" />
      <br /><sub><b>Teacher Heatmap & Warm-Ups</b> — Live class analytics, 5-min reteach & printable PDFs</sub>
    </td>
  </tr>
</table>

## What's Inside

- **Deterministic SymPy Engine + Grounded Gemini 2.5 Flash Tutor (`backend/app/engine/`, `backend/app/routes/ai_tutor.py`)**: AST-bounded math parser, 31 misconception rules (`B1`–`B15` core + `N1`–`N16` course rules), 160 parametric problem templates, a 49-skill + 4-mastery-set course DAG (`Units 0–8`), and an on-demand **Grounded AI Tutor** (`gemini-2.5-flash` with spend cap & deterministic offline fallback).
- **Interactive Class 10 Visual Science Lab (34 Topics)**: Organised into **Physics (15)**, **Chemistry (8)**, and **Biology (11)** with live interactive SVG simulations, tappable parts explorer, 4-tab teaching guide (*Concept & Formula*, *Steps*, *Exam & Quiz*, *oEmbed-verified in-site Video*), and an **Ask AI Tutor** grounded strictly in each diagram's `VisualSpec`.
- **CBSE Class 10 PYQ Archive**: **14 official 2022–2026 CBSE PDFs** (`cbse.gov.in`) + **40 analysed important board questions** (10 Math, 10 Physics, 10 Chemistry, 10 Biology) with marking-scheme step answers and labelled SVG diagrams.
- **Camera Scan & Offline-First PWA (`frontend/public/sw.js`)**: Snap handwritten work (`capture="environment"`), clean OCR output locally with Tesseract, and queue retest answers offline when school Wi-Fi drops.
- **Bilingual & Accessible by Default**: English and Hindi support (with `Noto Sans Devanagari` self-hosted), Voice-First readback & dictation, dyslexia-friendly spacing, high-contrast mode, Dark/Light themes, and zero third-party trackers.
- **Classroom Tools**: Per-teacher class codes, PIN resets, Exam-Marks-at-Stake estimator, 1-click 5-minute bilingual warm-up generator, large-print PDF worksheets with answer keys, and CSV exports.

## Running Locally

### Backend (FastAPI + SymPy)
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

### Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` (or `http://localhost:8000` after `npm run build`).  
In `DEMO_MODE=true`, click **Fill demo** on the login page (`BRDG9A` / `Aarav (Demo)` / `123456`).

### Docker
```bash
docker compose up --build
```

## Tests & Checks

```bash
# Backend unit & API tests + benchmark + go/no-go checks
cd backend
pytest -v
PYTHONPATH=. python scripts/evaluate_real.py --min-accuracy 0.80
PYTHONPATH=. python scripts/check_go_no_go.py

# Frontend unit tests, production build & Playwright E2E + axe-core
cd frontend
npm test
npm run build
npm run test:e2e
```

## Project Docs

- [ROUND2_SUBMISSION.md](ROUND2_SUBMISSION.md) — Complete Round 2 submission brief (overview, architecture, GenAI, data, security, scalability)
- [ARCHITECTURE.md](ARCHITECTURE.md) — System design, SymPy sandbox, and database schema
- [SECURITY.md](SECURITY.md) & [PRIVACY.md](PRIVACY.md) — Auth, PII scrubbing, and child-safe privacy controls
- [ACCESSIBILITY.md](ACCESSIBILITY.md) — WCAG 2.2 AA checklist and screen-reader testing guide
- [HUMAN_TASKS.md](HUMAN_TASKS.md) & [LIMITATIONS.md](LIMITATIONS.md) — Pending human sign-offs (Hindi review, syllabus verification, real handwriting dataset)
- [RUNBOOK.md](RUNBOOK.md) & [LAUNCH_CHECKLIST.md](LAUNCH_CHECKLIST.md) — Deployment and ops checklists

## Contributors

- [@adityaswaroop1100-jpg](https://github.com/adityaswaroop1100-jpg)
- [@phulreaditi](https://github.com/phulreaditi)
