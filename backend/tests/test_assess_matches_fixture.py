"""The use-case must produce exactly what the client already renders.

app/src/data/assessment.json was written by tools/make_fixture.py from the
same engine. If this test fails, one of three things happened: the engine
changed and the fixture was not regenerated; the lift changed a number; or
the fixture was hand-edited. Find out which before touching either side.
"""
from __future__ import annotations

import json
from pathlib import Path

import backend  # noqa: F401
from backend import ROOT
from backend.usecases.assess import build
from tests.fixtures import MELTED_TOTAL_T, TARIFF_INR_PER_KWH, casting_unit

FIXTURE = ROOT / "app" / "src" / "data" / "assessment.json"


def _strip_meta(d: dict) -> dict:
    return {k: v for k, v in d.items() if not k.startswith("_")}


def test_build_equals_the_committed_fixture():
    expected = _strip_meta(json.loads(FIXTURE.read_text()))
    got = json.loads(json.dumps(build(casting_unit(), TARIFF_INR_PER_KWH, MELTED_TOTAL_T)))
    assert got.keys() == expected.keys()
    for key in expected:
        assert got[key] == expected[key], f"section {key!r} differs"


def test_build_is_deterministic():
    a = build(casting_unit(), TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    b = build(casting_unit(), TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    assert json.dumps(a, sort_keys=True) == json.dumps(b, sort_keys=True)


def test_the_published_figures():
    """The five numbers in CLAUDE.md and the README, straight from the document."""
    d = build(casting_unit(), TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    assert d["closure"]["attributableKwh"] == 731_808
    assert d["closure"]["billedKwh"] == 888_000
    assert d["closure"]["gapKwh"] == 156_192
    assert round(d["closure"]["rho"], 3) == 0.176
    assert d["sec"]["value"] == 1480.0 and d["sec"]["benchmark"] == 1150.0
    assert round(d["sec"]["gamma"], 3) == 0.287
    assert round(d["emissions"]["baselineT"]) == 7894


def test_a_second_billing_period_is_summed_not_ignored():
    """The lift's one behavioural change: billing[0] → sum of periods."""
    from domain.schema import BillingPeriod, Measured, Tier
    f = casting_unit()
    half = Measured(value=444_000, unit="kWh", tier=Tier.DOCUMENTED, source="H1")
    split = f.model_copy(update={"billing": [
        BillingPeriod(label="2025-H1", electricity=half),
        BillingPeriod(label="2025-H2", electricity=half),
    ]})
    d = build(split, TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    assert d["closure"]["billedKwh"] == 888_000
    elec = next(l for l in d["emissions"]["lines"] if l["source"] == "Purchased electricity")
    assert elec["quantity"] == 888_000


def test_a_facility_is_not_required_to_have_a_node_called_in_ingot():
    """Material lines come from any input node with a factor key and a quantity."""
    f = casting_unit()
    renamed = f.model_copy(update={
        "nodes": [n.model_copy(update={"id": "in-al"}) if n.id == "in-ingot" else n for n in f.nodes]
    })
    d = build(renamed, TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    assert any(l["source"] == "Primary aluminium ingot" for l in d["emissions"]["lines"])
    assert round(d["emissions"]["baselineT"]) == 7894
