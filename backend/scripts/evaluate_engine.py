"""Diagnosis accuracy benchmark across the 45 labelled wrong solutions in seed/wrong_attempts.json."""

import json
from pathlib import Path
import time

from app.engine.steps import locate_and_match

SEED_PATH = Path(__file__).resolve().parent.parent / "app" / "seed" / "wrong_attempts.json"


def run_benchmark() -> dict[str, object]:
    attempts = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    total = len(attempts)
    matched = 0
    per_bug: dict[str, dict[str, int]] = {}
    t0 = time.perf_counter()

    for att in attempts:
        expected = att["expected_bug_id"]
        bucket = per_bug.setdefault(expected, {"total": 0, "matched": 0})
        bucket["total"] += 1

        diag = locate_and_match(att["steps"])
        if diag.broken_step_index is not None and expected in diag.matching_bug_ids:
            matched += 1
            bucket["matched"] += 1

    elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
    accuracy_pct = round((matched / total) * 100, 2) if total else 0.0
    return {
        "total_attempts": total,
        "matched": matched,
        "accuracy_pct": accuracy_pct,
        "elapsed_ms": elapsed_ms,
        "per_bug": per_bug,
    }


if __name__ == "__main__":
    summary = run_benchmark()
    print(json.dumps(summary, indent=2))
