"""Append twelve illustrative monthly billing periods, one every N seconds.

    python -m backend.replay --every 8          # against the running server
    python -m backend.replay --every 0 --reset  # all at once, after removing earlier replay periods

Each period is an even twelfth of the fixture's annual bill, labelled
2025-10 … 2026-09, carrying tier T3 and a source that says what it is. Each
one goes through POST /billing on the running server, so every append is a
real recompute with trigger "billing" and the open tabs move as it lands.

This is a replay, not telemetry. The periods are illustrative and say so in
their source; the client shows the word wherever it shows these points.
Removing them (--reset) deletes exactly the labels this script created.

The annual period 2025-26 is left in place until the twelfth month lands and
then removed, so the balance never has zero bills to close against and the
total billed stays 888,000 kWh throughout.
"""
from __future__ import annotations

import argparse
import sys
import time
import urllib.error
import urllib.request
import json

from .config import API_PREFIX

MONTHS = ["2025-10", "2025-11", "2025-12", "2026-01", "2026-02", "2026-03",
          "2026-04", "2026-05", "2026-06", "2026-07", "2026-08", "2026-09"]
ANNUAL_LABEL = "2025-26"
ANNUAL_KWH = 888_000.0


def _call(base: str, method: str, path: str, body: dict | None = None) -> tuple[int, dict | None]:
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(f"{base}{API_PREFIX}{path}", data=data, method=method,
                                 headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            raw = r.read()
            return r.status, (json.loads(raw) if raw else None)
    except urllib.error.HTTPError as e:
        raw = e.read()
        return e.code, (json.loads(raw) if raw else None)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--base", default="http://127.0.0.1:8000", help="server origin")
    ap.add_argument("--facility", default="fac-001")
    ap.add_argument("--every", type=float, default=8.0, help="seconds between periods")
    ap.add_argument("--reset", action="store_true", help="remove earlier replay periods first")
    args = ap.parse_args()
    fid = args.facility

    status, facility = _call(args.base, "GET", f"/facilities/{fid}")
    if status != 200 or facility is None:
        print(f"cannot reach {args.base}: {status}", file=sys.stderr)
        return 1
    labels = {p["label"] for p in facility["billing"]}

    if args.reset:
        # Put the annual bill back first so there is always something to close against.
        if ANNUAL_LABEL not in labels:
            _call(args.base, "POST", f"/facilities/{fid}/billing", {
                "label": ANNUAL_LABEL,
                "electricity": {"value": ANNUAL_KWH, "unit": "kWh", "tier": "T1", "source": "12 monthly bills"},
            })
        for m in MONTHS:
            if m in labels:
                _call(args.base, "DELETE", f"/facilities/{fid}/billing/{m}")
        labels = {ANNUAL_LABEL}
        print("reset: replay periods removed, annual bill restored")

    monthly = ANNUAL_KWH / len(MONTHS)
    for i, m in enumerate(MONTHS):
        if m in labels:
            print(f"{m}  already present, skipped")
            continue
        status, body = _call(args.base, "POST", f"/facilities/{fid}/billing", {
            "label": m,
            "electricity": {"value": monthly, "unit": "kWh", "tier": "T3",
                            "source": "illustrative monthly split of the annual bill (replay)"},
        })
        if status != 201:
            print(f"{m}  refused: {body and body.get('detail')}", file=sys.stderr)
            return 1
        # The annual bill and the months would double-count; once every month is
        # in, the annual period comes out and the total is the same 888,000 kWh.
        if i == len(MONTHS) - 1 and ANNUAL_LABEL in labels:
            _call(args.base, "DELETE", f"/facilities/{fid}/billing/{ANNUAL_LABEL}")
        _, latest = _call(args.base, "GET", f"/facilities/{fid}/assessment")
        rho = latest["closure"]["rho"] if latest else float("nan")
        print(f"{m}  +{monthly:,.0f} kWh  → closure gap {rho:.1%}")
        if args.every and i < len(MONTHS) - 1:
            time.sleep(args.every)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
