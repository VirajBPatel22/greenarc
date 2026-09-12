"""layout · pipes · plan · workspace. docs/BACKEND.md § 5.

These are UI shapes, so they get their own small models — the one place a
schema other than engine/domain/schema.py is allowed. Field names are the
wire names (camelCase) on purpose: what the client sends is what is typed.
"""
from __future__ import annotations

import sqlite3
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from .. import repo, state
from ..events import broadcaster
from ._deps import get_db, require_facility
from engine.domain import factors as engine_factors

router = APIRouter(tags=["state"])


class Wire(BaseModel):
    model_config = ConfigDict(extra="forbid")


class LayoutEntry(Wire):
    x: float
    y: float
    label: str | None = None
    sprite: Literal["beige", "blue", "cooler", "dryer", "tank"] | None = None
    callout: Literal["left", "right", "none"] | None = None
    location: str | None = None
    typeLabel: str | None = None


class Point(Wire):
    x: float
    y: float


class Pipe(Wire):
    id: str
    points: list[Point] = Field(min_length=2)
    length: float | None = None
    connectedTo: list[str] = Field(default_factory=list)


class PlanTask(Wire):
    id: str
    title: str
    deviceId: str
    deviceLabel: str | None = None      # derived on read; accepted and ignored on write
    body: str = ""
    column: Literal["critical", "overdue", "progress"]
    due: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    assigneeId: str
    source: Literal["macc", "loss", "user"]


class Profile(Wire):
    firstName: str
    lastName: str
    employeeId: str
    department: str
    username: str
    email: str
    phone: str
    country: str
    access: str
    photo: str = ""


class Employee(Wire):
    id: str
    name: str
    employeeId: str
    position: str
    access: Literal["Admin", "Operational Control", "Read-Only"]


class Alerts(Wire):
    closureGap: bool
    secGap: bool
    measureDue: bool
    unmeasured: bool
    scheme: bool


class Priority(Wire):
    high: str
    medium: str
    low: str


class NotifyPrefs(Wire):
    alerts: Alerts
    schedule: Literal["receive", "anytime", "hours", "silent"]
    muted: bool
    priority: Priority


# ---------------------------------------------------------------- layout

@router.get("/facilities/{fid}/layout")
async def get_layout(fid: str, con: sqlite3.Connection = Depends(get_db)) -> dict[str, dict]:
    require_facility(con, fid)
    return state.get_layout(con, fid)


@router.put("/facilities/{fid}/layout")
async def put_layout(fid: str, layout: dict[str, LayoutEntry],
                     con: sqlite3.Connection = Depends(get_db)) -> dict[str, dict]:
    require_facility(con, fid)
    state.put_layout(con, fid, {k: v.model_dump(exclude_none=True) for k, v in layout.items()})
    await broadcaster.publish(fid, {"type": "layout.updated"})
    return state.get_layout(con, fid)


# ---------------------------------------------------------------- pipes

@router.get("/facilities/{fid}/pipes")
async def get_pipes(fid: str, con: sqlite3.Connection = Depends(get_db)) -> list[dict]:
    require_facility(con, fid)
    return state.get_pipes(con, fid)


@router.put("/facilities/{fid}/pipes")
async def put_pipes(fid: str, pipes: list[Pipe], con: sqlite3.Connection = Depends(get_db)) -> list[dict]:
    require_facility(con, fid)
    state.put_pipes(con, fid, [p.model_dump() for p in pipes])
    await broadcaster.publish(fid, {"type": "pipes.updated"})
    return state.get_pipes(con, fid)


# ---------------------------------------------------------------- plan

@router.get("/facilities/{fid}/plan")
async def get_plan(fid: str, con: sqlite3.Connection = Depends(get_db)) -> list[dict]:
    """Seeds from the latest assessment the first time it is asked for."""
    require_facility(con, fid)
    tasks = state.get_plan(con, fid)
    if tasks:
        return tasks
    latest = repo.latest_assessment(con, fid)
    if latest is None:
        raise HTTPException(404, f"no assessment for {fid!r} yet, so nothing to plan — POST /facilities/{fid}/assess")
    return state.seed_plan(con, fid, latest)


@router.put("/facilities/{fid}/plan")
async def put_plan(fid: str, tasks: list[PlanTask], con: sqlite3.Connection = Depends(get_db)) -> list[dict]:
    require_facility(con, fid)
    state.put_plan(con, fid, [t.model_dump() for t in tasks])
    await broadcaster.publish(fid, {"type": "plan.updated"})
    return state.get_plan(con, fid)


# ---------------------------------------------------------------- workspace

@router.get("/workspace/profile")
async def get_profile(con: sqlite3.Connection = Depends(get_db)) -> dict:
    return state.get_profile(con)


@router.put("/workspace/profile")
async def put_profile(profile: Profile, con: sqlite3.Connection = Depends(get_db)) -> dict:
    state.put_profile(con, profile.model_dump())
    return state.get_profile(con)


@router.get("/workspace/employees")
async def get_employees(con: sqlite3.Connection = Depends(get_db)) -> list[dict]:
    return state.get_employees(con)


@router.put("/workspace/employees")
async def put_employees(rows: list[Employee], con: sqlite3.Connection = Depends(get_db)) -> list[dict]:
    state.put_employees(con, [e.model_dump() for e in rows])
    return state.get_employees(con)


@router.get("/workspace/notify")
async def get_notify(con: sqlite3.Connection = Depends(get_db)) -> dict:
    return state.get_notify(con)


@router.put("/workspace/notify")
async def put_notify(prefs: NotifyPrefs, con: sqlite3.Connection = Depends(get_db)) -> dict:
    state.put_notify(con, prefs.model_dump())
    return state.get_notify(con)


@router.get("/workspace/factors")
async def get_factors() -> dict:
    """Read-only emission factors from the engine, used for transparency in the Settings tab."""
    return {
        "version": engine_factors.FACTOR_SET_VERSION,
        "items": [
            {
                "key": f.key,
                "label": f.label,
                "value": f.value,
                "perUnit": f.per_unit,
                "emissionUnit": f.emission_unit,
                "authority": f.authority,
                "version": f.version,
                "url": f.url,
                "note": f.note,
            }
            for f in engine_factors._FACTORS
        ]
    }
