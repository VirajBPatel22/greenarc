from __future__ import annotations

import sqlite3

from fastapi import HTTPException, Request

from .. import repo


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
