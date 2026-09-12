from __future__ import annotations

import json
import sqlite3
from pathlib import Path

import pytest

import backend  # noqa: F401
from backend import ROOT, db, repo
from backend.seed import reset, seed

FIXTURE = ROOT / "app" / "src" / "data" / "assessment.json"


@pytest.fixture()
def con(tmp_path: Path) -> sqlite3.Connection:
    c = db.connect(tmp_path / "t.db")
    db.apply_schema(c)
    return c


def test_seed_stores_the_fixture_assessment(con):
    aid, created = seed(con)
    assert created
    stored = repo.get_assessment(con, aid)
    expected = {k: v for k, v in json.loads(FIXTURE.read_text()).items() if not k.startswith("_")}
    for key in expected:
        assert stored[key] == expected[key], f"section {key!r} differs"
    assert stored["trigger"] == "seed"
    assert db.snapshot_count(con) == 1


def test_seed_is_idempotent(con):
    a, first = seed(con)
    b, second = seed(con)
    assert first and not second
    assert a == b
    assert db.snapshot_count(con) == 1
    assert con.execute("SELECT count(*) FROM node").fetchone()[0] == 8


def test_seed_reseeds_after_the_facility_changed(con):
    seed(con)
    con.execute("UPDATE facility SET tariff_inr_per_kwh = 9.0")
    f = repo.load_facility(con, "fac-001")
    repo.save_assessment(con, "fac-001", repo.get_assessment(con, repo.latest_assessment(con, "fac-001")["id"]),
                         trigger="manual", trigger_ref=None, input_hash=repo.input_hash(f, 9.0, 780.0))
    _, created = seed(con)
    assert created
    assert repo.load_run_params(con, "fac-001") == (7.5, 780.0)
    assert repo.latest_assessment(con, "fac-001")["trigger"] == "seed"


def test_reset_removes_the_wal_family(tmp_path: Path):
    path = tmp_path / "x.db"
    c = db.connect(path)
    db.apply_schema(c)
    seed(c)
    c.close()
    assert path.exists()
    reset(path)
    assert not any(tmp_path.glob("x.db*"))


def test_health_counts_the_seeded_snapshot(client):
    from backend import config
    c = db.connect(config.DB_PATH)
    seed(c)
    c.close()
    assert client.get("/api/v1/health").json()["snapshots"] == 1
