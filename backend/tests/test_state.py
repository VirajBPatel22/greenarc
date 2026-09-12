"""UI state: whole-document PUTs, defaults on first read, plan seeded from the assessment."""
from __future__ import annotations

import pytest

from backend import config, db
from backend.seed import seed

BASE = "/api/v1/facilities/fac-001"


@pytest.fixture()
def seeded(client):
    c = db.connect(config.DB_PATH)
    seed(c)
    c.close()
    return client


def test_layout_round_trip_and_unknown_keys_refused(seeded):
    assert seeded.get(f"{BASE}/layout").json() == {}
    body = {"u-melt": {"x": 500, "y": 128, "label": "MELT-01", "sprite": "beige", "callout": "right"},
            "u-hold": {"x": 228, "y": 508}}
    r = seeded.put(f"{BASE}/layout", json=body)
    assert r.status_code == 200 and r.json() == body
    assert seeded.get(f"{BASE}/layout").json()["u-melt"]["label"] == "MELT-01"
    assert seeded.put(f"{BASE}/layout", json={"u-melt": {"x": 1, "y": 2, "kwh": 5}}).status_code == 422
    assert seeded.put(f"{BASE}/layout", json={}).status_code == 200 and seeded.get(f"{BASE}/layout").json() == {}


def test_pipes_round_trip(seeded):
    pipes = [{"id": "loop", "points": [{"x": 0, "y": 0}, {"x": 10, "y": 0}], "length": 10, "connectedTo": ["entrance"]},
             {"id": "inner", "points": [{"x": 5, "y": 0}, {"x": 5, "y": 9}]}]
    r = seeded.put(f"{BASE}/pipes", json=pipes)
    assert r.status_code == 200
    got = seeded.get(f"{BASE}/pipes").json()
    assert [p["id"] for p in got] == ["loop", "inner"]
    assert got[1]["connectedTo"] == [] and got[1]["length"] is None
    assert seeded.put(f"{BASE}/pipes", json=[{"id": "x", "points": [{"x": 0, "y": 0}]}]).status_code == 422


def test_plan_is_seeded_from_the_assessment_then_owned_by_the_client(seeded):
    seeded.put(f"{BASE}/layout", json={"u-comp": {"x": 0, "y": 0, "label": "COMP-01"}})
    plan = seeded.get(f"{BASE}/plan").json()
    ids = {t["id"] for t in plan}
    assert "L4-closure" in ids and "macc-compressor_vsd" in ids
    assert len(plan) == 3 + 5                                              # losses + macc measures
    vsd = next(t for t in plan if t["id"] == "macc-compressor_vsd")
    assert vsd["deviceLabel"] == "COMP-01" and vsd["assigneeId"] == "e3" and vsd["source"] == "macc"
    # The engine attaches no node to the L1 material finding, so it lands on the facility card.
    l1 = next(t for t in plan if t["id"] == "L1-aluminium_primary")
    assert l1["deviceId"] == "fac-001" and l1["deviceLabel"] == "FAC-001" and l1["column"] == "critical"

    mine = [{**plan[0], "column": "progress"}, {"id": "user-1", "title": "Walk the compressor line", "deviceId": "u-comp",
                                                 "column": "overdue", "due": "2026-09-20", "assigneeId": "e2", "source": "user"}]
    r = seeded.put(f"{BASE}/plan", json=mine)
    assert r.status_code == 200 and [t["id"] for t in r.json()] == [plan[0]["id"], "user-1"]
    assert seeded.get(f"{BASE}/plan").json()[1]["deviceLabel"] == "COMP-01"
    assert seeded.put(f"{BASE}/plan", json=[{**mine[1], "due": "20/09/2026"}]).status_code == 422


def test_plan_before_any_assessment_says_what_to_do(client):
    c = db.connect(config.DB_PATH)
    from backend import repo
    from tests.fixtures import MELTED_TOTAL_T, TARIFF_INR_PER_KWH, casting_unit
    repo.save_facility(c, casting_unit(), TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    c.close()
    r = client.get(f"{BASE}/plan")
    assert r.status_code == 404 and "POST /facilities/fac-001/assess" in r.json()["detail"]


def test_workspace_defaults_then_overrides(client):
    assert client.get("/api/v1/workspace/profile").json()["employeeId"] == "GA-001"
    assert [e["id"] for e in client.get("/api/v1/workspace/employees").json()] == ["e1", "e2", "e3", "e4", "e5"]
    assert client.get("/api/v1/workspace/notify").json()["schedule"] == "anytime"

    p = {**client.get("/api/v1/workspace/profile").json(), "firstName": "Priya", "photo": ""}
    assert client.put("/api/v1/workspace/profile", json=p).json()["firstName"] == "Priya"
    two = client.get("/api/v1/workspace/employees").json()[:2]
    assert len(client.put("/api/v1/workspace/employees", json=two).json()) == 2
    assert client.put("/api/v1/workspace/employees", json=[{**two[0], "access": "Owner"}]).status_code == 422
    n = client.get("/api/v1/workspace/notify").json()
    n["muted"] = True
    assert client.put("/api/v1/workspace/notify", json=n).json()["muted"] is True
    assert client.get("/api/v1/workspace/notify").json()["muted"] is True
