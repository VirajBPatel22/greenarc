"""POST assess · GET assessment · GET assessments. docs/BACKEND.md § 4–5.

A router is a signature, one repo call, one use-case call, and a return.
"""
from __future__ import annotations

import sqlite3

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel

from .. import repo
from ._deps import get_db, mutate_or_http

router = APIRouter(tags=["assess"])


class AssessRequest(BaseModel):
    trigger: str = "manual"


@router.post("/facilities/{fid}/assess")
async def assess(fid: str, body: AssessRequest | None = None,
                 con: sqlite3.Connection = Depends(get_db)) -> dict:
    """Run the engine over the stored facility state. Returns the existing
    snapshot when the inputs have not changed — the engine is deterministic."""
    trigger = (body or AssessRequest()).trigger
    return await mutate_or_http(con, fid, trigger, None)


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
