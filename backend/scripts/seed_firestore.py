"""Seed public curriculum collections (questions, lessons, past_papers) into Cloud Firestore.

Uses Firestore REST API with an Admin/Owner OAuth bearer token (GOOGLE_OAUTH_ACCESS_TOKEN)
or runs a schema-validated dry run (--dry-run) offline.
"""

import argparse
import json
import os
from pathlib import Path
import urllib.error
import urllib.request

SEED_DIR = Path(__file__).resolve().parent.parent / "app" / "seed"


def _to_firestore_value(val):
    if val is None:
        return {"nullValue": None}
    if isinstance(val, bool):
        return {"booleanValue": val}
    if isinstance(val, int):
        return {"integerValue": str(val)}
    if isinstance(val, float):
        return {"doubleValue": val}
    if isinstance(val, list):
        return {"arrayValue": {"values": [_to_firestore_value(v) for v in val]}}
    if isinstance(val, dict):
        return {"mapValue": {"fields": {k: _to_firestore_value(v) for k, v in val.items()}}}
    return {"stringValue": str(val)}


def build_curriculum_documents() -> list[tuple[str, str, dict]]:
    """Build (collection, doc_id, fields_dict) tuples matching firestore.rules."""
    docs: list[tuple[str, str, dict]] = []

    questions = json.loads((SEED_DIR / "questions.json").read_text(encoding="utf-8"))
    for q in questions:
        docs.append(
            (
                "questions",
                q["id"],
                {
                    "id": q["id"],
                    "topic": q["topic"],
                    "text": q["text"],
                    "text_hi": q.get("text_hi") or q["text"],
                    "correct_answer": q["correct_answer"],
                    "solution_steps": q["solution_steps"],
                },
            )
        )

    lessons = json.loads((SEED_DIR / "lessons.json").read_text(encoding="utf-8"))
    for les in lessons:
        docs.append(("lessons", les["id"], les))

    papers = json.loads((SEED_DIR / "past_papers.json").read_text(encoding="utf-8"))
    for p in papers:
        docs.append(("past_papers", p["id"], p))

    return docs


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--project-id", default=os.getenv("FIREBASE_PROJECT_ID", "bridge-ghci-27"))
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    docs = build_curriculum_documents()
    if args.dry_run:
        counts: dict[str, int] = {}
        for col, _, _ in docs:
            counts[col] = counts.get(col, 0) + 1
        print(json.dumps({"dry_run": True, "project_id": args.project_id, "counts": counts}, indent=2))
        return 0

    token = os.getenv("GOOGLE_OAUTH_ACCESS_TOKEN", "").strip()
    if not token:
        print("Error: GOOGLE_OAUTH_ACCESS_TOKEN is not set (use --dry-run to validate offline).")
        return 1

    written = 0
    for col, doc_id, data in docs:
        url = (
            f"https://firestore.googleapis.com/v1/projects/{args.project_id}"
            f"/databases/(default)/documents/{col}/{doc_id}"
        )
        payload = json.dumps({"fields": {k: _to_firestore_value(v) for k, v in data.items()}}).encode("utf-8")
        req = urllib.request.Request(
            url,
            data=payload,
            method="PATCH",
            headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        )
        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                if resp.status < 300:
                    written += 1
        except urllib.error.HTTPError as exc:
            print(f"Failed writing {col}/{doc_id}: HTTP {exc.code} {exc.read().decode('utf-8', 'ignore')}")
            return 1

    print(f"Seeded {written} Firestore documents into project {args.project_id}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
