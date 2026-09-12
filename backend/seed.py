"""Fixture facility → database → one assessment. Idempotent.

    python -m backend.seed            # create if missing, assess once
    python -m backend.seed --reset    # drop the file first

Writes through repo.save_facility so the seed path and the API path are the
same code, then runs usecases.assess.build and stores the snapshot with
trigger="seed". That first snapshot equals app/src/data/assessment.json —
tests/test_seed.py checks it against the database.

Running it twice does nothing the second time: if the latest snapshot's
input hash already matches the fixture, the facility is left alone and no
row is added. The engine is deterministic, so a matching hash is the same
answer.
"""
from __future__ import annotations

import argparse
import sqlite3
from pathlib import Path

from . import config, db, repo, state
from .usecases.assess import build

_INIT_PIPES = [
    {
        "id": "loop",
        "points": [{"x": 500, "y": 640}, {"x": 90, "y": 640},
                   {"x": 90, "y": 56}, {"x": 500, "y": 56}, {"x": 500, "y": 640}],
        "length": 1768,
        "connectedTo": ["entrance"],
    },
    {
        "id": "inner",
        "points": [{"x": 228, "y": 56}, {"x": 228, "y": 640}],
        "length": 584,
        "connectedTo": [],
    },
]


def seed(con: sqlite3.Connection) -> tuple[str, bool]:
    """Seed one connection. Returns (assessment id, created) — created is
    False when the fixture was already the latest state."""
    from tests.fixtures import MELTED_TOTAL_T, TARIFF_INR_PER_KWH, casting_unit

    f = casting_unit()
    h = repo.input_hash(f, TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    if repo.latest_input_hash(con, f.id) == h:
        return repo.latest_assessment(con, f.id)["id"], False

    repo.save_facility(con, f, TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    if not state.get_pipes(con, f.id):
        state.put_pipes(con, f.id, _INIT_PIPES)
    doc = build(f, TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    aid = repo.save_assessment(con, f.id, doc, trigger="seed", trigger_ref=None, input_hash=h)
    return aid, True


def reset(path: Path) -> None:
    for suffix in ("", "-wal", "-shm"):
        p = path.with_name(path.name + suffix)
        if p.exists():
            p.unlink()


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--reset", action="store_true", help="delete the database file first")
    args = ap.parse_args()

    if args.reset:
        reset(config.DB_PATH)

    con = db.connect(config.DB_PATH)
    db.apply_schema(con)
    aid, created = seed(con)
    doc = repo.get_assessment(con, aid)
    c, s = doc["closure"], doc["sec"]

    print(f"{'seeded' if created else 'already seeded'}  {config.DB_PATH}")
    print(f"assessment    {aid}  ({doc['trigger']}, {doc['createdAt']})")
    print(f"closure gap   {c['gapKwh']:,} kWh ({c['rho']:.1%})")
    print(f"SEC           {s['value']:,.0f} {s['unit']}, gamma {s['gamma']:.1%}")
    print(f"baseline      {doc['emissions']['baselineT']:,.0f} tCO2e")
    print(f"snapshots     {db.snapshot_count(con)}")
    con.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
