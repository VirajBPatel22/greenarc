"""The four reads and the one write of Block 1, over a seeded database."""
from __future__ import annotations

import json

import pytest

from backend import ROOT, config, db
from backend.seed import seed

FIXTURE = ROOT / "app" / "src" / "data" / "assessment.json"


@pytest.fixture()
def seeded(client):
    c = db.connect(config.DB_PATH)
    seed(c)
    c.close()
    return client


def test_list_and_get_facility(seeded):
    assert seeded.get("/api/v1/facilities").json() == [
        {"id": "fac-001", "name": "Illustrative casting unit",
         "sector": "non_ferrous_casting", "district": "Rajkot"}]
    f = seeded.get("/api/v1/facilities/fac-001").json()
    assert f["id"] == "fac-001" and len(f["nodes"]) == 8
    assert f["nodes"][3]["load_factor"] == 0.30          # u-hold, in declared order
    assert f["tariffInrPerKwh"] == 7.5 and f["meltedTotalT"] == 780.0
    r = seeded.get("/api/v1/facilities/fac-404")
    assert r.status_code == 404 and r.json()["detail"] == "no facility 'fac-404'"


def test_latest_assessment_is_the_fixture(seeded):
    doc = seeded.get("/api/v1/facilities/fac-001/assessment").json()
    expected = {k: v for k, v in json.loads(FIXTURE.read_text()).items() if not k.startswith("_")}
    for key in expected:
        assert doc[key] == expected[key], key
    assert doc["trigger"] == "seed" and doc["id"] and doc["createdAt"].endswith("Z")


def test_assess_returns_the_existing_snapshot_when_nothing_changed(seeded):
    before = seeded.get("/api/v1/facilities/fac-001/assessment").json()["id"]
    r = seeded.post("/api/v1/facilities/fac-001/assess")
    assert r.status_code == 200 and r.json()["id"] == before
    assert seeded.get("/api/v1/health").json()["snapshots"] == 1


def test_assess_recomputes_after_a_change_and_the_history_grows(seeded):
    c = db.connect(config.DB_PATH)
    c.execute("UPDATE node SET load_factor = 0.45 WHERE id = 'u-hold'")
    c.close()
    r = seeded.post("/api/v1/facilities/fac-001/assess", json={"trigger": "manual"})
    assert r.status_code == 200
    doc = r.json()
    # 60 kW × 6,000 h × (0.45 − 0.30) = 54,000 kWh more attributable, so a smaller gap
    assert doc["closure"]["attributableKwh"] == 731_808 + 54_000
    assert doc["closure"]["gapKwh"] == 156_192 - 54_000
    assert doc["trigger"] == "manual"
    hist = seeded.get("/api/v1/facilities/fac-001/assessments").json()
    assert [h["trigger"] for h in hist] == ["seed", "manual"]
    assert hist[1]["closureGapKwh"] == 156_192 - 54_000
    assert seeded.get(f"/api/v1/facilities/fac-001/assessments/{doc['id']}").json()["id"] == doc["id"]
    assert seeded.get("/api/v1/facilities/fac-001/assessments/nope").status_code == 404


def test_a_stored_row_the_schema_rejects_is_a_422_with_the_validators_sentence(seeded):
    c = db.connect(config.DB_PATH)
    c.execute("UPDATE node SET load_factor = NULL WHERE id = 'u-hold'")
    c.close()
    r = seeded.post("/api/v1/facilities/fac-001/assess")
    assert r.status_code == 422
    assert "process node 'u-hold' has a partial rating; missing load_factor" in r.json()["detail"]


def test_no_assessment_yet_is_a_404_that_says_what_to_do(client):
    r = client.get("/api/v1/facilities/fac-001/assessment")
    assert r.status_code == 404 and "POST /facilities/fac-001/assess" in r.json()["detail"]
