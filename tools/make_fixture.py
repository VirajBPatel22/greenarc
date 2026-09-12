#!/usr/bin/env python3
"""Run the engine over the worked example and dump the result for the client.

The dashboard is developed against real engine output rather than numbers typed
into a component. When the engine changes, re-run this and the UI moves with it.

    python3 tools/make_fixture.py
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "engine"))

from domain import interventions as iv          # noqa: E402
from domain import leaks, macc                  # noqa: E402
from domain.balance import billed_electricity, close   # noqa: E402
from domain.factors import line, total          # noqa: E402
from domain.sec import facility_sec             # noqa: E402
from tests.fixtures import (                    # noqa: E402
    MELTED_TOTAL_T, TARIFF_INR_PER_KWH, casting_unit,
)

OUT = ROOT / "app" / "src" / "data" / "assessment.json"


def build() -> dict:
    f = casting_unit()
    closure = close(f)
    billed, billed_tier = billed_electricity(f.billing)
    sec = facility_sec(f, billed, billed_tier)

    ingot = next(n for n in f.nodes if n.id == "in-ingot")
    lines = [
        line("Purchased electricity", f.billing[0].electricity, "grid_electricity_in"),
        line("Primary aluminium ingot", ingot.quantity, "aluminium_primary"),
    ]
    baseline_t = total(lines).as_("tCO2e")

    found = [x for x in (leaks.detect_closure(closure),
                         leaks.detect_efficiency(sec)) if x]
    found += leaks.detect_direct(lines) + leaks.detect_circularity(f)
    report = leaks.assemble(found)

    opps = iv.generate(f, TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
    entries = macc.curve(opps)
    b = macc.bundle(opps, closure.billed_kwh, baseline_t, threshold=0.10)

    return {
        "_generated_by": "tools/make_fixture.py",
        "_note": "Real engine output. Do not hand-edit.",
        "facility": {
            "id": f.id, "name": f.name, "sector": f.sector, "district": f.district,
            "contractDemandKva": f.contract_demand_kva,
            "productOutput": {"value": f.product_output.value,
                              "unit": f.product_output.unit,
                              "tier": f.product_output.tier.value},
            "tariff": TARIFF_INR_PER_KWH,
        },
        "closure": {
            "attributableKwh": round(closure.attributable_kwh),
            "billedKwh": round(closure.billed_kwh),
            "gapKwh": round(closure.gap_kwh),
            "rho": closure.rho,
            "isMaterial": closure.is_material,
            "gapCostInr": round(closure.gap_cost(TARIFF_INR_PER_KWH)),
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


def main() -> int:
    data = build()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, indent=2) + "\n")
    c, s, b = data["closure"], data["sec"], data["bundle"]
    print(f"closure gap   {c['gapKwh']:,} kWh ({c['rho']:.1%})")
    print(f"SEC           {s['value']:,.0f} {s['unit']}, gamma {s['gamma']:.1%}")
    print(f"baseline      {data['emissions']['baselineT']:,.0f} tCO2e")
    print(f"losses        {len(data['losses'])}")
    print(f"bundle        {len(b['keys'])} measures, {b['abatementT']:,.0f} tCO2e, "
          f"Rs {b['capex']/1e5:.2f} lakh")
    print(f"\nwrote {OUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
