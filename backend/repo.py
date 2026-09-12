"""Facility ⇄ rows. The only file that writes SQL for engine tables.

Block 1 (Krushna). The shape is fixed by docs/BACKEND.md § 3: a Measured is
four columns, enums are stored by value, and schema.py's validators run in
load_facility() on the way out — the database never re-expresses them.

Acceptance: tests/test_repo_roundtrip.py —
    save_facility(con, casting_unit()); load_facility(con, "fac-001") == casting_unit()
"""
from __future__ import annotations

import sqlite3

from domain.schema import Facility


def load_facility(con: sqlite3.Connection, facility_id: str) -> Facility:
    raise NotImplementedError("Block 1: rows → Facility (validated by schema.py)")


def save_facility(con: sqlite3.Connection, facility: Facility,
                  tariff_inr_per_kwh: float, melted_total_t: float | None) -> None:
    raise NotImplementedError("Block 1: Facility → rows, inside BEGIN IMMEDIATE")


def save_assessment(con: sqlite3.Connection, facility_id: str, document: dict,
                    trigger: str, trigger_ref: str | None, input_hash: str) -> str:
    """Insert one snapshot row; return its id."""
    raise NotImplementedError("Block 1")


def latest_assessment(con: sqlite3.Connection, facility_id: str) -> dict | None:
    raise NotImplementedError("Block 1")
