"""One SQLite connection, opened the way docs/BACKEND.md § 7 says.

- WAL so readers never block the writer.
- busy_timeout so a second writer waits instead of raising SQLITE_BUSY.
- autocommit (isolation_level=None) with explicit BEGIN IMMEDIATE in the
  repository, so the write lock is taken at the start of a transaction
  rather than upgraded halfway through.
- One connection, one process. There is no pool to manage and none is added.
"""
from __future__ import annotations

import sqlite3
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path

SCHEMA = Path(__file__).with_name("schema.sql")


def connect(path: Path) -> sqlite3.Connection:
    path.parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(path, check_same_thread=False, isolation_level=None)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA journal_mode = WAL")
    con.execute("PRAGMA busy_timeout = 5000")
    con.execute("PRAGMA foreign_keys = ON")
    con.execute("PRAGMA synchronous = NORMAL")
    return con


def apply_schema(con: sqlite3.Connection) -> None:
    """Idempotent: every statement in schema.sql is IF NOT EXISTS, and columns
    added since a database was created are added here. A column that already
    exists is the one error this swallows."""
    con.executescript(SCHEMA.read_text())
    for ddl in (
        "ALTER TABLE assessment ADD COLUMN attributable_kwh REAL NOT NULL DEFAULT 0",
        "ALTER TABLE assessment ADD COLUMN billed_kwh REAL NOT NULL DEFAULT 0",
        "ALTER TABLE assessment ADD COLUMN per_asset_json TEXT NOT NULL DEFAULT '[]'",
    ):
        try:
            con.execute(ddl)
        except sqlite3.OperationalError as e:
            if "duplicate column" not in str(e):
                raise


def snapshot_count(con: sqlite3.Connection) -> int:
    return con.execute("SELECT count(*) FROM assessment").fetchone()[0]


@contextmanager
def write(con: sqlite3.Connection) -> Iterator[sqlite3.Connection]:
    """A write transaction that takes the lock up front.

    BEGIN IMMEDIATE, not BEGIN: with WAL and a busy_timeout, a deferred
    transaction that reads first and writes later can still fail with
    "database is locked" when two writers race to upgrade. Taking the write
    lock at the start makes the timeout do its job.
    """
    con.execute("BEGIN IMMEDIATE")
    try:
        yield con
    except BaseException:
        con.execute("ROLLBACK")
        raise
    else:
        con.execute("COMMIT")
