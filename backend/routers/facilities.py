"""Facility · nodes · streams · billing. docs/BACKEND.md § 5.

Request bodies are `domain.schema` classes — there is no second schema.
Every write is applied and validated in one transaction, then recomputed
and published (§ 4). A router is a signature, one repo call, one use-case
call, and a return.
"""
from __future__ import annotations

import sqlite3

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, ConfigDict

from domain.schema import BillingPeriod, Measured, Node, Stream

from .. import repo
from ._deps import facility_or_404, get_db, mutate_or_http, require_facility

router = APIRouter(tags=["facilities"])


# ---------------------------------------------------------------- reads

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


# ---------------------------------------------------------------- facility fields

class FacilityPatch(BaseModel):
    """Only the fields given are changed. Not a second Facility schema — the
    graph is edited through the node, stream and billing routes."""
    model_config = ConfigDict(extra="forbid")
    name: str | None = None
    sector: str | None = None
    district: str | None = None
    contractDemandKva: float | None = None
    productUnit: str | None = None
    productOutput: Measured | None = None
    tariffInrPerKwh: float | None = None
    meltedTotalT: float | None = None


_PATCH_COLUMNS = {
    "name": "name", "sector": "sector", "district": "district",
    "contractDemandKva": "contract_demand_kva", "productUnit": "product_unit",
    "tariffInrPerKwh": "tariff_inr_per_kwh", "meltedTotalT": "melted_total_t",
}


@router.put("/facilities/{fid}")
async def patch_facility(fid: str, body: FacilityPatch,
                         con: sqlite3.Connection = Depends(get_db)) -> dict:
    require_facility(con, fid)
    given = body.model_dump(exclude_unset=True)
    scalars = {col: given[key] for key, col in _PATCH_COLUMNS.items() if key in given}
    product = body.productOutput if "productOutput" in given else ...

    await mutate_or_http(con, fid, "facility", None, lambda: repo.update_facility(con, fid, product_output=product, **scalars))
    return await get_facility(fid, con)


# ---------------------------------------------------------------- nodes

@router.post("/facilities/{fid}/nodes", status_code=201)
async def add_node(fid: str, node: Node, con: sqlite3.Connection = Depends(get_db)) -> dict:
    require_facility(con, fid)
    if repo.node_exists(con, fid, node.id):
        raise HTTPException(409, f"node {node.id!r} already exists — PUT to change it")
    await mutate_or_http(con, fid, "node", node.id, lambda: repo.upsert_node(con, fid, node))
    return node.model_dump(mode="json")


@router.put("/facilities/{fid}/nodes/{nid}")
async def put_node(fid: str, nid: str, node: Node,
                   con: sqlite3.Connection = Depends(get_db)) -> dict:
    require_facility(con, fid)
    if node.id != nid:
        raise HTTPException(422, f"body id {node.id!r} does not match path id {nid!r}")
    if not repo.node_exists(con, fid, nid):
        raise HTTPException(404, f"no node {nid!r} in {fid!r} — POST to add it")
    await mutate_or_http(con, fid, "node", nid, lambda: repo.upsert_node(con, fid, node))
    return node.model_dump(mode="json")


@router.delete("/facilities/{fid}/nodes/{nid}", status_code=204)
async def delete_node(fid: str, nid: str, con: sqlite3.Connection = Depends(get_db)) -> Response:
    require_facility(con, fid)
    if not repo.node_exists(con, fid, nid):
        raise HTTPException(404, f"no node {nid!r} in {fid!r}")
    refs = repo.streams_referencing(con, fid, nid)
    if refs:
        raise HTTPException(409, f"node {nid!r} is referenced by stream(s) {', '.join(map(repr, refs))}; delete those first")
    await mutate_or_http(con, fid, "node", nid, lambda: repo.delete_node(con, fid, nid))
    return Response(status_code=204)


# ---------------------------------------------------------------- streams

@router.post("/facilities/{fid}/streams", status_code=201)
async def add_stream(fid: str, stream: Stream, con: sqlite3.Connection = Depends(get_db)) -> dict:
    require_facility(con, fid)
    if repo.stream_exists(con, fid, stream.id):
        raise HTTPException(409, f"stream {stream.id!r} already exists — PUT to change it")
    await mutate_or_http(con, fid, "stream", stream.id, lambda: repo.upsert_stream(con, fid, stream))
    return stream.model_dump(mode="json")


@router.put("/facilities/{fid}/streams/{sid}")
async def put_stream(fid: str, sid: str, stream: Stream,
                     con: sqlite3.Connection = Depends(get_db)) -> dict:
    require_facility(con, fid)
    if stream.id != sid:
        raise HTTPException(422, f"body id {stream.id!r} does not match path id {sid!r}")
    if not repo.stream_exists(con, fid, sid):
        raise HTTPException(404, f"no stream {sid!r} in {fid!r}")
    await mutate_or_http(con, fid, "stream", sid, lambda: repo.upsert_stream(con, fid, stream))
    return stream.model_dump(mode="json")


@router.delete("/facilities/{fid}/streams/{sid}", status_code=204)
async def delete_stream(fid: str, sid: str, con: sqlite3.Connection = Depends(get_db)) -> Response:
    require_facility(con, fid)
    if not repo.stream_exists(con, fid, sid):
        raise HTTPException(404, f"no stream {sid!r} in {fid!r}")
    await mutate_or_http(con, fid, "stream", sid, lambda: repo.delete_stream(con, fid, sid))
    return Response(status_code=204)


# ---------------------------------------------------------------- billing

@router.post("/facilities/{fid}/billing", status_code=201)
async def add_period(fid: str, period: BillingPeriod,
                     con: sqlite3.Connection = Depends(get_db)) -> dict:
    require_facility(con, fid)
    if repo.period_exists(con, fid, period.label):
        raise HTTPException(409, f"billing period {period.label!r} already exists — PUT to change it")
    await mutate_or_http(con, fid, "billing", period.label, lambda: repo.upsert_period(con, fid, period))
    return period.model_dump(mode="json")


@router.put("/facilities/{fid}/billing/{label}")
async def put_period(fid: str, label: str, period: BillingPeriod,
                     con: sqlite3.Connection = Depends(get_db)) -> dict:
    require_facility(con, fid)
    if period.label != label:
        raise HTTPException(422, f"body label {period.label!r} does not match path label {label!r}")
    if not repo.period_exists(con, fid, label):
        raise HTTPException(404, f"no billing period {label!r} in {fid!r}")
    await mutate_or_http(con, fid, "billing", label, lambda: repo.upsert_period(con, fid, period))
    return period.model_dump(mode="json")


@router.delete("/facilities/{fid}/billing/{label}", status_code=204)
async def delete_period(fid: str, label: str, con: sqlite3.Connection = Depends(get_db)) -> Response:
    require_facility(con, fid)
    if not repo.period_exists(con, fid, label):
        raise HTTPException(404, f"no billing period {label!r} in {fid!r}")
    await mutate_or_http(con, fid, "billing", label, lambda: repo.delete_period(con, fid, label))
    return Response(status_code=204)
