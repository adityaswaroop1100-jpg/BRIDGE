"""Real-data evaluation harness with per-bug precision/recall, confusion, coverage, and fairness slices."""

from __future__ import annotations

import argparse
import csv
import json
from pathlib import Path
import sys

from app.engine.steps import locate_and_match

DEFAULT_CSV = Path(__file__).resolve().parent.parent / "app" / "seed" / "real_labeled.csv"


def evaluate_csv(csv_path: Path, slice_margin: float = 0.10) -> dict[str, object]:
    rows = list(csv.DictReader(csv_path.open(encoding="utf-8")))
    total = len(rows)
    covered = 0
    correct = 0

    tp: dict[str, int] = {}
    fp: dict[str, int] = {}
    fn: dict[str, int] = {}
    confusion: dict[str, dict[str, int]] = {}

    slice_dims = ["writing_tool", "paper_quality", "handwriting_style", "digit_script", "school_id"]
    slices: dict[str, dict[str, dict[str, int]]] = {d: {} for d in slice_dims}

    for row in rows:
        steps = [s.strip() for s in row["student_steps"].split("|") if s.strip()]
        truth = row["true_bug_or_none"].strip() or "none"
        diag = locate_and_match(steps)
        pred = diag.matching_bug_ids[0] if diag.matching_bug_ids else "none"

        if pred != "none":
            covered += 1

        is_hit = (truth == "none" and pred == "none") or (truth != "none" and truth in diag.matching_bug_ids)
        if is_hit:
            correct += 1
            if truth != "none":
                tp[truth] = tp.get(truth, 0) + 1
        else:
            if pred != "none":
                fp[pred] = fp.get(pred, 0) + 1
            if truth != "none":
                fn[truth] = fn.get(truth, 0) + 1

        confusion.setdefault(truth, {})[pred] = confusion.get(truth, {}).get(pred, 0) + 1

        for dim in slice_dims:
            val = (row.get(dim) or "unknown").strip()
            bucket = slices[dim].setdefault(val, {"total": 0, "correct": 0})
            bucket["total"] += 1
            if is_hit:
                bucket["correct"] += 1

    overall_acc = (correct / total) if total else 0.0
    coverage = (covered / total) if total else 0.0

    per_bug_metrics = {}
    for bug_id in sorted(set(list(tp.keys()) + list(fp.keys()) + list(fn.keys()))):
        t_pos = tp.get(bug_id, 0)
        f_pos = fp.get(bug_id, 0)
        f_neg = fn.get(bug_id, 0)
        prec = t_pos / (t_pos + f_pos) if (t_pos + f_pos) else 0.0
        rec = t_pos / (t_pos + f_neg) if (t_pos + f_neg) else 0.0
        per_bug_metrics[bug_id] = {
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "tp": t_pos,
            "fp": f_pos,
            "fn": f_neg,
        }

    flagged_slices = []
    slice_summary = {}
    for dim, groups in slices.items():
        slice_summary[dim] = {}
        for val, counts in groups.items():
            acc = counts["correct"] / counts["total"] if counts["total"] else 0.0
            slice_summary[dim][val] = {"total": counts["total"], "accuracy": round(acc, 4)}
            if overall_acc - acc > slice_margin:
                flagged_slices.append({"dimension": dim, "value": val, "accuracy": round(acc, 4)})

    return {
        "dataset": str(csv_path),
        "dataset_status": "PLACEHOLDER_SAMPLE_ONLY (HT-01 pending: collect 100+ consented real rows)" if total < 100 else "REAL_EVALUATION_SET",
        "total": total,
        "correct": correct,
        "accuracy": round(overall_acc, 4),
        "coverage": round(coverage, 4),
        "per_bug": per_bug_metrics,
        "confusion_matrix": confusion,
        "slices": slice_summary,
        "flagged_fairness_slices": flagged_slices,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Evaluate BRIDGE diagnosis engine on labeled CSV.")
    parser.add_argument("--csv", type=Path, default=DEFAULT_CSV)
    parser.add_argument("--min-accuracy", type=float, default=0.80)
    args = parser.parse_args()

    report = evaluate_csv(args.csv)
    print(json.dumps(report, indent=2))
    if float(report["accuracy"]) < args.min_accuracy:
        print(f"FAIL: accuracy {report['accuracy']} < threshold {args.min_accuracy}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
