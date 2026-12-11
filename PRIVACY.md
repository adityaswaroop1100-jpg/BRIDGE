# BRIDGE Privacy & Child Safety Notice (Draft Pending Legal Review)

> **Status:** Draft implementation aligned with India's Digital Personal Data Protection (DPDP) Act 2023 principles. Formal legal review (`HT-05`) and Support/Grievance Owner assignment (`HT-09`) remain **Pending** in [HUMAN_TASKS.md](file:///Users/adityaswaroop/Desktop/Bridge/HUMAN_TASKS.md) before school rollout.

## Data Minimization

- **Students (`POST /api/auth/join-class`, `POST /api/auth/register-student-self`)**: Students join classes or self-study using only a **pseudonymous nickname** and a PIN (class code optional for self-study) — no email address, phone number, Aadhaar/government ID, or date of birth is required.
- **Photo Metadata Stripping**: Handwritten uploads are stripped of EXIF/GPS metadata via PIL before processing and are processed transiently for step extraction rather than permanently archived by default.
- **PII Scrubbing (`backend/app/security.py`)**: `scrub_pii()` strips emails, 10–13 digit phone numbers, and Bearer tokens from diagnostic/feedback strings AND from application log records via `PIIScrubFilter`.

## Consent, Guardian Access, Reminders & Research Controls

- **Consent Tracking (`consents` table, `/api/auth/consent`, `/api/auth/consent/withdraw`)**: Minor participation records guardian/school/self consent version before attempt/retest storage (`ensure_active_consent` enforces active consent). Withdrawing consent sets `withdrawn_at` and blocks new storage / triggers erasure workflow.
- **Bilingual Child Privacy Notices (`GET /api/privacy/notices?lang=hi|en`)**: Summarizes data collected, retention duration (`RETENTION_DAYS`, default 365 days), and rights in Hindi and English.
- **Guardian View & Gentle Weekly Summaries (`GET /api/guardian/students`, `GET /api/guardian/summary/{student_id}`, `POST /api/guardian/unsubscribe/{token}`)**: Shows only linked-student repair & session counts (never rankings or peer comparison) with one-click unsubscribe.
- **Consent-Gated Reminder Preferences (`/api/reminders/subscribe`, `/api/reminders/send/{pref_id}`)**: Requires active `Consent`, obeys quiet hours (`21:00–07:00` default) and weekly caps (`<= 5/week`, default `3`), and logs to an abstract channel adapter (no hard-coded provider keys).
- **Research Mode Anonymised Export (`/api/research/export.csv`, `/api/research/usage`)**: Excludes non-consented learners, emits only irreversible salted SHA-256 hashes + numeric counts (zero names, emails, or free text), and aggregates daily event counts in `usage_counts`.
- **Data Export & Deletion (`GET /api/privacy/export/{user_id}`, `DELETE /api/privacy/delete/{user_id}`)**: Self/guardian/admin-authorized JSON export and cascaded soft-delete/anonymization, backed by `backend/scripts/retention_job.py` for automated retention expiry.
