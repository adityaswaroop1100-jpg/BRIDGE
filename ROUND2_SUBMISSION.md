# BRIDGE — Round 2 Prototype Submission

**Live Prototype:** https://bridge-algebra-khaki.vercel.app  
**Repository:** https://github.com/adityaswaroop1100-jpg/BRIDGE  
**Demo Login (`DEMO_MODE`):** Class Code `BRDG9A` · Student `Aarav (Demo)` · PIN `123456`

---

## 1. Solution Overview & Key Features

**The Problem:** Class 8–10 CBSE/ICSE students lose 15–30% of board exam marks to repeating, undiagnosed step-level algebra misconceptions (e.g., `(x + 3)² = x² + 9` or sign-flip errors during transposition) and rote-memorised Science diagrams without conceptual intuition. Existing homework apps either give away answers, hallucinate math using ungrounded LLMs, or require student email/phone numbers that don't work on shared family phones.

**BRIDGE ("The Mistake Microscope")** solves this with a **Neuro-Symbolic Learning Companion** combining deterministic verification with grounded GenAI explanations:

- **Step-by-Step Algebra Checker & Camera OCR**: Students type, dictate, or snap a notebook photo (`capture="environment"`). Every line transition is checked by **SymPy** (AST-bounded sandbox) to pinpoint the exact broken step, match **31 deterministic misconception rules**, explain the fix with a **Grounded Gemini 2.5 Flash Tutor**, verify repair with a twin problem, and schedule **3 / 10 / 30-day spaced retests**.
- **49-Skill Structured Algebra Course (Units 0–8)**: Placement check, prerequisite DAG routing, and 160 parametric problem templates.
- **Interactive Class 10 Visual Science Lab (34 Topics)**: Organised into **Physics (15)**, **Chemistry (8)**, and **Biology (11)**. Every topic includes a live interactive SVG visual, tappable diagram parts, a structured 4-tab teaching guide (*Concept & Formula*, *Step-by-Step Walkthrough*, *Exam Mistakes & Self-Quiz*, and *oEmbed-Verified In-Site Explanation Video*), plus a **Grounded AI Diagram Tutor**.
- **CBSE Class 10 PYQ Archive**: **14 official CBSE board question paper PDFs (2022–2026)** from `cbse.gov.in` + **40 analysed high-weightage board questions** (10 Math, 10 Physics, 10 Chemistry, 10 Biology) with marking-scheme step answers, examiner tips, and labelled SVG diagrams.
- **Classroom & Teacher Tools**: Class heatmap, Exam-Marks-at-Stake estimator, 1-click 5-minute bilingual reteach warm-ups, large-print printable worksheets with answer keys, and CSV exports.

---

## 2. Technology Stack & System Architecture

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS 4, Self-Hosted Fonts (`Plus Jakarta Sans` + `Noto Sans Devanagari`), Offline PWA (`sw.js`), Playwright + `axe-core` |
| **Backend** | Python 3.12, FastAPI, SQLAlchemy, Alembic, SymPy (AST-bounded symbolic engine), Local Tesseract OCR |
| **GenAI** | Google **Gemini 2.5 Flash** (`gemini-2.5-flash`) with strict grounding, 8s timeout, daily USD spend cap, and deterministic offline fallback |
| **Deployment & CI** | Vercel (Serverless FastAPI + Static Edge Frontend), GitHub Actions CI, Docker Compose |

```mermaid
flowchart LR
  U["Student / Teacher Browser (PWA)"] -->|"Type / Voice / Camera Photo"| FE["React + Vite Frontend (92 KB gzip)"]
  FE -->|"POST /api/diagnose & /api/course"| API["FastAPI Backend"]
  FE -->|"GET /api/science-lab/visuals"| API
  FE -->|"POST /api/ai/explain"| AI["Grounded AI Tutor Route"]
  API -->|"AST-Bounded Sandbox"| SYMPY["SymPy Symbolic Engine (31 Bug Rules)"]
  API -->|"In-Memory OCR (Discarded)"| OCR["Tesseract OCR"]
  API --> DB["SQLAlchemy DB (SQLite / PostgreSQL)"]
  AI -->|"Strict Grounding Prompt + Spend Cap"| GEM["Gemini 2.5 Flash"]
  AI -.->|"Offline / No-Key Fallback"| OFF["Deterministic VisualSpec / SymPy Explainer"]
```

---

## 3. GenAI Models & Components Used (Neuro-Symbolic Architecture)

BRIDGE deliberately avoids the #1 flaw of EdTech AI tools—**LLM math and science hallucinations**—by separating **Verification** from **Explanation**:

1. **Deterministic Verification Layer (Zero Hallucinations)**:
   - **SymPy** verifies every algebra line transition and matches all 31 misconception rules.
   - **Curated `VisualSpec` JSON schemas** and physics/chemistry formulas drive all 34 Science Lab visuals.
2. **Grounded GenAI Layer (`gemini-2.5-flash` via `/api/ai/explain`)**:
   - **Science Lab AI Tutor**: Answers student follow-up questions strictly grounded in the active topic's `VisualSpec` (definition, formula, parts, steps, and common board mistakes). Explicitly refuses off-topic queries outside the diagram.
   - **Algebra Mistake Explainer**: Takes SymPy's verified `broken_line`, `expected_answer`, and `matched_bug` and generates warm, encouraging explanations or real-life analogies in English or Hindi—**never contradicting SymPy**.
   - **Cost & Reliability Guardrails**: Enforces `gemini_timeout_seconds = 8.0` and `gemini_daily_spend_cap_usd = 5.0` in `backend/app/config.py`, with a transparent `grounded-offline-engine` fallback so students are never blocked by network drops or quota limits.

---

## 4. Data Sources & Processing Approach

- **Official CBSE Board Papers**: 14 authentic Class 10 Mathematics (Standard & Basic) and Science PDFs (2022–2026) sourced from `cbse.gov.in`, paired with 40 analysed marking-scheme board questions and 40 original SVG diagrams.
- **Curriculum & Misconception Library**: 31 deterministic algebra misconception rules (`B1–B15`, `N1–N16`), 49-skill prerequisite DAG, and 160 parametric problem templates aligned to CBSE/ICSE Class 8–10 syllabi.
- **Science Lab Visuals & Videos**: 34 original `VisualSpec` diagrams (no copyrighted NCERT figures copied) + 34 authentic explanation videos from Manocha Academy, Khan Academy India, Magnet Brains, Physics Wallah, and BYJU'S—**every video ID verified via YouTube's official oEmbed API** for embeddability and topic accuracy.
- **Safe Processing**: Uploaded notebook photos are processed in-memory and discarded immediately; math strings pass through an AST-bounded parser before touching SymPy.

---

## 5. Security, Privacy & Responsible AI Considerations

- **Child-Safe Zero-PII Authentication**: Students sign in using only **Class Code + Nickname + 4–6 digit PIN**—no student email, phone number, OTP, or personal photo storage required.
- **Zero Trackers & Privacy-First Embeds**: No ads, no third-party analytics, no public leaderboards or streak guilt. Fonts and icons are self-hosted; Science Lab videos use click-to-play `youtube-nocookie.com` embeds (zero third-party requests until clicked).
- **Accessibility & Inclusion (WCAG 2.2 AA)**: Automated `axe-core` verification (0 violations), keyboard navigation, skip links, `aria-live` status announcements, bilingual English + Hindi (`Noto Sans Devanagari`), Voice-First mode, dyslexia-friendly spacing, high-contrast theme, and reduced-motion support.
- **Non-Shaming Tone**: Says *"Not yet"* instead of *"Wrong"* and celebrates repaired misconceptions calmly.

---

## 6. Scalability & Real-World Application

- **Built for Tier-2/Tier-3 Indian Classrooms & Shared Phones**:
  - **Fast & Low-Bandwidth**: ~92 KB gzipped entry JS, lazy-loaded routes & Firebase SDK (715 KB deferred), 68.5 KB compressed background, `content-visibility: auto` on long lists.
  - **Offline-First PWA**: Service worker (`sw.js`) caches static assets and queues spaced-retest answers offline for automatic sync when connectivity returns.
- **Low Marginal Cost at Scale**: Because SymPy handles 100% of step verification locally on CPU and Gemini 2.5 Flash is only invoked on-demand for short grounded explanations (~\$0.002/call with a hard daily cap), a school of 1,000 students can run BRIDGE for a few dollars per month.
- **Seamless Deployment Path**: Containerised FastAPI + SQLAlchemy backend scales cleanly from SQLite (demo/single-school) to managed PostgreSQL (district/state deployment), with multi-tenant teacher classrooms, PIN reset flows, and consented anonymised exports for educational research.
