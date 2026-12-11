"""Automated technical Go/No-Go verifier for BRIDGE repository artifacts and gates.

Explicitly reports technical checks separately from human-only tasks in HUMAN_TASKS.md.
"""

from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
BACKEND = ROOT / "backend"
FRONTEND = ROOT / "frontend"

REQUIRED_DOCS = [
    "GAP_REPORT.md",
    "HUMAN_TASKS.md",
    "ARCHITECTURE.md",
    "SECURITY.md",
    "PRIVACY.md",
    "ACCESSIBILITY.md",
    "DISASTER_RECOVERY.md",
    "CONTENT_SOURCES.md",
    "RUNBOOK.md",
    "LIMITATIONS.md",
    "LAUNCH_CHECKLIST.md",
    "GO_NO_GO.md",
    "LICENSE",
    "Dockerfile",
    "docker-compose.yml",
    ".github/workflows/ci.yml",
    "backend/.env.example",
    "frontend/.env.example",
]


def _check_docs() -> list[str]:
    missing = [rel for rel in REQUIRED_DOCS if not (ROOT / rel).exists()]
    return missing


def _check_no_committed_secrets() -> list[str]:
    violations: list[str] = []
    scan_paths = [
        FRONTEND / "src" / "firebase" / "config.ts",
        BACKEND / ".env.example",
        FRONTEND / ".env.example",
    ]
    key_pattern = re.compile(r"AIza[0-9A-Za-z_-]{30,}")
    for path in scan_paths:
        if path.exists() and key_pattern.search(path.read_text(encoding="utf-8")):
            violations.append(str(path.relative_to(ROOT)))
    return violations


def _count_pending_human_tasks() -> int:
    ht = ROOT / "HUMAN_TASKS.md"
    if not ht.exists():
        return -1
    return sum(
        1
        for line in ht.read_text(encoding="utf-8").splitlines()
        if re.search(r"\|\s*\*{0,2}Pending\*{0,2}\s*\|", line)
    )


def main() -> int:
    missing = _check_docs()
    secret_leaks = _check_no_committed_secrets()
    pending_humans = _count_pending_human_tasks()

    eval_res = subprocess.run(
        [sys.executable, str(BACKEND / "scripts" / "evaluate_real.py"), "--min-accuracy", "0.80"],
        cwd=str(BACKEND),
        capture_output=True,
        text=True,
    )

    print("=== BRIDGE Automated Technical Go/No-Go Check ===")
    print(f"1. Required readiness files present: {'PASS' if not missing else f'FAIL (missing: {missing})'}")
    print(f"2. Zero hardcoded Firebase/Google keys in templates: {'PASS' if not secret_leaks else f'FAIL ({secret_leaks})'}")
    print(f"3. Real/labeled diagnostic benchmark >=80%: {'PASS' if eval_res.returncode == 0 else 'FAIL'}")
    if eval_res.stdout.strip():
        print(f"   {eval_res.stdout.strip().splitlines()[-1]}")
    print(f"4. Human-only tasks still Pending in HUMAN_TASKS.md: {pending_humans} (Human sign-off required before public launch)")

    technical_ok = (not missing) and (not secret_leaks) and (eval_res.returncode == 0)
    print(f"TECHNICAL_GATES={'PASS' if technical_ok else 'FAIL'} | HUMAN_GATES_PENDING={pending_humans}")
    return 0 if technical_ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
