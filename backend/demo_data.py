"""Populate the database with a year of realistic assessment history.

Run AFTER seeding (stop the API first so the WAL is not held open):
    python -m backend.seed --reset
    python -m backend.demo_data

What it writes, all dated strictly before the seed snapshot so the seed
stays the latest assessment and the published figures hold
(SEC 1,480 vs 1,150 → 28.7 %, 7,894 tCO₂e, ₹24.35 L, 17.6 % gap):

  · monthly bill-driven points for the 12 months before the last 7 weeks
  · three readings a week for the last 7 weeks           (Monthly heat-map view)
  · three shift readings a day for the last 7 days       (Weekly heat-map view)

The SEC path is a decay from ~1,695 kWh/t toward 1,480 with real-looking
events layered on top — a furnace relining, a monsoon outage that put the
plant on diesel, a compressed-air leak, a charge-preheat commissioning
dip — so Trend, the Reports lines, the gauges and the Gap-History heat map
all have something to show. The generator is seeded: running it twice
gives byte-identical rows.

Every row keeps its summary columns and its JSON document consistent
(sec, closure, emissions, bundle) so a detail view of any point adds up.
"""
from __future__ import annotations

import copy
import datetime as dt
import hashlib
import json
import random
import sqlite3
import uuid

from .config import DB_PATH
from .db import connect, apply_schema

FACILITY_ID = "fac-001"
OUTPUT_T = 600.0                     # t/yr, from the fixture
BENCHMARK = 1150.0                   # kWh/t, cluster benchmark
SEC_NOW = 1480.0                     # kWh/t, published figure
SEC_START = 1695.0                   # kWh/t, a year ago
GRID_T_PER_KWH = 645.576 / 888_000   # CEA factor as the engine applied it
MATERIAL_T = 7248.0                  # primary ingot line, tCO2e/yr
BUNDLE_CAPEX = 1_485_000.0
SAVING_NOW = 2_435_092.0
RHO_NOW = 156_192 / 888_000          # 0.1759

# Attributable split by node, from the fixture (u-melt 528 000 of 731 808 …)
ASSET_SHARE = [("u-melt", "Melting furnace", 0.7215, "T2"),
               ("u-hold", "Holding furnaces", 0.1476, "T2"),
               ("u-comp", "Air compressor", 0.1104, "T2"),
               ("u-aux", "Lighting and auxiliaries", 0.0205, "T3")]

# (start, end, sec bump kWh/t, rho bump, label)
EVENTS = [
    (dt.date(2026, 1, 12), dt.date(2026, 1, 27), +125.0, +0.045, "Furnace relining — holding on standby"),
    (dt.date(2026, 4, 6),  dt.date(2026, 4, 20),  -45.0, -0.030, "Charge pre-heat commissioning"),
    (dt.date(2026, 7, 8),  dt.date(2026, 7, 19), +165.0, +0.085, "Monsoon grid outage — DG set running"),
    (dt.date(2026, 8, 18), dt.date(2026, 8, 24),  +60.0, +0.040, "Compressed-air leak on line 2"),
    (dt.date(2026, 9, 9),  dt.date(2026, 9, 10),  +38.0, +0.030, "Unplanned compressor restart"),
]


def _event_bump(day: dt.date) -> tuple[float, float, str | None]:
    for start, end, sec_b, rho_b, label in EVENTS:
        if start <= day <= end:
            # ramp in over the first two days, out over the last two
            span = max(1, (end - start).days)
            pos = (day - start).days / span
            w = min(1.0, pos * span / 2, (1 - pos) * span / 2 + 0.5)
            return sec_b * w, rho_b * w, label
    return 0.0, 0.0, None


def _sec_base(day: dt.date, anchor: dt.date) -> float:
    """Exponential decay from SEC_START (365 d ago) to SEC_NOW (anchor)."""
    t = min(1.0, max(0.0, 1 - (anchor - day).days / 365))
    return SEC_NOW + (SEC_START - SEC_NOW) * (1 - t) ** 1.6


def _season(day: dt.date) -> float:
    """Summer load (May–Jun) and monsoon humidity (Jul–Aug) push the bill up."""
    return {5: 0.035, 6: 0.045, 7: 0.02, 8: 0.015, 12: -0.02, 1: -0.025}.get(day.month, 0.0)


def _point(rng: random.Random, stamp: dt.datetime, anchor: dt.date, seed_doc: dict,
           trigger: str, trigger_ref: str, rho_hint: float | None = None) -> tuple[tuple, str]:
    day = stamp.date()
    sec_b, rho_b, event = _event_bump(day)
    sec = _sec_base(day, anchor) * (1 + _season(day)) + sec_b + rng.gauss(0, 14)
    sec = max(1250.0, sec)

    if rho_hint is None:
        rho = RHO_NOW + rho_b + rng.gauss(0, 0.028)
    else:
        rho = rho_hint + rho_b + rng.gauss(0, 0.012)
    rho = min(0.34, max(0.015, rho))

    billed = sec * OUTPUT_T
    gap = rho * billed
    attributable = billed - gap
    shares = [s * (1 + rng.gauss(0, 0.03)) for _, _, s, _ in ASSET_SHARE]
    norm = sum(shares)
    per_asset = [
        {"nodeId": nid, "name": name, "kwh": round(attributable * sh / norm), "tier": tier}
        for (nid, name, _, tier), sh in zip(ASSET_SHARE, shares)
    ]
    elec_t = billed * GRID_T_PER_KWH
    material_t = MATERIAL_T * (1 + rng.gauss(0, 0.012))
    baseline_t = material_t + elec_t
    gamma = (sec - BENCHMARK) / BENCHMARK
    # saving scales with how far above benchmark the plant sits
    saving = SAVING_NOW * (gamma / ((SEC_NOW - BENCHMARK) / BENCHMARK)) ** 1.1
    recoverable = max(0.0, (sec - BENCHMARK) * OUTPUT_T)

    doc = copy.deepcopy(seed_doc)
    doc["sec"].update({"value": round(sec, 1), "gamma": round(gamma, 4),
                       "exceedsBenchmark": sec > BENCHMARK, "recoverableKwh": round(recoverable)})
    doc["closure"].update({"attributableKwh": round(attributable), "billedKwh": round(billed),
                           "gapKwh": round(gap), "rho": round(rho, 4), "isMaterial": rho >= 0.05,
                           "gapCostInr": round(gap * 7.5), "perAsset": per_asset})
    doc["emissions"]["baselineT"] = round(baseline_t, 3)
    for line in doc["emissions"].get("lines", []):
        if "electric" in line.get("source", "").lower():
            line["t"] = round(elec_t, 3); line["quantity"] = round(billed); line["share"] = round(elec_t / baseline_t, 6)
        else:
            line["t"] = round(material_t, 3); line["share"] = round(material_t / baseline_t, 6)
    doc["bundle"].update({"annualSaving": round(saving), "capex": BUNDLE_CAPEX,
                          "paybackMonths": round(BUNDLE_CAPEX / saving * 12, 3) if saving > 0 else 999})
    if event:
        doc.setdefault("notes", []).append(event)

    ts = stamp.strftime("%Y-%m-%dT%H:%M:%SZ")
    snap_id = uuid.uuid5(uuid.NAMESPACE_URL, f"greenarc-demo/{ts}/{trigger_ref}").hex
    input_hash = hashlib.sha256(f"{ts}|{sec:.3f}|{rho:.5f}".encode()).hexdigest()
    row = (snap_id, FACILITY_ID, ts, trigger, trigger_ref, input_hash,
           round(baseline_t, 3), round(rho, 6), round(gap), round(sec, 1), round(gamma, 6),
           BUNDLE_CAPEX, round(saving), round(attributable), round(billed),
           json.dumps(per_asset), json.dumps(doc))
    return row, (event or "")


def build_rows(seed_doc: dict, seed_stamp: dt.datetime) -> list[tuple[tuple, str]]:
    rng = random.Random(20260913)
    anchor = seed_stamp.date()
    rows: list[tuple[tuple, str]] = []

    # 1. Monthly bill points, 12 months back until the dense window begins.
    dense_from = anchor - dt.timedelta(weeks=7)
    for m in range(12, 0, -1):
        y, mo = anchor.year, anchor.month - m
        while mo <= 0:
            mo += 12; y -= 1
        day = dt.date(y, mo, 3)
        if day >= dense_from:
            continue
        stamp = dt.datetime(day.year, day.month, day.day, 10, 15)
        label = f"{stamp:%b %Y} bill"
        rows.append(_point(rng, stamp, anchor, seed_doc, "billing", label))
        # a mid-month nameplate edit so months are not lonely points
        mid = stamp + dt.timedelta(days=14, hours=5)
        node = rng.choice(["u-melt", "u-hold", "u-comp", "u-aux"])
        rows.append(_point(rng, mid, anchor, seed_doc, "node", node))

    # 2. Weekly window: Mon/Wed/Fri readings for the 7 weeks before the last 7 days.
    for w in range(7, 0, -1):
        week_start = anchor - dt.timedelta(days=7 * w)
        for offset, hour in ((0, 9), (2, 14), (4, 18)):
            day = week_start + dt.timedelta(days=offset)
            if day >= anchor - dt.timedelta(days=7):
                continue
            stamp = dt.datetime(day.year, day.month, day.day, hour, rng.randrange(0, 59))
            # walk rho across bands so the monthly heat map shows a gradient
            hint = 0.06 + 0.16 * ((7 - w) / 6) + rng.uniform(-0.03, 0.03)
            node = rng.choice(["u-melt", "u-hold", "u-comp", "u-aux"])
            rows.append(_point(rng, stamp, anchor, seed_doc, "node", node, rho_hint=hint))

    # 3. Daily window: three shift readings a day for the last 7 days.
    band_walk = [0.035, 0.08, 0.13, 0.22, 0.17, 0.11, 0.18]   # one per day, spans all five bands
    for d in range(7, -1, -1):
        day = anchor - dt.timedelta(days=d)
        for shift, hour in (("A", 6), ("B", 14), ("C", 22)):
            stamp = dt.datetime(day.year, day.month, day.day, hour, rng.randrange(0, 59))
            if stamp >= seed_stamp:
                continue
            hint = band_walk[min(6, 7 - d)] + {"A": -0.02, "B": 0.0, "C": 0.025}[shift]
            trig = "manual" if shift == "B" else "node"
            ref = f"shift {shift}" if trig == "manual" else rng.choice(["u-melt", "u-comp", "u-hold"])
            rows.append(_point(rng, stamp, anchor, seed_doc, trig, ref, rho_hint=hint))

    rows.sort(key=lambda r: r[0][2])
    return rows


def main() -> None:
    con = connect(DB_PATH)
    apply_schema(con)

    seed_row = con.execute(
        "SELECT created_at, document FROM assessment WHERE facility_id = ? AND trigger = 'seed' "
        "ORDER BY created_at DESC LIMIT 1",
        (FACILITY_ID,),
    ).fetchone()
    if seed_row is None:
        raise SystemExit("No seed assessment found — run `python -m backend.seed` first.")

    seed_doc = json.loads(seed_row["document"])
    seed_stamp = dt.datetime.strptime(seed_row["created_at"][:19], "%Y-%m-%dT%H:%M:%S")

    # Replace any previous demo history, never the seed or a live run.
    con.execute("DELETE FROM assessment WHERE facility_id = ? AND trigger IN ('billing','node','manual','replay') "
                "AND created_at < ?", (FACILITY_ID, seed_row["created_at"]))

    rows = build_rows(seed_doc, seed_stamp)
    con.executemany(
        """
        INSERT OR IGNORE INTO assessment
        (id, facility_id, created_at, trigger, trigger_ref, input_hash,
         baseline_t, closure_rho, closure_gap_kwh, sec_value, sec_gamma,
         bundle_capex, annual_saving, attributable_kwh, billed_kwh, per_asset_json, document)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        """,
        [r for r, _ in rows],
    )
    con.commit()

    for r, event in rows:
        flag = f"   ← {event}" if event else ""
        print(f"{r[2]}  {r[3]:<8} SEC={r[9]:>7.1f}  gap={r[7]*100:4.1f}%  {r[4]}{flag}")
    n = con.execute("SELECT COUNT(*) FROM assessment WHERE facility_id = ?", (FACILITY_ID,)).fetchone()[0]
    con.close()
    print(f"\nInserted {len(rows)} snapshots — {n} rows in assessment history, seed stays latest.")


if __name__ == "__main__":
    main()
