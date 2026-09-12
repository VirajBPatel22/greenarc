"""In-process fan-out for Server-Sent Events. docs/BACKEND.md § 6.

Every route is `async def`, so publish() runs on the loop that owns the
queues and nothing crosses a thread. That is why the server runs one worker:
the broadcaster is process-local by design, not by accident.

Events carry a type and a hint (an id, a trigger), never a document. The
client's response to every event is the same: refetch the resource.
"""
from __future__ import annotations

import asyncio
from collections import defaultdict


class Broadcaster:
    def __init__(self) -> None:
        self._subs: dict[str, set[asyncio.Queue]] = defaultdict(set)

    def subscribe(self, facility_id: str) -> asyncio.Queue:
        q: asyncio.Queue = asyncio.Queue(maxsize=64)
        self._subs[facility_id].add(q)
        return q

    def unsubscribe(self, facility_id: str, q: asyncio.Queue) -> None:
        self._subs[facility_id].discard(q)

    async def publish(self, facility_id: str, event: dict) -> None:
        for q in list(self._subs[facility_id]):
            try:
                q.put_nowait(event)
            except asyncio.QueueFull:
                # A client 64 events behind will refetch on reconnect anyway.
                pass

    def subscribers(self, facility_id: str) -> int:
        return len(self._subs[facility_id])


broadcaster = Broadcaster()
