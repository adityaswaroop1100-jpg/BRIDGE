# BRIDGE Scope & Known Limitations

1. **Supported Curriculum Scope**:
   - Deterministic SymPy step diagnosis and remedial repairs cover **15 core algebra misconception rules** (`bugs.py`) across 160 parametric problem templates (`templates.py`, including Class 6–8 integer/fraction/BODMAS foundations) and a 12-node concept DAG (`concept_graph.py`).
   - Geometry proofs, trigonometry, calculus, and open-ended prose problems remain outside SymPy diagnostic scope (Syllabus Hub & Study Hub links/notes are study companions and `pending_check` in `content_sources`).
2. **Real-Student Handwriting Accuracy (`HT-01`, `HT-02`)**:
   - Deterministic SymPy evaluation passes CI on local test fixtures (`backend/app/seed/real_labeled.csv`, currently `< 100` rows, explicitly labeled `PLACEHOLDER_SAMPLE_ONLY` by `evaluate_real.py`), **while collection of 100+ real consented student notebook photos (`HT-01`) and 2-teacher inter-annotator verification (`HT-02`) remain Pending human tasks**.
3. **Human Review of Hindi Text & Draft Content (`HT-06`, `HT-07`)**:
   - All seeded and template-generated Hindi copy and drafted 60-second lessons remain `status="draft"` and carry `"NEEDS REVIEW"`. The Content CMS (`POST /api/cms/publish`) blocks `"live"` promotion without a named reviewer and an `"approved"` `content_sources` entry.
4. **Offline Mode Boundaries**:
   - App shell, previously opened lessons, concept graph, daily session JSON, and Knowledge DNA cache offline (`frontend/public/sw.js`), and retest answers queue offline idempotently (`frontend/src/utils/offlineQueue.ts`).
   - Fresh photo transcription over Gemini requires connectivity (local Tesseract OCR and typed/voice step entry work without cloud calls).
5. **Web Speech API & Physical Assistive Tech Verification (`HT-08`)**:
   - Browser built-in Speech Synthesis/Recognition quality varies across low-end Android WebViews and Firefox desktop; typed fallbacks always remain available. Physical screen-reader testing (NVDA, TalkBack, VoiceOver) by blind/low-vision learners remains Pending (`HT-08`).
6. **External Communication Channels (`M7`)**:
   - Reminder preferences and opt-in scheduling use an abstract `ReminderChannelAdapter` with quiet hours and weekly caps; connecting external SMTP/WhatsApp/SMS providers requires server secrets and ops approval (`HT-10`).
