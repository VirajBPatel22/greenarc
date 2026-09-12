"""save → load must give back the Facility the engine was handed, field for field.

The fixture is the published worked example, so this also proves the tables
can hold every kind of node the engine knows: a rated process unit, a
quantity-declared one, a material input with a factor key, an output with a
destination and a contamination grade.
"""
from __future__ import annotations

import sqlite3
from pathlib import Path

import pytest

import backend  # noqa: F401
from backend import db, repo
from domain.schema import Measured, Tier
from tests.fixtures import MELTED_TOTAL_T, TARIFF_INR_PER_KWH, casting_unit


@pytest.fixture()
def con(tmp_path: Path) -> sqlite3.Connection:
    c = db.connect(tmp_path / "t.db")
    db.apply_schema(c)
    return c


def test_round_trip_is_exact(con):
    f = casting_unit()
    repo.save_facility(con, f, TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    assert repo.load_facility(con, "fac-001") == f
    assert repo.load_run_params(con, "fac-001") == (TARIFF_INR_PER_KWH, MELTED_TOTAL_T)


def test_every_node_kind_survives(con):
    f = casting_unit()
    repo.save_facility(con, f, TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    back = {n.id: n for n in repo.load_facility(con, "fac-001").nodes}
    assert back["u-hold"].load_factor == 0.30            # rated process unit
    assert back["u-aux"].quantity == Measured(value=15000, unit="kWh", tier=Tier.ASSUMED)
    assert back["in-ingot"].factor_key == "aluminium_primary"
    assert back["in-ingot"].quantity.source == "purchase invoices"
    assert back["out-dross"].contamination == "low"
    assert back["out-dross"].destination.value == "sold"
    assert [n.id for n in repo.load_facility(con, "fac-001").nodes] == [n.id for n in f.nodes]


def test_second_save_replaces_the_graph(con):
    f = casting_unit()
    repo.save_facility(con, f, TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    nodes = [n.model_copy(update={"load_factor": 0.45}) if n.id == "u-hold" else n for n in f.nodes]
    edited = f.model_copy(update={"nodes": nodes})
    repo.save_facility(con, edited, TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    back = repo.load_facility(con, "fac-001")
    assert {n.id: n.load_factor for n in back.nodes}["u-hold"] == 0.45
    assert len(back.nodes) == len(f.nodes)
    assert con.execute("SELECT count(*) FROM facility").fetchone()[0] == 1


def test_a_bad_row_raises_the_validators_sentence(con):
    """The DB stores what it is given; schema.py decides on the way out."""
    repo.save_facility(con, casting_unit(), TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    con.execute("UPDATE node SET load_factor = NULL WHERE id = 'u-hold'")
    with pytest.raises(ValueError, match="process node 'u-hold' has a partial rating; missing load_factor"):
        repo.load_facility(con, "fac-001")


def test_streams_and_fuel_periods_round_trip(con):
    from domain.schema import BillingPeriod, Stream, StreamKind
    f = casting_unit()
    with_edges = f.model_copy(update={
        "streams": [Stream(id="s-melt", source="in-ingot", target="u-melt", kind=StreamKind.MATERIAL,
                           quantity=Measured(value=480, unit="t", tier=Tier.DOCUMENTED))],
        "billing": [BillingPeriod(label="2026-07",
                                  electricity=Measured(value=74000, unit="kWh", tier=Tier.DOCUMENTED, source="July bill"),
                                  fuel={"lpg": Measured(value=1200, unit="kg", tier=Tier.DOCUMENTED)},
                                  extraction_confidence=0.9)],
    })
    repo.save_facility(con, with_edges, TARIFF_INR_PER_KWH, None)
    back = repo.load_facility(con, "fac-001")
    assert back.streams == with_edges.streams
    assert back.billing == with_edges.billing
    assert repo.load_run_params(con, "fac-001") == (TARIFF_INR_PER_KWH, None)


def test_input_hash_tracks_the_inputs():
    f = casting_unit()
    h = repo.input_hash(f, TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    assert h == repo.input_hash(casting_unit(), TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    assert h != repo.input_hash(f, 8.0, MELTED_TOTAL_T)
    nodes = [n.model_copy(update={"load_factor": 0.45}) if n.id == "u-hold" else n for n in f.nodes]
    assert h != repo.input_hash(f.model_copy(update={"nodes": nodes}), TARIFF_INR_PER_KWH, MELTED_TOTAL_T)


def test_snapshots_store_summary_columns_and_come_back_in_order(con):
    repo.save_facility(con, casting_unit(), TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    closure = {"rho": 0.176, "gapKwh": 156192, "attributableKwh": 731808, "billedKwh": 888000,
               "perAsset": [{"nodeId": "u-melt", "name": "Melting furnace", "kwh": 528000, "tier": "T2"}]}
    doc = {"emissions": {"baselineT": 7894.0}, "closure": closure,
           "sec": {"value": 1480.0, "gamma": 0.287}, "bundle": {"capex": 1485000, "annualSaving": 2435092}}
    a = repo.save_assessment(con, "fac-001", doc, "seed", None, "h1")
    b = repo.save_assessment(con, "fac-001", {**doc, "closure": {**closure, "rho": 0.19, "gapKwh": 170000}}, "node", "u-hold", "h2")
    latest = repo.latest_assessment(con, "fac-001")
    assert latest["id"] == b and latest["trigger"] == "node" and latest["closure"]["rho"] == 0.19
    assert latest["createdAt"].endswith("Z")
    assert repo.latest_input_hash(con, "fac-001") == "h2"
    hist = repo.list_assessments(con, "fac-001")
    assert [h["id"] for h in hist] == [a, b]
    assert hist[1]["closureRho"] == 0.19 and hist[1]["triggerRef"] == "u-hold"
    assert hist[0]["perAsset"] == [{"nodeId": "u-melt", "kwh": 528000}] and hist[0]["billedKwh"] == 888000
    assert repo.get_assessment(con, a)["closure"]["rho"] == 0.176
    assert repo.latest_assessment(con, "nope") is None


def test_product_output_unit_is_its_own_column(con):
    """facility.product_unit ('t') and product_output.unit can differ; the
    round trip must not read one for the other."""
    f = casting_unit().model_copy(update={
        "product_unit": "t",
        "product_output": Measured(value=600000, unit="kg", tier=Tier.DOCUMENTED, source="despatch register"),
    })
    repo.save_facility(con, f, TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    back = repo.load_facility(con, "fac-001")
    assert back.product_unit == "t"
    assert back.product_output.unit == "kg"
    assert back == f


def test_unknown_facility_is_a_key_error(con):
    with pytest.raises(KeyError):
        repo.load_facility(con, "fac-404")
