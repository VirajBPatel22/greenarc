"""GreenArc API.

    .venv/bin/uvicorn backend.main:app --host 127.0.0.1 --port 8000 --workers 1 --reload

One worker, by design: the SSE broadcaster is process-local (events.py).
"""
from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import config, db
from .routers import assess, events, facilities, health, state


@asynccontextmanager
async def lifespan(app: FastAPI):
    con = db.connect(config.DB_PATH)
    db.apply_schema(con)
    app.state.db = con
    try:
        yield
    finally:
        con.close()


app = FastAPI(title="GreenArc", version="0.1", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

for r in (health.router, facilities.router, assess.router, events.router, state.router):
    app.include_router(r, prefix=config.API_PREFIX)
