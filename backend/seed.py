"""Fixture facility → database → one assessment. Idempotent.

    python -m backend.seed            # create if missing, assess once
    python -m backend.seed --reset    # drop the file first

Block 1 (Krushna). Writes through repo.save_facility so the seed path and the
API path are the same code, then runs usecases.assess.build and stores the
snapshot with trigger="seed". That first snapshot must equal
app/src/data/assessment.json — the same test as tests/test_assess_matches_fixture.py,
run against the database.
"""
from __future__ import annotations

import argparse

from . import config


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--reset", action="store_true", help="delete the database file first")
    args = ap.parse_args()
    if args.reset:
        for suffix in ("", "-wal", "-shm"):
            p = config.DB_PATH.with_name(config.DB_PATH.name + suffix)
            if p.exists():
                p.unlink()
    raise NotImplementedError("Block 1: save casting_unit(), assess, store snapshot")


if __name__ == "__main__":
    raise SystemExit(main())
