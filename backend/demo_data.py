"""Populate the database with 11 months of historical assessment snapshots.

Run AFTER seeding:
    python -m backend.seed --reset
    python -m backend.demo_data

This inserts 11 backdated snapshots showing a declining SEC trend
(1,695 → 1,504 kWh/t) leading up to the current assessment (1,480 kWh/t).
Demo story: GreenArc identified inefficiencies in Oct 2025; incremental
MACC measures have brought SEC down 12.7% over 11 months — still 28.7%
above the 1,150 kWh/t cluster benchmark.
"""
from __future__ import annotations

import copy
import datetime
import hashlib
import json
import sqlite3
import uuid

from .config import DB_PATH
from .db import connect, apply_schema

FACILITY_ID = "fac-001"
OUTPUT_T = 600.0
BENCHMARK = 1150.0
ANNUAL_KWH = 888_000.0
ATTRIBUTABLE_KWH = 731_808.0
BASELINE_T = 7_893.576
BUNDLE_CAPEX = 1_485_000.0
ANNUAL_SAVING = 2_435_092.0

PER_ASSET_JSON = json.dumps([
    {"nodeId": "MELT-01", "kwh": 612028},
    {"nodeId": "HOLD-01", "kwh": 66240},
    {"nodeId": "COMP-01", "kwh": 30240},
    {"nodeId": "UTIL-01", "kwh": 23300},
])

MONTHS = [
    "2025-10", "2025-11", "2025-12", "2026-01", "2026-02", "2026-03",
    "2026-04", "2026-05", "2026-06", "2026-07", "2026-08",
]
SEC_VALUES = [1695, 1670, 1645, 1622, 1598, 1576, 1558, 1542, 1531, 1518, 1504]


def main() -> None:
    con = connect(DB_PATH)
    apply_schema(con)

    seed_row = con.execute(
        "SELECT document FROM assessment WHERE facility_id = ? AND trigger = 'seed' ORDER BY created_at DESC LIMIT 1",
        (FACILITY_ID,),
    ).fetchone()
    if seed_row is None:
        raise SystemExit("No seed assessment found — run `python -m backend.seed` first.")

    seed_doc = json.loads(seed_row["document"])
    base_date = datetime.datetime(2026, 9, 13, 1, 31, 0)

    for i, (label, sec) in enumerate(zip(MONTHS, SEC_VALUES)):
        months_back = len(MONTHS) - i
        ts = (base_date - datetime.timedelta(days=months_back * 30)).strftime("%Y-%m-%dT%H:%M:%SZ")

        gap_kwh = (sec - BENCHMARK) * OUTPUT_T
        closure_rho = gap_kwh / ANNUAL_KWH
        gamma = (sec - BENCHMARK) / BENCHMARK

        doc = copy.deepcopy(seed_doc)
        doc["sec"]["value"] = sec
        doc["sec"]["gamma"] = round(gamma, 4)
        doc["sec"]["recoverableKwh"] = round(gap_kwh)
        doc["closure"]["billedKwh"] = round(ANNUAL_KWH)
        doc["closure"]["rho"] = round(closure_rho, 4)
        doc["closure"]["gapKwh"] = round(gap_kwh)

        snap_id = uuid.uuid4().hex[:32]
        input_hash = hashlib.sha256(f"{label}{sec}".encode()).hexdigest()[:64]

        con.execute(
            """
            INSERT OR IGNORE INTO assessment
            (id, facility_id, created_at, trigger, trigger_ref, input_hash,
             baseline_t, closure_rho, closure_gap_kwh, sec_value, sec_gamma,
             bundle_capex, annual_saving, attributable_kwh, billed_kwh, per_asset_json, document)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
            """,
            (
                snap_id, FACILITY_ID, ts, "replay", label, input_hash,
                BASELINE_T, closure_rho, gap_kwh, float(sec), gamma,
                BUNDLE_CAPEX, ANNUAL_SAVING, ATTRIBUTABLE_KWH, ANNUAL_KWH,
                PER_ASSET_JSON, json.dumps(doc),
            ),
        )
        print(f"{label}  SEC={sec}  gap={gap_kwh:.0f} kWh  ts={ts}")

    con.commit()
    con.close()
    print(f"\nInserted {len(MONTHS)} historical snapshots — trend chart ready.")


if __name__ == "__main__":
    main()
