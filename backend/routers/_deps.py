from __future__ import annotations

import sqlite3
from collections.abc import Callable

from fastapi import HTTPException, Request

from .. import repo
from ..usecases.recompute import mutate


def get_db(request: Request) -> sqlite3.Connection:
    return request.app.state.db


def facility_or_404(con: sqlite3.Connection, fid: str):
    """The Facility, or a 404 whose detail is a sentence."""
    try:
        return repo.load_facility(con, fid)
    except KeyError:
        raise HTTPException(404, f"no facility {fid!r}") from None
    except ValueError as e:
        # A stored row schema.py will not accept. The message is the validator's.
        raise HTTPException(422, str(e)) from None


def require_facility(con: sqlite3.Connection, fid: str) -> None:
    if con.execute("SELECT 1 FROM facility WHERE id = ?", (fid,)).fetchone() is None:
        raise HTTPException(404, f"no facility {fid!r}")


async def mutate_or_http(con: sqlite3.Connection, fid: str, trigger: str, trigger_ref: str | None,
                         apply: Callable[[], None] | None = None) -> dict:
    """usecases.recompute.mutate with its two failure modes turned into
    responses. The 422 detail is the validator's or the engine's sentence,
    never a paraphrase."""
    try:
        return await mutate(con, fid, trigger, trigger_ref, apply)
    except KeyError:
        raise HTTPException(404, f"no facility {fid!r}") from None
    except ValueError as e:
        raise HTTPException(422, str(e)) from None
