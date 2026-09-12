"""The writes: every one recomputes, and a write the schema refuses never lands."""
from __future__ import annotations

import pytest

from backend import config, db
from backend.seed import seed

BASE = "/api/v1/facilities/fac-001"

HOLD = {"id": "u-hold", "name": "Holding furnaces", "role": "process", "node_class": "holding_furnace",
        "rated_kw": 60, "hours_per_year": 6000, "load_factor": 0.30, "tier": "T2"}


@pytest.fixture()
def seeded(client):
    c = db.connect(config.DB_PATH)
    seed(c)
    c.close()
    return client


def gap(client) -> int:
    return client.get(f"{BASE}/assessment").json()["closure"]["gapKwh"]


def test_put_node_moves_the_closure_gap_and_records_the_trigger(seeded):
    assert gap(seeded) == 156_192
    r = seeded.put(f"{BASE}/nodes/u-hold", json={**HOLD, "load_factor": 0.45})
    assert r.status_code == 200 and r.json()["load_factor"] == 0.45
    assert gap(seeded) == 156_192 - 54_000
    hist = seeded.get(f"{BASE}/assessments").json()
    assert [(h["trigger"], h["triggerRef"]) for h in hist] == [("seed", None), ("node", "u-hold")]


def test_a_partial_rating_is_refused_with_the_validators_sentence_and_nothing_changes(seeded):
    bad = {k: v for k, v in HOLD.items() if k != "load_factor"}
    r = seeded.put(f"{BASE}/nodes/u-hold", json=bad)
    assert r.status_code == 422
    assert "process node 'u-hold'" in r.json()["detail"] and "load_factor" in r.json()["detail"]
    assert seeded.get(BASE).json()["nodes"][3]["load_factor"] == 0.30      # rolled back
    assert seeded.get("/api/v1/health").json()["snapshots"] == 1


def test_post_node_adds_to_the_balance(seeded):
    new = {"id": "u-comp2", "name": "Second compressor", "role": "process", "node_class": "compressor",
           "rated_kw": 110, "hours_per_year": 5200, "load_factor": 0.42, "tier": "T3"}
    r = seeded.post(f"{BASE}/nodes", json=new)
    assert r.status_code == 201
    doc = seeded.get(f"{BASE}/assessment").json()
    assert doc["closure"]["attributableKwh"] == 731_808 + round(110 * 5200 * 0.42)
    assert any(a["nodeId"] == "u-comp2" for a in doc["closure"]["perAsset"])
    assert seeded.post(f"{BASE}/nodes", json=new).status_code == 409
    assert seeded.get(BASE).json()["nodes"][-1]["id"] == "u-comp2"        # appended, order kept


def test_a_field_error_names_the_field(seeded):
    r = seeded.put(f"{BASE}/nodes/u-hold", json={**HOLD, "role": "proces", "rated_kw": "lots"})
    assert r.status_code == 422
    assert r.json()["detail"] == ("role: Input should be 'input', 'process' or 'output'; "
                                  "rated_kw: Input should be a valid number, unable to parse string as a number")
    assert [e["loc"] for e in r.json()["errors"]] == [["body", "role"], ["body", "rated_kw"]]


def test_put_on_a_missing_node_is_404_and_id_mismatch_is_422(seeded):
    assert seeded.put(f"{BASE}/nodes/u-nope", json={**HOLD, "id": "u-nope"}).status_code == 404
    assert seeded.put(f"{BASE}/nodes/u-hold", json={**HOLD, "id": "u-melt"}).status_code == 422


def test_delete_node_recomputes_and_refuses_when_a_stream_points_at_it(seeded):
    s = {"id": "s1", "source": "in-ingot", "target": "u-melt", "kind": "material",
         "quantity": {"value": 480, "unit": "t", "tier": "T1"}}
    assert seeded.post(f"{BASE}/streams", json=s).status_code == 201
    r = seeded.delete(f"{BASE}/nodes/u-melt")
    assert r.status_code == 409 and "'s1'" in r.json()["detail"]
    assert seeded.delete(f"{BASE}/streams/s1").status_code == 204
    assert seeded.delete(f"{BASE}/nodes/u-hold").status_code == 204
    doc = seeded.get(f"{BASE}/assessment").json()
    assert doc["closure"]["attributableKwh"] == 731_808 - 108_000        # 60 × 6000 × 0.30
    assert seeded.delete(f"{BASE}/nodes/u-hold").status_code == 404


def test_billing_periods_sum_and_the_gap_follows(seeded):
    # The only bill cannot go: the engine has nothing to close against, so the
    # delete is refused with its sentence and the row is still there.
    r = seeded.delete(f"{BASE}/billing/2025-26")
    assert r.status_code == 422 and "no billing period carries an electricity reading" in r.json()["detail"]
    assert [p["label"] for p in seeded.get(BASE).json()["billing"]] == ["2025-26"]

    # Replace the annual bill with two halves: same total, same gap.
    h1 = {"label": "2025-H1", "electricity": {"value": 444000, "unit": "kWh", "tier": "T1", "source": "H1"}}
    h2 = {"label": "2025-H2", "electricity": {"value": 444000, "unit": "kWh", "tier": "T1", "source": "H2"}}
    assert seeded.post(f"{BASE}/billing", json=h1).status_code == 201
    assert seeded.post(f"{BASE}/billing", json=h2).status_code == 201
    assert seeded.delete(f"{BASE}/billing/2025-26").status_code == 204
    assert gap(seeded) == 156_192
    assert seeded.post(f"{BASE}/billing", json=h2).status_code == 409
    r = seeded.put(f"{BASE}/billing/2025-H2", json={**h2, "electricity": {**h2["electricity"], "value": 500000}})
    assert r.status_code == 200 and gap(seeded) == 156_192 + 56_000
    hist = seeded.get(f"{BASE}/assessments").json()
    assert [h["triggerRef"] for h in hist] == [None, "2025-H1", "2025-H2", "2025-26", "2025-H2"]


def test_patch_facility_changes_only_what_is_given(seeded):
    r = seeded.put(BASE, json={"tariffInrPerKwh": 9.0})
    assert r.status_code == 200 and r.json()["tariffInrPerKwh"] == 9.0
    assert r.json()["name"] == "Illustrative casting unit"
    doc = seeded.get(f"{BASE}/assessment").json()
    assert doc["facility"]["tariff"] == 9.0 and doc["closure"]["gapCostInr"] == round(156_192 * 9.0)
    assert seeded.put(BASE, json={"workers": 40}).status_code == 422       # extra="forbid"


def test_unknown_facility_everywhere(seeded):
    assert seeded.post("/api/v1/facilities/fac-9/nodes", json=HOLD).status_code == 404
    assert seeded.put("/api/v1/facilities/fac-9", json={"name": "x"}).status_code == 404
