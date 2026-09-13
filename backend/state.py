"""UI-state tables ⇄ rows: layout, pipe, plan_task, employee, profile, notify_prefs.

Nothing here carries a figure; if a function in this file ever reads or
writes a kWh, a tonne or a rupee, it is in the wrong file. The one place
engine output is *read* is seed_plan, which turns the latest assessment's
findings and measures into board cards — titles and ids, not numbers.

Every PUT replaces the whole document (docs/BACKEND.md § 5): the resources
are small, the client holds the whole thing, and merge semantics are where
"which tab wins" bugs come from.

Defaults mirror app/src/data/workspace.ts so the offline client and the
server agree on the first screen.
"""
from __future__ import annotations

import json
import os
import sqlite3
from datetime import date, timedelta

from .db import write

# ---------------------------------------------------------------- layout

_LAYOUT_COLS = ("x", "y", "label", "sprite", "callout", "location", "type_label")
_LAYOUT_WIRE = {"x": "x", "y": "y", "label": "label", "sprite": "sprite", "callout": "callout",
                "location": "location", "type_label": "typeLabel"}


def get_layout(con: sqlite3.Connection, fid: str) -> dict[str, dict]:
    out: dict[str, dict] = {}
    for r in con.execute("SELECT * FROM layout WHERE facility_id = ?", (fid,)):
        out[r["node_id"]] = {wire: r[col] for col, wire in _LAYOUT_WIRE.items() if r[col] is not None}
    return out


def put_layout(con: sqlite3.Connection, fid: str, layout: dict[str, dict]) -> None:
    with write(con):
        con.execute("DELETE FROM layout WHERE facility_id = ?", (fid,))
        for node_id, e in layout.items():
            con.execute(
                "INSERT INTO layout (facility_id, node_id, x, y, label, sprite, callout, location, type_label) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (fid, node_id, e["x"], e["y"], e.get("label"), e.get("sprite"), e.get("callout"),
                 e.get("location"), e.get("typeLabel")),
            )


# ---------------------------------------------------------------- pipes

def get_pipes(con: sqlite3.Connection, fid: str) -> list[dict]:
    return [
        {"id": r["id"], "points": json.loads(r["points_json"]), "length": r["length"],
         "connectedTo": json.loads(r["connected_to_json"])}
        for r in con.execute("SELECT * FROM pipe WHERE facility_id = ? ORDER BY rowid", (fid,))
    ]


def put_pipes(con: sqlite3.Connection, fid: str, pipes: list[dict]) -> None:
    with write(con):
        con.execute("DELETE FROM pipe WHERE facility_id = ?", (fid,))
        for p in pipes:
            con.execute(
                "INSERT INTO pipe (facility_id, id, points_json, length, connected_to_json) VALUES (?, ?, ?, ?, ?)",
                (fid, p["id"], json.dumps(p["points"]), p.get("length"), json.dumps(p.get("connectedTo") or [])),
            )


# ---------------------------------------------------------------- plan

def _today() -> str:
    return date.today().isoformat()


def _shift(days: int) -> str:
    return (date.today() + timedelta(days=days)).isoformat()


def _label_of(con: sqlite3.Connection, fid: str, node_id: str) -> str:
    if node_id == "in-ingot":
        return "INGOT"
    if node_id == fid:
        return fid.upper()
    r = con.execute(
        "SELECT label FROM layout WHERE facility_id = ? AND node_id = ?", (fid, node_id)
    ).fetchone()
    return r["label"] if r and r["label"] else node_id.upper()


def seed_plan(con: sqlite3.Connection, fid: str, assessment: dict) -> list[dict]:
    """Board cards from the latest assessment: one per ranked finding, one per
    MACC measure. Same rules as app/src/data/plan.ts::seed, so the offline
    client and the server show the same board on first open."""
    people = get_employees(con)
    a = people[0]["id"]
    b = people[2]["id"] if len(people) > 2 else a

    tasks: list[dict] = []
    for l in assessment["losses"]:
        node = l["nodeId"] or fid
        tasks.append({
            "id": l["id"], "title": l["title"], "deviceId": node, "body": l["detail"],
            "column": "critical" if l["class"] == "L1" else "overdue",
            "due": _today() if l["class"] == "L1" else _shift(-14),
            "assigneeId": a, "source": "loss",
        })
    for m in assessment["macc"]:
        material = m["family"] == "material"
        quick = m["paybackMonths"] < 12
        tasks.append({
            "id": f"macc-{m['key']}", "title": m["label"], "deviceId": m["nodeId"],
            "body": m["relation"],
            "column": "critical" if material else "overdue" if quick else "progress",
            "due": _today() if material else _shift(7) if quick else _shift(21),
            "assigneeId": b if m["nodeId"] == "u-comp" else a, "source": "macc",
        })
    put_plan(con, fid, tasks)
    return get_plan(con, fid)


def get_plan(con: sqlite3.Connection, fid: str) -> list[dict]:
    return [
        {"id": r["id"], "title": r["title"], "deviceId": r["device_id"],
         "deviceLabel": _label_of(con, fid, r["device_id"]), "body": r["body"],
         "column": r["column"], "due": r["due"], "assigneeId": r["assignee_id"], "source": r["source"]}
        for r in con.execute("SELECT * FROM plan_task WHERE facility_id = ? ORDER BY sort, rowid", (fid,))
    ]


def put_plan(con: sqlite3.Connection, fid: str, tasks: list[dict]) -> None:
    with write(con):
        con.execute("DELETE FROM plan_task WHERE facility_id = ?", (fid,))
        for i, t in enumerate(tasks):
            con.execute(
                'INSERT INTO plan_task (facility_id, id, title, device_id, body, "column", due, assignee_id, source, sort) '
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (fid, t["id"], t["title"], t["deviceId"], t.get("body", ""), t["column"], t["due"],
                 t["assigneeId"], t["source"], i),
            )


# ---------------------------------------------------------------- workspace

DEFAULT_PROFILE = {
    "firstName": "Arjun", "lastName": "Mehta", "employeeId": "GA-001", "department": "Operations",
    "username": "arjun.mehta", "email": "arjun@greenarc.in", "phone": "9876500123",
    "country": "+91", "access": "Manager", "photo": "",
}

DEFAULT_EMPLOYEES = [
    {"id": "e1", "name": "Arjun Mehta", "employeeId": "GA-001", "position": "Plant manager", "access": "Admin"},
    {"id": "e2", "name": "Priya Shah", "employeeId": "GA-002", "position": "Sustainability officer", "access": "Operational Control"},
    {"id": "e3", "name": "Vikram Singh", "employeeId": "GA-003", "position": "Maintenance engineer", "access": "Operational Control"},
    {"id": "e4", "name": "Neha Patel", "employeeId": "GA-004", "position": "Shift supervisor", "access": "Read-Only"},
    {"id": "e5", "name": "Karan Desai", "employeeId": "GA-005", "position": "Foundry operator", "access": "Read-Only"},
]

DEFAULT_NOTIFY = {
    "alerts": {"closureGap": True, "secGap": True, "measureDue": True, "unmeasured": True, "scheme": True},
    "schedule": "anytime",
    "muted": False,
    "priority": {"high": "Material findings", "medium": "Action-plan measures", "low": "Unmeasured assets"},
}

_PROFILE_COLS = {"firstName": "first_name", "lastName": "last_name", "employeeId": "employee_id",
                 "department": "department", "username": "username", "email": "email", "phone": "phone",
                 "country": "country", "access": "access", "photo": "photo"}


def get_profile(con: sqlite3.Connection) -> dict:
    r = con.execute("SELECT * FROM profile WHERE id = 'me'").fetchone()
    if r is None:
        return dict(DEFAULT_PROFILE)
    return {wire: r[col] for wire, col in _PROFILE_COLS.items()}


def put_profile(con: sqlite3.Connection, profile: dict) -> None:
    cols = list(_PROFILE_COLS.values())
    sets = ", ".join(f"{c} = excluded.{c}" for c in cols)
    with write(con):
        con.execute(
            f"INSERT INTO profile (id, {', '.join(cols)}) VALUES ('me', {', '.join('?' for _ in cols)}) "
            f"ON CONFLICT(id) DO UPDATE SET {sets}",
            tuple(profile[w] for w in _PROFILE_COLS),
        )


def get_employees(con: sqlite3.Connection) -> list[dict]:
    rows = con.execute("SELECT * FROM employee ORDER BY sort, rowid").fetchall()
    if not rows:
        return [dict(e) for e in DEFAULT_EMPLOYEES]
    return [{"id": r["id"], "name": r["name"], "employeeId": r["employee_id"],
             "position": r["position"], "access": r["access"]} for r in rows]


def put_employees(con: sqlite3.Connection, rows: list[dict]) -> None:
    with write(con):
        con.execute("DELETE FROM employee")
        for i, e in enumerate(rows):
            con.execute(
                "INSERT INTO employee (id, name, employee_id, position, access, sort) VALUES (?, ?, ?, ?, ?, ?)",
                (e["id"], e["name"], e["employeeId"], e["position"], e["access"], i),
            )


def get_notify(con: sqlite3.Connection) -> dict:
    r = con.execute("SELECT prefs_json FROM notify_prefs WHERE id = 'me'").fetchone()
    return json.loads(r["prefs_json"]) if r else json.loads(json.dumps(DEFAULT_NOTIFY))


def put_notify(con: sqlite3.Connection, prefs: dict) -> None:
    with write(con):
        con.execute(
            "INSERT INTO notify_prefs (id, prefs_json) VALUES ('me', ?) "
            "ON CONFLICT(id) DO UPDATE SET prefs_json = excluded.prefs_json",
            (json.dumps(prefs),),
        )


# ---------------------------------------------------------------- developer settings

DEFAULT_DEVELOPER = {"geminiApiKey": ""}
_ENV_BY_PREF = {"geminiApiKey": "GEMINI_API_KEY"}


def get_developer(con: sqlite3.Connection) -> dict:
    """Raw developer prefs (the key included). Routes mask before answering."""
    r = con.execute("SELECT prefs_json FROM developer_prefs WHERE id = 'me'").fetchone()
    out = dict(DEFAULT_DEVELOPER)
    if r:
        out.update(json.loads(r["prefs_json"]))
    return out


def put_developer(con: sqlite3.Connection, prefs: dict) -> None:
    with write(con):
        con.execute(
            "INSERT INTO developer_prefs (id, prefs_json) VALUES ('me', ?) "
            "ON CONFLICT(id) DO UPDATE SET prefs_json = excluded.prefs_json",
            (json.dumps(prefs),),
        )
    apply_developer_env(con)


def apply_developer_env(con: sqlite3.Connection) -> None:
    """Push stored provider keys into this process's environment so every
    router that reads os.environ sees the new value on its next request.
    One worker by design (main.py), so process-local is the whole server.
    An empty stored key leaves whatever .env provided."""
    prefs = get_developer(con)
    for pref, env in _ENV_BY_PREF.items():
        val = (prefs.get(pref) or "").strip()
        if val:
            os.environ[env] = val


def mask_key(key: str) -> str:
    key = key or ""
    if len(key) <= 8:
        return "•" * len(key)
    return f"{key[:4]}{'•' * 8}{key[-4:]}"
