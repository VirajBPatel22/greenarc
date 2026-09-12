from __future__ import annotations

from fastapi import APIRouter, Request

from .. import config, db

router = APIRouter(tags=["health"])


@router.get("/health")
async def health(request: Request) -> dict:
    con = request.app.state.db
    return {
        "ok": True,
        "dbPath": str(config.DB_PATH),
        "snapshots": db.snapshot_count(con),
    }
