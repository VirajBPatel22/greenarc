from __future__ import annotations

import asyncio

from backend.events import Broadcaster


def test_publish_reaches_every_subscriber_of_that_facility_only():
    async def run():
        b = Broadcaster()
        a1, a2, other = b.subscribe("fac-a"), b.subscribe("fac-a"), b.subscribe("fac-b")
        await b.publish("fac-a", {"type": "assessment.updated", "id": "x"})
        assert a1.get_nowait()["id"] == "x"
        assert a2.get_nowait()["id"] == "x"
        assert other.empty()
        b.unsubscribe("fac-a", a1)
        assert b.subscribers("fac-a") == 1
    asyncio.run(run())


def test_a_full_queue_drops_rather_than_blocks():
    async def run():
        b = Broadcaster()
        q = b.subscribe("fac-a")
        for i in range(70):                      # maxsize is 64
            await b.publish("fac-a", {"type": "t", "i": i})
        assert q.qsize() == 64
    asyncio.run(run())
