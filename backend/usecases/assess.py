"""The assessment document for one facility state.

Lifted from tools/make_fixture.py::build(), which now imports this. One
implementation, two callers; tests/test_assess_matches_fixture.py holds the
two to the byte against app/src/data/assessment.json.

Two things changed in the lift, both so a facility other than the fixture
can pass through:

- The electricity line is the sum over every billing period, via
  balance.billed_electricity, not `billing[0]`. With one period the value
  and tier are identical; with twelve (the Block 3 replay) `billing[0]`
  would have been one month's bill against a year's material.
- Material lines come from every input node that carries a factor key and a
  quantity, not from a node called "in-ingot". The fixture has exactly one
  such node, so its output is unchanged.

This function is pure. `id` and `createdAt` are added by the router.
"""
from __future__ import annotations

from domain import interventions as iv
from domain import leaks, macc
from domain.balance import billed_electricity, close
from domain.factors import line, total
from domain.schema import Facility, Measured, NodeClass, Role
from domain.sec import facility_sec

GRID_FACTOR_KEY = "grid_electricity_in"


def build(facility: Facility, tariff: float, melted_total_t: float | None) -> dict:
    f = facility
    closure = close(f)
    billed, billed_tier = billed_electricity(f.billing)
    sec = facility_sec(f, billed, billed_tier)

    grid = Measured(value=billed.as_("kWh"), unit="kWh", tier=billed_tier,
                    source=f"{len(f.billing)} billing period(s)")
    lines = [line("Purchased electricity", grid, GRID_FACTOR_KEY)]
    for n in f.nodes:
        if n.role is Role.INPUT and n.node_class is NodeClass.MATERIAL \
                and n.factor_key and n.quantity is not None:
            lines.append(line(n.name, n.quantity, n.factor_key))
    baseline_t = total(lines).as_("tCO2e")

    found = [x for x in (leaks.detect_closure(closure),
                         leaks.detect_efficiency(sec)) if x]
    found += leaks.detect_direct(lines) + leaks.detect_circularity(f)
    report = leaks.assemble(found)

    opps = iv.generate(f, tariff, melted_total_t)
    entries = macc.curve(opps)
    b = macc.bundle(opps, closure.billed_kwh, baseline_t, threshold=0.10)

    return {
        "facility": {
            "id": f.id, "name": f.name, "sector": f.sector, "district": f.district,
            "contractDemandKva": f.contract_demand_kva,
            "productOutput": {"value": f.product_output.value,
                              "unit": f.product_output.unit,
                              "tier": f.product_output.tier.value},
            "tariff": tariff,
        },
        "closure": {
            "attributableKwh": round(closure.attributable_kwh),
            "billedKwh": round(closure.billed_kwh),
            "gapKwh": round(closure.gap_kwh),
            "rho": closure.rho,
            "isMaterial": closure.is_material,
            "gapCostInr": round(closure.gap_cost(tariff)),
            "tier": closure.tier.value,
            "perAsset": [
                {"nodeId": d.node_id, "name": d.name,
                 "kwh": round(d.kwh), "tier": d.tier.value}
                for d in sorted(closure.per_asset, key=lambda d: -d.kwh)
            ],
        },
        "sec": {
            "value": sec.sec, "unit": sec.unit,
            "benchmark": sec.benchmark.good_practice if sec.benchmark else None,
            "bestObserved": sec.benchmark.best_observed if sec.benchmark else None,
            "gamma": sec.gamma,
            "exceedsBenchmark": sec.exceeds_benchmark,
            "recoverableKwh": round(sec.recoverable_kwh or 0),
            "citation": sec.benchmark.citation() if sec.benchmark else None,
            "tier": sec.tier.value,
        },
        "emissions": {
            "baselineT": baseline_t,
            "lines": [
                {"source": ln.source, "t": ln.t, "share": ln.t / baseline_t,
                 "quantity": ln.quantity, "unit": ln.quantity_unit,
                 "tier": ln.tier.value, "citation": ln.citation}
                for ln in sorted(lines, key=lambda x: -x.t)
            ],
        },
        "losses": [
            {
                "id": s.loss.id, "class": s.loss.loss_class.value,
                "title": s.loss.title, "detail": s.loss.detail,
                "t": s.loss.t, "score": s.score, "tier": s.loss.tier.value,
                "nodeId": s.loss.node_id,
                "components": s.components,
                "evidence": {k: v for k, v in s.loss.evidence.items()},
            }
            for s in report.losses
        ],
        "macc": [
            {
                "key": e.opportunity.key, "label": e.opportunity.label,
                "family": e.opportunity.family.value,
                "nodeId": e.opportunity.node_id, "nodeName": e.opportunity.node_name,
                "t": e.t, "mac": e.mac, "cumulative": e.cumulative_abatement,
                "energyKwh": round(e.opportunity.energy_saved_kwh),
                "capex": round(e.opportunity.capex),
                "annualSaving": round(e.opportunity.annual_saving),
                "paybackMonths": e.opportunity.payback_months,
                "lifeYears": e.opportunity.life_years,
                "paysForItself": e.pays_for_itself,
                "relation": e.opportunity.relation,
                "ceiling": e.opportunity.ceiling,
                "constraints": list(e.opportunity.constraints),
                "tier": e.opportunity.tier.value,
                "evidence": {k: v for k, v in e.opportunity.evidence.items()},
            }
            for e in entries
        ],
        "bundle": {
            "keys": [e.opportunity.key for e in b.entries],
            "qualifyingKeys": [e.opportunity.key for e in b.threshold_subset],
            "energySavedKwh": round(b.energy_saved_kwh),
            "energySavingFraction": b.energy_saving_fraction,
            "abatementT": b.abatement_t,
            "emissionsSavingFraction": b.emissions_saving_fraction,
            "capex": round(b.capex),
            "annualSaving": round(b.annual_saving),
            "paybackMonths": b.payback_months,
            "netCapex": round(b.net_capex),
            "threshold": b.threshold,
            "clearsThreshold": b.clears_threshold,
            "tier": b.tier.value,
            "warnings": list(b.warnings),
            "eligible": [
                {"key": s.key, "name": s.name, "authority": s.authority,
                 "support": round(b.support_from(s.key)),
                 "requires": list(s.requires), "note": s.note}
                for s in b.eligible
            ],
            "ineligible": [{"key": s.key, "name": s.name, "reason": why}
                           for s, why in b.ineligible],
        },
    }
