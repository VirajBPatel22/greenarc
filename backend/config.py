"""Settings. Two of them, from the environment, with defaults that run the demo.

Kept as a plain module rather than pydantic-settings so the backend has no
dependency the engine does not already have. If a third setting appears,
this is still the place.
"""
from __future__ import annotations

import os
from pathlib import Path

from . import ROOT

#: The single SQLite file. Git-ignored; `python -m backend.seed` recreates it.
DB_PATH = Path(os.environ.get("GREENARC_DB", ROOT / "backend" / "greenarc.db"))

#: The Vite dev server, so the client can hit :8000 directly during
#: development. In the normal setup Vite proxies /api and this is unused.
CORS_ORIGINS = [
    o.strip()
    for o in os.environ.get("GREENARC_CORS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    if o.strip()
]

API_PREFIX = "/api/v1"
