# BRIDGE Content Sources & Rights Registry

Every question, lesson, template, chapter summary, and past-paper reference must have an explicit source, licence/permission status, and credit text before live publication. Items marked `pending_check` remain blocked from `"live"` status by the Content CMS gate (`POST /api/cms/publish`) and require human verification in [HUMAN_TASKS.md](file:///Users/adityaswaroop/Desktop/Bridge/HUMAN_TASKS.md) (`HT-06` / `HT-07`).

| Item Type | Scope | Source | Licence Status | Credit / Action Needed |
|---|---|---|---|---|
| Questions (`q-bs-1..5`, `q-qd-1..5`, `q-ex-1..9`, `free-homework`) | 20 practice items | Original items aligned with Class 8–10 Algebra | `approved` | Original phrasing; verify school alignment |
| Lessons (`lesson_1..lesson_15`, EN & HI) | 15 Hindi & 15 English 60-second fixes (`status="draft"`, `review_badge="NEEDS REVIEW"`) | BRIDGE Original Authoring | `pending_check` | Native Hindi & pedagogy sign-off required (`HT-07`) |
| Parametric Problem Templates (`tpl-*`) | 120 bug templates + 40 Class 6–8 foundation templates (`status="draft"`) | BRIDGE SymPy Parametric Engine (`templates.py`) | `pending_check` | Educator review of wordings & Hindi labels (`HT-07`) |
| Concept DAG Nodes (`c6_*..c10_*`) | 12 concept nodes & 3-question mini-checks (`status="draft"`) | BRIDGE Concept Graph (`concept_graph.py`) | `pending_check` | Syllabus sequencing & Hindi review (`HT-07`) |
| Study Hub Topics (`study_materials.json`) | 12 video-linked Class 8–10 topics + YouTube embeds (`youtube-nocookie.com`) | Third-party YouTube URLs + original quiz cards | `pending_check` | Channel linking/permission & syllabus verification (`HT-06`) |
| CBSE & ICSE Syllabus (`syllabus_cbse_icse.json`) | 145 chapters (Class 8–10 Maths, Science, Physics, Chemistry, Biology) + playlist URLs | NCERT/CBSE & CISCE chapter outlines + third-party links | `pending_check` | Confirm curriculum outline & video embed terms (`HT-06`) |
| Past Paper Links (`pp-1..pp-8`) | 8 CBSE/NCERT reference metadata links | CBSE Standard/Basic 2023–2024, NCERT Class 9 Exemplar | `pending_check` | Confirm exam board attribution & reuse permissions (`HT-06`) |
