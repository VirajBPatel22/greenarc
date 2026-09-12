"""GreenArc backend: FastAPI over SQLite around the pure engine.

The engine is not an installed package; its modules import each other as
`from domain import ...` with `engine/` on the path. `tools/make_fixture.py`
does the same insertion. Importing this package is enough to make
`from domain.schema import Facility` work everywhere under `backend/`.
"""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ENGINE = ROOT / "engine"
if str(ENGINE) not in sys.path:
    sys.path.insert(0, str(ENGINE))
