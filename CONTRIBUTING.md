# Contributing to BRIDGE

Thanks for contributing to **BRIDGE**! Whether you're adding a new algebra misconception rule, improving Hindi/English translations, or polishing accessibility, here's how we work together.

## Branch & PR Workflow

1. Pull the latest `main`:
   ```bash
   git checkout main && git pull origin main
   ```
2. Create a short-lived branch:
   ```bash
   git checkout -b feat/your-change
   ```
3. Keep changes focused and run the checks before pushing:
   ```bash
   # Backend
   cd backend && pytest -v

   # Frontend
   cd frontend && npm test && npm run build
   ```
4. Open a Pull Request against `main` and fill out the PR checklist.

## Adding a New Algebra Misconception Rule

- Core rules live in `backend/app/engine/bugs.py`, and extended course rules live in `backend/app/engine/course_bugs.py`.
- Every rule must use deterministic SymPy AST matching (no LLM-guessed math verdicts).
- Keep any new Hindi text marked `NEEDS REVIEW` until a native reviewer signs off.
- Add at least one unit test in `backend/tests/`.
