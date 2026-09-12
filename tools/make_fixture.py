#!/usr/bin/env python3
"""Run the engine over the worked example and dump the result for the client.

The dashboard is developed against real engine output rather than numbers typed
into a component. When the engine changes, re-run this and the UI moves with it.

    python3 tools/make_fixture.py

The document itself is built by backend/usecases/assess.py — the same function
POST /assess calls — so the offline snapshot and the live response cannot drift.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))            # backend/
sys.path.insert(0, str(ROOT / "engine"))  # domain/, tests/

from backend.usecases.assess import build     # noqa: E402
from tests.fixtures import (                  # noqa: E402
    MELTED_TOTAL_T, TARIFF_INR_PER_KWH, casting_unit,
)

OUT = ROOT / "app" / "src" / "data" / "assessment.json"


def main() -> int:
    data = {
        "_generated_by": "tools/make_fixture.py",
        "_note": "Real engine output. Do not hand-edit.",
        **build(casting_unit(), TARIFF_INR_PER_KWH, MELTED_TOTAL_T),
    }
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
