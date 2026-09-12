"""Facility · nodes · streams · billing. docs/BACKEND.md § 5.

Request bodies are `domain.schema` classes — there is no second schema.
Every write ends with recompute + publish (§ 4).

Block 1: the two reads. Block 2: the writes, listed at the bottom.
"""
from __future__ import annotations

import sqlite3

from fastapi import APIRouter, Depends

from .. import repo
from ._deps import facility_or_404, get_db

router = APIRouter(tags=["facilities"])


@router.get("/facilities")
async def list_facilities(con: sqlite3.Connection = Depends(get_db)) -> list[dict]:
    return [dict(r) for r in repo.facility_ids(con)]


@router.get("/facilities/{fid}")
async def get_facility(fid: str, con: sqlite3.Connection = Depends(get_db)) -> dict:
    """The stored Facility in schema.py's own shape, plus the two engine call
    parameters kept beside it."""
    facility = facility_or_404(con, fid)
    tariff, melted = repo.load_run_params(con, fid)
    return {**facility.model_dump(mode="json"),
            "tariffInrPerKwh": tariff, "meltedTotalT": melted}


# Block 2 (Krushna):
#   PUT  /facilities/{fid}
#   POST /facilities/{fid}/nodes · PUT/DELETE /facilities/{fid}/nodes/{nid}
#   POST/PUT/DELETE /facilities/{fid}/streams[/{sid}]
#   POST /facilities/{fid}/billing · PUT /facilities/{fid}/billing/{label}
