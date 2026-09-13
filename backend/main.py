"""GreenArc API.

    .venv/bin/uvicorn backend.main:app --host 127.0.0.1 --port 8000 --workers 1 --reload

One worker, by design: the SSE broadcaster is process-local (events.py).
"""
from __future__ import annotations

from dotenv import load_dotenv
load_dotenv()

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from . import config, db
from . import state as ui_state
from .routers import assess, advisor, events, facilities, health, state, voice, intake


@asynccontextmanager
async def lifespan(app: FastAPI):
    con = db.connect(config.DB_PATH)
    db.apply_schema(con)
    ui_state.apply_developer_env(con)   # stored Gemini key beats .env
    app.state.db = con
    try:
        yield
    finally:
        con.close()


app = FastAPI(title="GreenArc", version="0.1", lifespan=lifespan)



@app.exception_handler(RequestValidationError)
async def validation_as_a_sentence(request: Request, exc: RequestValidationError) -> JSONResponse:
    """422 detail is a sentence (docs/BACKEND.md § 11 rule 6). A schema.py
    validator's message comes through verbatim; a field error is prefixed
    with the field. The raw list is kept under `errors` for forms that want
    to highlight a field."""
    parts = []
    for e in exc.errors():
        msg = e["msg"].removeprefix("Value error, ")
        field = ".".join(str(x) for x in e["loc"] if x != "body")
        parts.append(f"{field}: {msg}" if field else msg)
    return JSONResponse(status_code=422, content={"detail": "; ".join(parts), "errors": jsonable_encoder(exc.errors())})


app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

for r in (health.router, facilities.router, assess.router, events.router, state.router, voice.router, intake.router, advisor.router):
    app.include_router(r, prefix=config.API_PREFIX)
