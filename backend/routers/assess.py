"""POST assess · GET assessment · GET assessments. docs/BACKEND.md § 4–5.

A router is a signature, one repo call, one use-case call, and a return.
"""
from __future__ import annotations

import sqlite3

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from starlette.concurrency import run_in_threadpool

from .. import repo
from ..events import broadcaster
from ..usecases.assess import build
from ._deps import facility_or_404, get_db

router = APIRouter(tags=["assess"])


class AssessRequest(BaseModel):
    trigger: str = "manual"


@router.post("/facilities/{fid}/assess")
async def assess(fid: str, body: AssessRequest | None = None,
                 con: sqlite3.Connection = Depends(get_db)) -> dict:
    """Run the engine over the stored facility state.

    If the inputs have not changed since the latest snapshot, that snapshot
    is the answer and no row is added — the engine is deterministic.
    """
    facility = facility_or_404(con, fid)
    tariff, melted = repo.load_run_params(con, fid)
    h = repo.input_hash(facility, tariff, melted)
    if repo.latest_input_hash(con, fid) == h:
        return repo.latest_assessment(con, fid)

    doc = await run_in_threadpool(build, facility, tariff, melted)
    trigger = (body or AssessRequest()).trigger
    aid = repo.save_assessment(con, fid, doc, trigger=trigger, trigger_ref=None, input_hash=h)
    stored = repo.get_assessment(con, aid)
    await broadcaster.publish(fid, {
        "type": "assessment.updated", "id": aid, "trigger": trigger,
        "triggerRef": None, "closureRho": doc["closure"]["rho"],
    })
    return stored


@router.get("/facilities/{fid}/assessment")
async def latest(fid: str, con: sqlite3.Connection = Depends(get_db)) -> dict:
    doc = repo.latest_assessment(con, fid)
    if doc is None:
        raise HTTPException(404, f"no assessment for {fid!r} yet — POST /facilities/{fid}/assess")
    return doc


@router.get("/facilities/{fid}/assessments")
async def history(fid: str, limit: int = Query(200, ge=1, le=1000),
                  con: sqlite3.Connection = Depends(get_db)) -> list[dict]:
    """Summary rows, oldest first. One point per snapshot; never the documents."""
    return repo.list_assessments(con, fid, limit)


@router.get("/facilities/{fid}/assessments/{aid}")
async def one(fid: str, aid: str, con: sqlite3.Connection = Depends(get_db)) -> dict:
    doc = repo.get_assessment(con, aid)
    if doc is None or doc["facility"]["id"] != fid:
        raise HTTPException(404, f"no assessment {aid!r} for {fid!r}")
    return doc
