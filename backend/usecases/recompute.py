"""Every write ends here. docs/BACKEND.md § 4.

mutate() is the one path from a request to disk for engine data:

    lock → BEGIN IMMEDIATE → apply the write → load the Facility (schema.py
    validates) → run the engine in the threadpool → store the snapshot →
    COMMIT → publish

If any step fails, ROLLBACK, and nothing reaches disk — not the write, not
a snapshot. A node edit that validates but leaves the engine with no bill
to close against is refused with the engine's own sentence, and the node is
as it was. There is no "save without assessing": the assessment is the
saved state.

The lock is the "one writer" of the design made explicit. Routes are async
and the connection is shared, so without it two writes could interleave
around the await and try to open a second transaction on one connection.
"""
from __future__ import annotations

import asyncio
import sqlite3
from collections.abc import Callable

from starlette.concurrency import run_in_threadpool

from .. import repo
from ..events import broadcaster
from .assess import build

_write_lock = asyncio.Lock()


async def mutate(con: sqlite3.Connection, fid: str, trigger: str, trigger_ref: str | None,
                 apply: Callable[[], None] | None = None) -> dict:
    """Apply `apply` (if any) and return the assessment for the resulting state.

    Raises KeyError for an unknown facility and ValueError with the
    validator's or the engine's sentence when the state is not assessable;
    routers map those to 404 and 422.
    """
    async with _write_lock:
        con.execute("BEGIN IMMEDIATE")
        try:
            if apply is not None:
                apply()
            facility = repo.load_facility(con, fid)
            tariff, melted = repo.load_run_params(con, fid)
            h = repo.input_hash(facility, tariff, melted)
            if repo.latest_input_hash(con, fid) == h:
                con.execute("COMMIT")
                return repo.latest_assessment(con, fid)
            doc = await run_in_threadpool(build, facility, tariff, melted)
            aid = repo.insert_assessment(con, fid, doc, trigger=trigger, trigger_ref=trigger_ref, input_hash=h)
        except BaseException:
            con.execute("ROLLBACK")
            raise
        con.execute("COMMIT")

    await broadcaster.publish(fid, {
        "type": "assessment.updated", "id": aid, "trigger": trigger,
        "triggerRef": trigger_ref, "closureRho": doc["closure"]["rho"],
    })
    return repo.get_assessment(con, aid)


async def recompute(con: sqlite3.Connection, fid: str, trigger: str, trigger_ref: str | None) -> dict:
    """The latest assessment for the facility's current state, computing it if stale."""
    return await mutate(con, fid, trigger, trigger_ref, apply=None)
