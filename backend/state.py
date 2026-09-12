"""UI-state tables ⇄ rows: layout, pipe, plan_task, employee, profile, notify_prefs.

Block 1 (Neel). Nothing here carries a figure; if a function in this file
ever reads or writes a kWh, a tonne or a rupee, it is in the wrong file.

Each resource is small and the client holds the whole thing, so every PUT
replaces the whole document (docs/BACKEND.md § 5). Merge semantics are where
"which tab wins" bugs come from.
"""
from __future__ import annotations

import sqlite3


def get_layout(con: sqlite3.Connection, facility_id: str) -> dict[str, dict]:
    raise NotImplementedError("Block 1: {nodeId: {x, y, label?, sprite?, callout?, location?, typeLabel?}}")


def put_layout(con: sqlite3.Connection, facility_id: str, layout: dict[str, dict]) -> None:
    raise NotImplementedError("Block 1")


def get_pipes(con: sqlite3.Connection, facility_id: str) -> list[dict]:
    raise NotImplementedError("Block 1")


def put_pipes(con: sqlite3.Connection, facility_id: str, pipes: list[dict]) -> None:
    raise NotImplementedError("Block 1")


def get_plan(con: sqlite3.Connection, facility_id: str) -> list[dict]:
    raise NotImplementedError("Block 2: seeds from the latest assessment when empty")


def put_plan(con: sqlite3.Connection, facility_id: str, tasks: list[dict]) -> None:
    raise NotImplementedError("Block 2")
