# BRIDGE Accessibility Statement & Testing Protocol

BRIDGE is designed for inclusive access by blind, low-vision, dyslexic, and Hindi/English learners across Universal Visual Mode and Voice-First Mode.

## Implemented Technical Controls

- **Semantic Structure & Keyboard Navigation (`frontend/src/App.tsx`, `Navbar.tsx`)**:
  - Landmarks (`<header>`, `<nav>`, `<main id="main-content" tabIndex={-1}>`), skip-to-content link, programmatic focus transfer on route changes, and synchronized `document.title`.
  - Dynamic `<html lang="hi" | "en">` synchronization for screen-reader voice switching (`App.tsx`).
  - `aria-live="polite"` status announcements and minimum 44x44 px touch targets on primary interactive controls.
- **Spoken Algebra (`backend/app/engine/spoken_math.py`, `frontend/src/voice/speech.ts`)**:
  - Converts algebraic syntax (e.g. `(x + 3)^2`, fractions, square roots) into child-friendly spoken Hindi and English (`POST /api/attempts/spoken`), with stop/read controls (`StepConfirmEditor.tsx`).
- **Saved Visual, Reading & Motor Preferences (`frontend/src/index.css`, `KnowledgeDnaPage.tsx`)**:
  - Persisted per user (`GET/PATCH /api/students/{id}/preferences`): **Dyslexia-Friendly Spacing** (`dyslexia-friendly`), **Line Spacing** (`normal` / `relaxed` / `wide`), **Narrow Reading Column** (`58ch`), **High-Contrast Palette** (`high-contrast`), **Explanation Reading Level** (`standard` / `simple`), **Voice Playback Speed** (`0.75x` / `1.0x` / `1.25x`), and OS `prefers-reduced-motion` support.
  - Gentle Daily Streaks remain **OFF by default** (`streaks_opt_in=false`); zero public leaderboards.
- **Automated Verification (`frontend/src/App.test.tsx`, `frontend/e2e/bridge.spec.ts`)**:
  - Verified in Vitest (`jsdom`) and live Chromium Playwright with `@axe-core/playwright` across Login Gate, Teacher Tab, Home, Study Hub, CBSE/ICSE Syllabus, Diagnostic/Proof, plus 360px mobile overflow and 200% browser font scaling checks.

## Known Accessibility Limitations & Open Items

- **Manual Screen-Reader Matrix Pending (`HT-08`)**: Real-device VoiceOver/TalkBack/NVDA keyboard & math-pronunciation sweeps across every multi-step screen are not automated by `axe-core` and remain pending human testing.
- **Hindi Audio & Simplification Drafts**: All Hindi UI strings inside new Session/Lesson fixes carry `NEEDS REVIEW` until human Hindi review (`HT-07`).
- **Low-End Android Web Speech Variance**: Some budget Android browsers lack offline Hindi TTS voices; typed/text readouts remain rendered alongside every spoken prompt.

## Required Manual Screen-Reader & Real-Learner Verification (`HT-08`)

1. **NVDA + Chrome / Firefox (Windows)**: Navigate Daily Session, Hint Ladder, Diagnostic, Proof, Lesson, and Voice-First tabs using `Tab`, `H`, and `D` keys; confirm Hindi math reads in Devanagari Hindi voice and English reads cleanly without reading raw `^` or `*` noise.
2. **TalkBack + Chrome (Low-cost Android)** & **VoiceOver (iOS/macOS)**: Test with CPU 4x / Slow 3G throttling on mobile viewport (`360px` width); confirm touch targets (`>=44px`), 200% text enlargement, step confirmation editing, and retest submission without horizontal scroll overflow.
3. **3–5 Blind/Low-Vision Class 8–10 Learners**: Complete one full diagnostic-to-retest loop unassisted and record task completion rate, blockers, and audio pacing issues.
