"""Facility ⇄ rows. The only file that writes SQL for engine tables.

The shape is fixed by docs/BACKEND.md § 3: a Measured is four columns, enums
are stored by value, and schema.py's validators run in load_facility() on
the way out — the database never re-expresses them. If a row cannot become a
Facility, load_facility raises the validator's own sentence.

save_facility replaces the whole graph for that facility inside one
BEGIN IMMEDIATE. Per-node and per-period writes (Block 2) are separate
functions that reuse the same row helpers; they do not go through here.
"""
from __future__ import annotations

import hashlib
import json
import sqlite3
import uuid

from domain.schema import BillingPeriod, Facility, Measured, Node, Stream

from .db import write


# ---------------------------------------------------------------- Measured

def _m_cols(m: Measured | None) -> tuple[float | None, str | None, str | None, str | None]:
    """A Measured as its four columns, or four NULLs."""
    if m is None:
        return (None, None, None, None)
    return (m.value, m.unit, m.tier.value, m.source)


def _m_from(row: sqlite3.Row, prefix: str) -> Measured | None:
    value = row[f"{prefix}_value"]
    if value is None:
        return None
    return Measured(
        value=value,
        unit=row[f"{prefix}_unit"],
        tier=row[f"{prefix}_tier"],
        source=row[f"{prefix}_source"],
    )


# ---------------------------------------------------------------- write

def save_facility(con: sqlite3.Connection, facility: Facility,
                  tariff_inr_per_kwh: float, melted_total_t: float | None) -> None:
    """Upsert the facility row and replace its nodes, streams and periods."""
    pv, pu, pt, ps = _m_cols(facility.product_output)
    with write(con):
        con.execute(
            """
            INSERT INTO facility (id, name, sector, district, contract_demand_kva, product_unit,
                                  product_value, product_unit_m, product_tier, product_source,
                                  tariff_inr_per_kwh, melted_total_t)
            VALUES (:id, :name, :sector, :district, :kva, :product_unit,
                    :pv, :pu, :pt, :ps, :tariff, :melted)
            ON CONFLICT(id) DO UPDATE SET
                name = excluded.name, sector = excluded.sector, district = excluded.district,
                contract_demand_kva = excluded.contract_demand_kva, product_unit = excluded.product_unit,
                product_value = excluded.product_value, product_unit_m = excluded.product_unit_m,
                product_tier = excluded.product_tier, product_source = excluded.product_source,
                tariff_inr_per_kwh = excluded.tariff_inr_per_kwh, melted_total_t = excluded.melted_total_t,
                updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
            """,
            {"id": facility.id, "name": facility.name, "sector": facility.sector,
             "district": facility.district, "kva": facility.contract_demand_kva,
             "product_unit": facility.product_unit,
             "pv": pv, "pu": pu, "pt": pt, "ps": ps,
             "tariff": tariff_inr_per_kwh, "melted": melted_total_t},
        )
        # Streams reference nodes, so they go first.
        con.execute("DELETE FROM stream WHERE facility_id = ?", (facility.id,))
        con.execute("DELETE FROM billing_period WHERE facility_id = ?", (facility.id,))
        con.execute("DELETE FROM node WHERE facility_id = ?", (facility.id,))
        for i, n in enumerate(facility.nodes):
            _insert_node(con, facility.id, n, i)
        for s in facility.streams:
            _insert_stream(con, facility.id, s)
        for i, p in enumerate(facility.billing):
            _insert_period(con, facility.id, p, i)


def _insert_node(con: sqlite3.Connection, fid: str, n: Node, sort: int) -> None:
    qv, qu, qt, qs = _m_cols(n.quantity)
    con.execute(
        """
        INSERT INTO node (facility_id, id, name, role, node_class, rated_kw, hours_per_year,
                          load_factor, fuel, quantity_value, quantity_unit, quantity_tier,
                          quantity_source, destination, factor_key, temperature_c, moisture_pct,
                          contamination, tier, sort)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (fid, n.id, n.name, n.role.value, n.node_class.value, n.rated_kw, n.hours_per_year,
         n.load_factor, n.fuel, qv, qu, qt, qs,
         n.destination.value if n.destination else None, n.factor_key,
         n.temperature_c, n.moisture_pct, n.contamination, n.tier.value, sort),
    )


def _insert_stream(con: sqlite3.Connection, fid: str, s: Stream) -> None:
    qv, qu, qt, qs = _m_cols(s.quantity)
    con.execute(
        """
        INSERT INTO stream (facility_id, id, source, target, kind, quantity_value, quantity_unit,
                            quantity_tier, quantity_source, destination)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (fid, s.id, s.source, s.target, s.kind.value, qv, qu, qt, qs,
         s.destination.value if s.destination else None),
    )


def _insert_period(con: sqlite3.Connection, fid: str, p: BillingPeriod, sort: int) -> None:
    ev, eu, et, es = _m_cols(p.electricity)
    av, au, at, as_ = _m_cols(p.amount)
    fuel = {k: m.model_dump(mode="json") for k, m in p.fuel.items()}
    con.execute(
        """
        INSERT INTO billing_period (facility_id, label, electricity_value, electricity_unit,
                                    electricity_tier, electricity_source, amount_value, amount_unit,
                                    amount_tier, amount_source, fuel_json, extraction_confidence, sort)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (fid, p.label, ev, eu, et, es, av, au, at, as_,
         json.dumps(fuel, sort_keys=True), p.extraction_confidence, sort),
    )


# ---------------------------------------------------------------- read

def facility_ids(con: sqlite3.Connection) -> list[sqlite3.Row]:
    return con.execute(
        "SELECT id, name, sector, district FROM facility ORDER BY created_at"
    ).fetchall()


def load_facility(con: sqlite3.Connection, facility_id: str) -> Facility:
    """Rows → Facility. schema.py validates on construction; its message is the error."""
    f = con.execute("SELECT * FROM facility WHERE id = ?", (facility_id,)).fetchone()
    if f is None:
        raise KeyError(f"no facility {facility_id!r}")
    nodes = [
        _node_from(r) for r in con.execute(
            "SELECT * FROM node WHERE facility_id = ? ORDER BY sort, id", (facility_id,)
        )
    ]
    streams = [
        _stream_from(r) for r in con.execute(
            "SELECT * FROM stream WHERE facility_id = ? ORDER BY id", (facility_id,)
        )
    ]
    billing = [
        _period_from(r) for r in con.execute(
            "SELECT * FROM billing_period WHERE facility_id = ? ORDER BY sort, label", (facility_id,)
        )
    ]
    return Facility(
        id=f["id"], name=f["name"], sector=f["sector"], district=f["district"],
        contract_demand_kva=f["contract_demand_kva"], product_unit=f["product_unit"],
        product_output=_product_from(f),
        nodes=nodes, streams=streams, billing=billing,
    )


def _product_from(f: sqlite3.Row) -> Measured | None:
    """product_output. Its unit column is product_unit_m, because product_unit
    is already the facility's own field (schema.Facility.product_unit) — the
    two are the same string on the fixture and need not be in general."""
    if f["product_value"] is None:
        return None
    return Measured(value=f["product_value"], unit=f["product_unit_m"],
                    tier=f["product_tier"], source=f["product_source"])


def load_run_params(con: sqlite3.Connection, facility_id: str) -> tuple[float, float | None]:
    """(tariff_inr_per_kwh, melted_total_t) — the engine call parameters stored beside the facility."""
    r = con.execute(
        "SELECT tariff_inr_per_kwh, melted_total_t FROM facility WHERE id = ?", (facility_id,)
    ).fetchone()
    if r is None:
        raise KeyError(f"no facility {facility_id!r}")
    return (r["tariff_inr_per_kwh"], r["melted_total_t"])


def _node_from(r: sqlite3.Row) -> Node:
    return Node(
        id=r["id"], name=r["name"], role=r["role"], node_class=r["node_class"],
        rated_kw=r["rated_kw"], hours_per_year=r["hours_per_year"], load_factor=r["load_factor"],
        fuel=r["fuel"], quantity=_m_from(r, "quantity"), destination=r["destination"],
        factor_key=r["factor_key"], temperature_c=r["temperature_c"],
        moisture_pct=r["moisture_pct"], contamination=r["contamination"], tier=r["tier"],
    )


def _stream_from(r: sqlite3.Row) -> Stream:
    return Stream(
        id=r["id"], source=r["source"], target=r["target"], kind=r["kind"],
        quantity=_m_from(r, "quantity"), destination=r["destination"],
    )


def _period_from(r: sqlite3.Row) -> BillingPeriod:
    fuel = {k: Measured(**v) for k, v in json.loads(r["fuel_json"]).items()}
    return BillingPeriod(
        label=r["label"], electricity=_m_from(r, "electricity"), amount=_m_from(r, "amount"),
        fuel=fuel, extraction_confidence=r["extraction_confidence"],
    )


# ---------------------------------------------------------------- assessments

def input_hash(facility: Facility, tariff_inr_per_kwh: float, melted_total_t: float | None) -> str:
    """sha256 of the canonical inputs. Same facility state, same hash — the engine is deterministic,
    so a matching hash means the latest snapshot is still the answer."""
    canon = json.dumps(
        {"facility": facility.model_dump(mode="json"),
         "tariff": tariff_inr_per_kwh, "melted": melted_total_t},
        sort_keys=True, separators=(",", ":"),
    )
    return hashlib.sha256(canon.encode()).hexdigest()


def save_assessment(con: sqlite3.Connection, facility_id: str, document: dict,
                    trigger: str, trigger_ref: str | None, input_hash: str) -> str:
    """Insert one snapshot row in its own transaction; return its id."""
    with write(con):
        return insert_assessment(con, facility_id, document, trigger, trigger_ref, input_hash)


def insert_assessment(con: sqlite3.Connection, facility_id: str, document: dict,
                      trigger: str, trigger_ref: str | None, input_hash: str) -> str:
    """The insert alone, for callers already inside a transaction. The summary
    columns are read off the document so the history endpoint never parses a blob."""
    aid = uuid.uuid4().hex
    con.execute(
        """
        INSERT INTO assessment (id, facility_id, trigger, trigger_ref, input_hash, baseline_t,
                                closure_rho, closure_gap_kwh, sec_value, sec_gamma, bundle_capex,
                                annual_saving, attributable_kwh, billed_kwh, per_asset_json, document)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (aid, facility_id, trigger, trigger_ref, input_hash,
         document["emissions"]["baselineT"],
         document["closure"]["rho"], document["closure"]["gapKwh"],
         document["sec"]["value"], document["sec"]["gamma"],
         document["bundle"]["capex"], document["bundle"]["annualSaving"],
         document["closure"]["attributableKwh"], document["closure"]["billedKwh"],
         json.dumps([{"nodeId": p["nodeId"], "kwh": p["kwh"]} for p in document["closure"]["perAsset"]]),
         json.dumps(document)),
    )
    return aid


def _with_envelope(r: sqlite3.Row) -> dict:
    doc = json.loads(r["document"])
    doc["id"] = r["id"]
    doc["createdAt"] = r["created_at"]
    doc["trigger"] = r["trigger"]
    return doc


def latest_assessment(con: sqlite3.Connection, facility_id: str) -> dict | None:
    r = con.execute(
        """
        SELECT id, created_at, trigger, input_hash, document FROM assessment
        WHERE facility_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 1
        """,
        (facility_id,),
    ).fetchone()
    return _with_envelope(r) if r else None


def latest_input_hash(con: sqlite3.Connection, facility_id: str) -> str | None:
    r = con.execute(
        "SELECT input_hash FROM assessment WHERE facility_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 1",
        (facility_id,),
    ).fetchone()
    return r["input_hash"] if r else None


def get_assessment(con: sqlite3.Connection, assessment_id: str) -> dict | None:
    r = con.execute(
        "SELECT id, created_at, trigger, input_hash, document FROM assessment WHERE id = ?",
        (assessment_id,),
    ).fetchone()
    return _with_envelope(r) if r else None


def list_assessments(con: sqlite3.Connection, facility_id: str, limit: int = 200) -> list[dict]:
    """Summary rows, oldest first, for the history endpoint. No document parsing."""
    rows = con.execute(
        """
        SELECT id, created_at, trigger, trigger_ref, baseline_t, closure_rho, closure_gap_kwh,
               sec_value, sec_gamma, bundle_capex, annual_saving, attributable_kwh, billed_kwh, per_asset_json
        FROM assessment WHERE facility_id = ?
        ORDER BY created_at DESC, rowid DESC LIMIT ?
        """,
        (facility_id, limit),
    ).fetchall()
    return [
        {"id": r["id"], "createdAt": r["created_at"], "trigger": r["trigger"],
         "triggerRef": r["trigger_ref"], "baselineT": r["baseline_t"],
         "closureRho": r["closure_rho"], "closureGapKwh": r["closure_gap_kwh"],
         "secValue": r["sec_value"], "secGamma": r["sec_gamma"],
         "bundleCapex": r["bundle_capex"], "annualSaving": r["annual_saving"],
         "attributableKwh": r["attributable_kwh"], "billedKwh": r["billed_kwh"],
         "perAsset": json.loads(r["per_asset_json"])}
        for r in reversed(rows)
    ]


# ---------------------------------------------------------------- single-row writes (Block 2)
# Callers wrap these in db.write(con) and validate the whole Facility before
# committing, so a partial rating never reaches disk.

_NODE_COLS = (
    "name", "role", "node_class", "rated_kw", "hours_per_year", "load_factor", "fuel",
    "quantity_value", "quantity_unit", "quantity_tier", "quantity_source", "destination",
    "factor_key", "temperature_c", "moisture_pct", "contamination", "tier",
)


def _node_values(n: Node) -> dict:
    qv, qu, qt, qs = _m_cols(n.quantity)
    return {
        "name": n.name, "role": n.role.value, "node_class": n.node_class.value,
        "rated_kw": n.rated_kw, "hours_per_year": n.hours_per_year, "load_factor": n.load_factor,
        "fuel": n.fuel, "quantity_value": qv, "quantity_unit": qu, "quantity_tier": qt,
        "quantity_source": qs, "destination": n.destination.value if n.destination else None,
        "factor_key": n.factor_key, "temperature_c": n.temperature_c,
        "moisture_pct": n.moisture_pct, "contamination": n.contamination, "tier": n.tier.value,
    }


def node_exists(con: sqlite3.Connection, fid: str, nid: str) -> bool:
    return con.execute(
        "SELECT 1 FROM node WHERE facility_id = ? AND id = ?", (fid, nid)
    ).fetchone() is not None


def upsert_node(con: sqlite3.Connection, fid: str, n: Node) -> None:
    """Insert, or update every column in place. An existing row keeps its
    sort position; a new one goes last."""
    vals = _node_values(n)
    sort = con.execute(
        "SELECT coalesce(max(sort), -1) + 1 FROM node WHERE facility_id = ?", (fid,)
    ).fetchone()[0]
    cols = ("facility_id", "id", *_NODE_COLS, "sort")
    sets = ", ".join(f"{c} = excluded.{c}" for c in _NODE_COLS)
    con.execute(
        f"INSERT INTO node ({', '.join(cols)}) VALUES ({', '.join('?' for _ in cols)}) "
        f"ON CONFLICT(facility_id, id) DO UPDATE SET {sets}",
        (fid, n.id, *(vals[c] for c in _NODE_COLS), sort),
    )


def streams_referencing(con: sqlite3.Connection, fid: str, nid: str) -> list[str]:
    return [r["id"] for r in con.execute(
        "SELECT id FROM stream WHERE facility_id = ? AND (source = ? OR target = ?)", (fid, nid, nid)
    )]


def delete_node(con: sqlite3.Connection, fid: str, nid: str) -> None:
    con.execute("DELETE FROM node WHERE facility_id = ? AND id = ?", (fid, nid))
    con.execute("DELETE FROM layout WHERE facility_id = ? AND node_id = ?", (fid, nid))


def stream_exists(con: sqlite3.Connection, fid: str, sid: str) -> bool:
    return con.execute(
        "SELECT 1 FROM stream WHERE facility_id = ? AND id = ?", (fid, sid)
    ).fetchone() is not None


def upsert_stream(con: sqlite3.Connection, fid: str, s: Stream) -> None:
    con.execute("DELETE FROM stream WHERE facility_id = ? AND id = ?", (fid, s.id))
    _insert_stream(con, fid, s)


def delete_stream(con: sqlite3.Connection, fid: str, sid: str) -> None:
    con.execute("DELETE FROM stream WHERE facility_id = ? AND id = ?", (fid, sid))


def period_exists(con: sqlite3.Connection, fid: str, label: str) -> bool:
    return con.execute(
        "SELECT 1 FROM billing_period WHERE facility_id = ? AND label = ?", (fid, label)
    ).fetchone() is not None


def upsert_period(con: sqlite3.Connection, fid: str, p: BillingPeriod,
                  source_file: str | None = None) -> None:
    row = con.execute(
        "SELECT sort FROM billing_period WHERE facility_id = ? AND label = ?", (fid, p.label)
    ).fetchone()
    sort = row["sort"] if row else con.execute(
        "SELECT coalesce(max(sort), -1) + 1 FROM billing_period WHERE facility_id = ?", (fid,)
    ).fetchone()[0]
    con.execute("DELETE FROM billing_period WHERE facility_id = ? AND label = ?", (fid, p.label))
    _insert_period(con, fid, p, sort)
    if source_file is not None:
        con.execute(
            "UPDATE billing_period SET source_file = ? WHERE facility_id = ? AND label = ?",
            (source_file, fid, p.label),
        )


def delete_period(con: sqlite3.Connection, fid: str, label: str) -> None:
    con.execute("DELETE FROM billing_period WHERE facility_id = ? AND label = ?", (fid, label))


_FACILITY_SCALARS = ("name", "sector", "district", "contract_demand_kva", "product_unit",
                     "tariff_inr_per_kwh", "melted_total_t")


def update_facility(con: sqlite3.Connection, fid: str, *, product_output: Measured | None = ...,
                    **fields) -> None:
    """Update only the fields given. product_output=None clears it; leaving it
    out (the Ellipsis default) leaves it alone."""
    unknown = set(fields) - set(_FACILITY_SCALARS)
    if unknown:
        raise ValueError(f"unknown facility fields: {sorted(unknown)}")
    sets, vals = [], []
    for k, v in fields.items():
        sets.append(f"{k} = ?"); vals.append(v)
    if product_output is not ...:
        pv, pu, pt, ps = _m_cols(product_output)
        sets += ["product_value = ?", "product_unit_m = ?", "product_tier = ?", "product_source = ?"]
        vals += [pv, pu, pt, ps]
    if not sets:
        return
    sets.append("updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')")
    con.execute(f"UPDATE facility SET {', '.join(sets)} WHERE id = ?", (*vals, fid))
