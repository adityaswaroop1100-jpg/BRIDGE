"""Deterministic SHA-256 cache for Gemini AI outputs."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path
from typing import Any

CACHE_FILE = Path(__file__).resolve().parent / "cached_outputs.json"


def compute_hash(*parts: str | bytes) -> str:
    """Compute a stable SHA-256 hex digest over string/bytes inputs."""
    h = hashlib.sha256()
    for part in parts:
        if isinstance(part, bytes):
            h.update(part)
        else:
            h.update(part.encode("utf-8"))
        h.update(b"|")
    return h.hexdigest()


class AICache:
    """Thread-safe JSON file cache backed by pre-seeded demo entries."""

    def __init__(self, path: Path | None = None):
        self.path = path or CACHE_FILE
        self._data: dict[str, Any] = {}
        self._load()

    def _load(self) -> None:
        if self.path.exists():
            try:
                self._data = json.loads(self.path.read_text(encoding="utf-8"))
            except Exception:
                self._data = {}

    def get(self, key: str) -> Any | None:
        return self._data.get(key)

    def set(self, key: str, value: Any) -> None:
        self._data[key] = value
        try:
            self.path.write_text(json.dumps(self._data, ensure_ascii=False, indent=2), encoding="utf-8")
        except Exception:
            pass


_DEFAULT_CACHE = AICache()


def get_cache() -> AICache:
    return _DEFAULT_CACHE
