"""GET /facilities/{fid}/events — one SSE stream per browser tab. docs/BACKEND.md § 6."""
from __future__ import annotations

import json

from fastapi import APIRouter, Request
from sse_starlette import EventSourceResponse, ServerSentEvent

from ..events import broadcaster

router = APIRouter(tags=["events"])


@router.get("/facilities/{fid}/events")
async def events(fid: str, request: Request) -> EventSourceResponse:
    q = broadcaster.subscribe(fid)

    async def gen():
        try:
            while True:
                if await request.is_disconnected():
                    break
                ev = await q.get()
                yield ServerSentEvent(event=ev["type"], data=json.dumps(ev))
        finally:
            broadcaster.unsubscribe(fid, q)

    return EventSourceResponse(gen(), ping=15)
