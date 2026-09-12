# GreenArc — backend

FastAPI over SQLite, wrapping an engine that already exists. This document is
the contract for `backend/`: the tables, the endpoints, the events, and the
rules. It supersedes the schema and endpoint sections of
`backend_decision.md` and `backend_roadmap.md`; those files are kept for their
RAG and LLM-routing notes and carry a banner saying so.

If something here disagrees with `engine/domain/schema.py`, the engine is
right and this document has a bug.

---

## 1. What the backend is

```
app (React)  ──HTTP/SSE──▶  backend (FastAPI)  ──import──▶  engine/domain (pure)
                                   │
                                   ▼
                            backend/greenarc.db (SQLite, WAL)
```

Three responsibilities, nothing else:

1. **Persist a `Facility`** — its nodes, streams and billing periods — in
   tables that mirror `schema.py`.
2. **Run the assessment** on every write and keep every result as a snapshot.
3. **Tell open clients** that a snapshot exists, over Server-Sent Events.

Plus a handful of tables for state the UI owns (canvas positions, pipes, the
action-plan board, the workspace roster) that carry no figures.

The engine stays where it is. `backend/` imports `engine.domain`; nothing in
`engine/` imports `backend/`. Rule 1 of `engine/CLAUDE.md` — *`domain/`
performs no I/O* — is preserved by construction: the only I/O is here.

---

## 2. Layout

```
backend/
├── main.py             FastAPI app, CORS, routers, lifespan (opens DB, seeds if empty)
├── config.py           Settings via pydantic BaseSettings: DB path, CORS origin
├── db.py               connect(), WAL + busy_timeout, apply schema.sql
├── schema.sql          the tables in §3, verbatim
├── repo.py             Facility ⇄ rows. The only file that writes SQL for engine data
├── state.py            UI-state tables ⇄ rows (layout, pipes, plan, workspace)
├── events.py           Broadcaster: subscribe() → asyncio.Queue, publish(event)
├── usecases/
│   └── assess.py       build(facility, tariff, melted_t) -> dict   ← lifted from tools/make_fixture.py
├── routers/
│   ├── facilities.py   GET facility · nodes · streams · billing
│   ├── assess.py       POST assess · GET assessment · GET assessments
│   ├── events.py       GET events (SSE)
│   ├── state.py        layout · pipes · plan · workspace
│   └── intake.py       (Block 5) POST intake/bill · intake/voice
├── seed.py             fixture facility → DB → one assessment. Idempotent. --reset drops first
├── replay.py           appends monthly periods on a timer, each a recompute (Block 3)
├── requirements.txt
└── tests/
    ├── test_repo_roundtrip.py    casting_unit() → save → load → equal
    └── test_assess_matches_fixture.py   build() == make_fixture output
```

Flat, by responsibility, small files with honest names — the same convention
as `engine/domain/`. Not the per-domain-package structure of the FastAPI
template; that is for products with twenty routers, and this has five.

`greenarc.db` is git-ignored. `seed.py` recreates it in under a second.

---

## 3. Tables

Every column that holds an engine quantity mirrors a field on
`engine/domain/schema.py`, same name, same enum values. A `Measured` is four
columns — `<x>_value`, `<x>_unit`, `<x>_tier`, `<x>_source` — never a bare
number. That is Rule 5 (*every reported quantity carries a provenance tier*)
made structural.

Naming: `snake_case`, singular table names, `_at` for timestamps, `_json` for
a JSON-encoded column. Text primary keys because the engine uses string ids.

```sql
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

-- ---------------------------------------------------------------- engine data
-- schema.Facility. tariff and melted_total_t are engine *call parameters*
-- (interventions.generate), not Facility fields; they live here so one row
-- fully determines one assessment.
CREATE TABLE IF NOT EXISTS facility (
  id                   TEXT PRIMARY KEY,
  name                 TEXT NOT NULL,
  sector               TEXT NOT NULL,
  district             TEXT,
  contract_demand_kva  REAL,
  product_unit         TEXT NOT NULL DEFAULT 't',
  product_value        REAL,
  product_unit_m       TEXT,          -- Measured.unit of product_output
  product_tier         TEXT CHECK (product_tier IN ('T1','T2','T3','T4')),
  product_source       TEXT,
  tariff_inr_per_kwh   REAL NOT NULL DEFAULT 7.50,
  melted_total_t       REAL,
  created_at           TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at           TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- schema.Node. The validator in schema.py (a process node has a full rating
-- XOR a quantity) runs in repo.load_facility(); the DB does not re-express it.
CREATE TABLE IF NOT EXISTS node (
  facility_id     TEXT NOT NULL REFERENCES facility(id) ON DELETE CASCADE,
  id              TEXT NOT NULL,
  name            TEXT NOT NULL,
  role            TEXT NOT NULL CHECK (role IN ('input','process','output')),
  node_class      TEXT NOT NULL,      -- schema.NodeClass value, e.g. 'holding_furnace'
  rated_kw        REAL,
  hours_per_year  REAL,
  load_factor     REAL CHECK (load_factor IS NULL OR (load_factor BETWEEN 0 AND 1)),
  fuel            TEXT,
  quantity_value  REAL,
  quantity_unit   TEXT,
  quantity_tier   TEXT CHECK (quantity_tier IS NULL OR quantity_tier IN ('T1','T2','T3','T4')),
  quantity_source TEXT,
  destination     TEXT,               -- schema.Destination value
  factor_key      TEXT,
  temperature_c   REAL,
  moisture_pct    REAL,
  contamination   TEXT CHECK (contamination IS NULL OR contamination IN ('low','medium','high')),
  tier            TEXT NOT NULL DEFAULT 'T3' CHECK (tier IN ('T1','T2','T3','T4')),
  sort            INTEGER NOT NULL DEFAULT 0,   -- preserves declared order; the engine is order-stable
  PRIMARY KEY (facility_id, id)
);

-- schema.Stream
CREATE TABLE IF NOT EXISTS stream (
  facility_id     TEXT NOT NULL REFERENCES facility(id) ON DELETE CASCADE,
  id              TEXT NOT NULL,
  source          TEXT NOT NULL,
  target          TEXT NOT NULL,
  kind            TEXT NOT NULL,      -- schema.StreamKind value
  quantity_value  REAL NOT NULL,
  quantity_unit   TEXT NOT NULL,
  quantity_tier   TEXT NOT NULL CHECK (quantity_tier IN ('T1','T2','T3','T4')),
  quantity_source TEXT,
  destination     TEXT,
  PRIMARY KEY (facility_id, id),
  FOREIGN KEY (facility_id, source) REFERENCES node(facility_id, id),
  FOREIGN KEY (facility_id, target) REFERENCES node(facility_id, id)
);

-- schema.BillingPeriod. fuel is dict[str, Measured]; stored as JSON because
-- its keys are open-ended. Everything else is columns.
CREATE TABLE IF NOT EXISTS billing_period (
  facility_id            TEXT NOT NULL REFERENCES facility(id) ON DELETE CASCADE,
  label                  TEXT NOT NULL,     -- '2026-07' or '2025-26'
  electricity_value      REAL,
  electricity_unit       TEXT,
  electricity_tier       TEXT CHECK (electricity_tier IS NULL OR electricity_tier IN ('T1','T2','T3','T4')),
  electricity_source     TEXT,
  amount_value           REAL,
  amount_unit            TEXT,
  amount_tier            TEXT,
  amount_source          TEXT,
  fuel_json              TEXT NOT NULL DEFAULT '{}',
  extraction_confidence  REAL NOT NULL DEFAULT 1.0 CHECK (extraction_confidence BETWEEN 0 AND 1),
  source_file            TEXT,              -- set by intake; NULL when typed in
  sort                   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (facility_id, label)
);

-- One row per engine run. `document` is the exact JSON the client types as
-- Assessment (the make_fixture.py shape). The summary columns exist so the
-- history endpoint never parses a blob.
CREATE TABLE IF NOT EXISTS assessment (
  id              TEXT PRIMARY KEY,   -- ulid or uuid4; sortable by created_at regardless
  facility_id     TEXT NOT NULL REFERENCES facility(id) ON DELETE CASCADE,
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  trigger         TEXT NOT NULL CHECK (trigger IN ('seed','node','billing','stream','facility','replay','manual')),
  trigger_ref     TEXT,               -- node id / period label that caused it
  input_hash      TEXT NOT NULL,      -- sha256 of the canonical Facility JSON + tariff + melted_t
  baseline_t      REAL NOT NULL,
  closure_rho     REAL NOT NULL,
  closure_gap_kwh REAL NOT NULL,
  sec_value       REAL NOT NULL,
  sec_gamma       REAL NOT NULL,
  bundle_capex    REAL NOT NULL,
  annual_saving   REAL NOT NULL,
  attributable_kwh REAL NOT NULL DEFAULT 0,
  billed_kwh      REAL NOT NULL DEFAULT 0,
  per_asset_json  TEXT NOT NULL DEFAULT '[]',   -- [{nodeId, kwh}] so Trend can draw a unit without the blob
  document        TEXT NOT NULL       -- JSON
);
CREATE INDEX IF NOT EXISTS assessment_facility_time ON assessment(facility_id, created_at);

-- ---------------------------------------------------------------- UI state
-- Nothing below carries a figure. If a column here ever holds a kWh, a tonne
-- or a rupee, it is a bug.

-- Canvas position and presentation per node (app/src/data/roster.ts patches).
CREATE TABLE IF NOT EXISTS layout (
  facility_id  TEXT NOT NULL REFERENCES facility(id) ON DELETE CASCADE,
  node_id      TEXT NOT NULL,
  x            REAL NOT NULL,
  y            REAL NOT NULL,
  label        TEXT,                  -- 'MELT-01'
  sprite       TEXT,                  -- beige | blue | cooler | dryer | tank
  callout      TEXT,                  -- left | right | none
  location     TEXT,
  type_label   TEXT,                  -- 'Process / melting' (display only; node_class is the truth)
  PRIMARY KEY (facility_id, node_id)
);

-- Pipes drawn on the canvas (app/src/data/plant.ts Pipe). Decoration, not
-- schema.Stream: a drawn pipe carries no quantity.
CREATE TABLE IF NOT EXISTS pipe (
  facility_id       TEXT NOT NULL REFERENCES facility(id) ON DELETE CASCADE,
  id                TEXT NOT NULL,
  points_json       TEXT NOT NULL,    -- [{x,y},...]
  length            REAL,
  connected_to_json TEXT NOT NULL DEFAULT '[]',
  PRIMARY KEY (facility_id, id)
);

-- Action plan board (app/src/data/plan.ts PlanTask).
CREATE TABLE IF NOT EXISTS plan_task (
  facility_id   TEXT NOT NULL REFERENCES facility(id) ON DELETE CASCADE,
  id            TEXT NOT NULL,
  title         TEXT NOT NULL,
  device_id     TEXT NOT NULL,
  body          TEXT NOT NULL DEFAULT '',
  "column"      TEXT NOT NULL CHECK ("column" IN ('critical','overdue','progress')),
  due           TEXT NOT NULL,        -- YYYY-MM-DD
  assignee_id   TEXT NOT NULL,
  source        TEXT NOT NULL CHECK (source IN ('macc','loss','user')),
  sort          INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (facility_id, id)
);

-- Workspace (app/src/data/workspace.ts). Single-tenant for the demo.
CREATE TABLE IF NOT EXISTS employee (
  id           TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  employee_id  TEXT NOT NULL UNIQUE,
  position     TEXT NOT NULL,
  access       TEXT NOT NULL CHECK (access IN ('Admin','Operational Control','Read-Only')),
  sort         INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS profile (
  id           TEXT PRIMARY KEY DEFAULT 'me',
  first_name   TEXT NOT NULL, last_name TEXT NOT NULL,
  employee_id  TEXT NOT NULL, department TEXT NOT NULL,
  username     TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL,
  country      TEXT NOT NULL, access TEXT NOT NULL, photo TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS notify_prefs (
  id           TEXT PRIMARY KEY DEFAULT 'me',
  prefs_json   TEXT NOT NULL         -- NotifyPrefs verbatim; it is one object the UI owns
);
```

### Why these choices

- **Flattened `Measured`, not a `measured` table.** Four columns per quantity
  is repetitive to write and trivial to read. A normalised `measured` table
  with foreign keys would make `load_facility()` a five-way join for a
  facility with eight nodes. Repetition in DDL is cheaper than a join in every
  read.
- **`assessment.document` is a blob and that is fine.** The client wants the
  whole thing; the history endpoint wants seven numbers; nobody wants to query
  inside `macc[3].constraints`. The summary columns serve the second case, the
  blob the first.
- **`input_hash`.** Two writes that produce the same `Facility` produce the
  same hash; `assess` can return the existing snapshot instead of appending a
  duplicate. Determinism (engine Rule 4) is what makes this safe.
- **UI state is separate tables, not a `metadata` JSON on `node`.** Positions
  change on every drag; nameplates change once. Mixing them means every drag
  re-validates a `Node` and re-runs the engine for nothing.
- **No `user`/`session` tables.** Auth stays device-local as it is today
  (`app/src/data/session.ts`). A real auth layer is not ten-hour work and is
  not what a judge is evaluating. The employee roster moves server-side so
  sign-in and Settings agree across devices; the password check does not.

---

## 4. The assess use-case

`backend/usecases/assess.py`:

```python
def build(facility: Facility, tariff: float, melted_total_t: float | None) -> dict:
    """The assessment document. Lifted verbatim from tools/make_fixture.py."""
```

Same body as `make_fixture.py::build()` today, with the three fixture
constants (`casting_unit()`, `TARIFF_INR_PER_KWH`, `MELTED_TOTAL_T`) turned
into parameters. `tools/make_fixture.py` then becomes:

```python
from backend.usecases.assess import build
data = build(casting_unit(), TARIFF_INR_PER_KWH, MELTED_TOTAL_T)
```

One implementation. `backend/tests/test_assess_matches_fixture.py` asserts the
two are equal, key for key, and that test is what "the backend is correct"
means.

The response adds two top-level keys the fixture does not have — `id` and
`createdAt` — and nothing else. The client's `Assessment` type gets those two
optional fields.

**Recompute-on-write.** Every mutation of `facility`, `node`, `stream` or
`billing_period` ends with:

```python
facility = repo.load_facility(fid)              # validated by schema.py on the way out
doc = build(facility, row.tariff, row.melted_total_t)
snapshot = repo.save_assessment(fid, doc, trigger="node", trigger_ref=node_id)
await events.publish(fid, {"type": "assessment.updated", "id": snapshot.id})
```

The engine takes tens of milliseconds on this facility. Run it inline via
`await run_in_threadpool(build, ...)` so the event loop is not blocked while
it runs; do not add a queue, a worker, or a "pending" state. There is nothing
to wait for.

If `repo.load_facility()` raises — the operator just made a process node with
a partial rating — the write is rolled back and the API returns **422** with
the validator's message verbatim. That message was written to be read
(*"process node 'u-hold' has a partial rating; missing load_factor"*). Do not
paraphrase it.

---

## 5. Endpoints

Base path `/api/v1`. JSON in, JSON out, `camelCase` keys on the wire because
that is what `Assessment` already uses; the repo layer converts. Errors are
`{"detail": "..."}` — FastAPI's default — and the detail is a sentence.

| Method | Path | Body → Response | Side effect |
|---|---|---|---|
| `GET` | `/health` | → `{ok, dbPath, snapshots}` | — |
| `GET` | `/facilities` | → `[{id, name, sector, district}]` | — |
| `GET` | `/facilities/{fid}` | → `Facility` (schema.py shape, `model_dump(mode="json")`) plus `tariffInrPerKwh`, `meltedTotalT` | — |
| `PUT` | `/facilities/{fid}` | `{name?, sector?, district?, contractDemandKva?, productOutput?, tariffInrPerKwh?, meltedTotalT?}` → `Facility` | recompute · publish |
| `POST` | `/facilities/{fid}/nodes` | `Node` → `Node` | recompute · publish |
| `PUT` | `/facilities/{fid}/nodes/{nid}` | `Node` (full) → `Node` | recompute · publish |
| `DELETE` | `/facilities/{fid}/nodes/{nid}` | → `204` · `409` if a stream references it | recompute · publish |
| `POST` `PUT` `DELETE` | `/facilities/{fid}/streams[/{sid}]` | `Stream` | recompute · publish |
| `POST` | `/facilities/{fid}/billing` | `BillingPeriod` → `BillingPeriod` | recompute · publish |
| `PUT` | `/facilities/{fid}/billing/{label}` | `BillingPeriod` | recompute · publish |
| `POST` | `/facilities/{fid}/assess` | `{trigger?: "manual"}` → `Assessment` | new snapshot unless `input_hash` matches latest · publish |
| `GET` | `/facilities/{fid}/assessment` | → latest `Assessment` · `404` if none | — |
| `GET` | `/facilities/{fid}/assessments?limit=200` | → `[{id, createdAt, trigger, triggerRef, baselineT, closureRho, closureGapKwh, secValue, secGamma, bundleCapex, annualSaving, attributableKwh, billedKwh, perAsset: [{nodeId, kwh}]}]` oldest first | — |
| `GET` | `/facilities/{fid}/assessments/{aid}` | → that `Assessment` | — |
| `GET` | `/facilities/{fid}/events` | SSE stream, see §6 | — |
| `GET` `PUT` | `/facilities/{fid}/layout` | `{[nodeId]: {x, y, label?, sprite?, callout?, location?, typeLabel?}}` | publish `layout.updated` |
| `GET` `PUT` | `/facilities/{fid}/pipes` | `Pipe[]` | publish `pipes.updated` |
| `GET` `PUT` | `/facilities/{fid}/plan` | `PlanTask[]` · `GET` seeds from latest assessment when empty | publish `plan.updated` |
| `GET` `PUT` | `/workspace/profile` | `Profile` | — |
| `GET` `PUT` | `/workspace/employees` | `Employee[]` | — |
| `GET` `PUT` | `/workspace/notify` | `NotifyPrefs` | — |
| `POST` | `/intake/bill` | multipart PDF → **draft** `BillingPeriod` with `extractionConfidence` and `sourceFile`. Not saved. | — (Block 5) |
| `POST` | `/intake/voice` | multipart audio → `{transcript, draft: Partial<Facility>}`. Not saved. | — (Block 5) |

`PUT` on the four UI-state resources replaces the whole document. They are
small, the UI already holds the whole thing, and merge semantics are where
"which tab wins" bugs come from.

**Validation lives in `schema.py`, not in the router.** A router receives a
`Node` because the request body is typed as `engine.domain.schema.Node`;
pydantic runs the same validator the engine runs. There is no second schema
for the API. If the engine will not accept it, the API will not either, with
the same message.

---

## 6. Events

`GET /api/v1/facilities/{fid}/events` is a Server-Sent Events stream using
[`sse-starlette`](https://github.com/sysid/sse-starlette). One connection per
browser tab.

```
event: assessment.updated
data: {"id": "01J...", "trigger": "node", "triggerRef": "u-hold", "closureRho": 0.19}

event: layout.updated
data: {}

event: pipes.updated
data: {}

event: plan.updated
data: {}
```

The client's response to every event is the same: **refetch the resource**.
Events carry an id and a hint, never the document. This keeps the stream tiny
and means a missed event costs one stale second, not a divergent state.

`backend/events.py`:

```python
class Broadcaster:
    def __init__(self) -> None:
        self._subs: dict[str, set[asyncio.Queue]] = defaultdict(set)

    def subscribe(self, fid: str) -> asyncio.Queue:
        q: asyncio.Queue = asyncio.Queue(maxsize=64)
        self._subs[fid].add(q)
        return q

    def unsubscribe(self, fid: str, q: asyncio.Queue) -> None:
        self._subs[fid].discard(q)

    async def publish(self, fid: str, event: dict) -> None:
        for q in list(self._subs[fid]):
            try:
                q.put_nowait(event)
            except asyncio.QueueFull:
                pass   # a client that has not drained 64 events will refetch on reconnect anyway
```

The router:

```python
@router.get("/facilities/{fid}/events")
async def events(fid: str, request: Request):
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
```

All routes are `async def`, so `publish()` is called on the loop that owns the
queues and there is no cross-thread hand-off. This is why **one uvicorn
worker** is the design: the broadcaster is process-local.

Two things people trip on:

- Browsers cap HTTP/1.1 connections per origin at six. One `EventSource` per
  tab, opened once in the store, never per component.
- The Vite dev proxy streams SSE correctly, but only if the route is proxied
  (`/api` → `127.0.0.1:8000`). Hitting `:8000` directly from `:5173` needs
  CORS *and* loses the cookie-free simplicity; proxy it.

---

## 7. SQLite

`backend/db.py`:

```python
def connect(path: Path) -> sqlite3.Connection:
    con = sqlite3.connect(path, check_same_thread=False, isolation_level=None)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA journal_mode = WAL")
    con.execute("PRAGMA busy_timeout = 5000")
    con.execute("PRAGMA foreign_keys = ON")
    con.execute("PRAGMA synchronous = NORMAL")
    return con
```

- **WAL** so a reader (the history endpoint) never blocks a writer (a drag).
- **`busy_timeout = 5000`** so a second writer waits instead of raising
  `SQLITE_BUSY`. Never run without it.
- **`isolation_level=None`** — autocommit — and explicit `BEGIN IMMEDIATE`
  around every multi-statement write, so the write lock is taken at the
  start rather than upgraded mid-transaction (which is where "database is
  locked despite timeout" comes from).
- **One connection, one process.** With async routes and sub-millisecond
  queries there is no pool to manage. Do not add one.

`repo.py` is the only file that writes SQL for engine tables; `state.py` for
UI-state tables. Routers call functions; they do not hold SQL.

---

## 8. Seed and replay

```bash
.venv/bin/python -m backend.seed            # fixture facility, one assessment
.venv/bin/python -m backend.seed --reset    # drop and recreate first
.venv/bin/python -m backend.replay --every 8   # Block 3: twelve monthly periods, one per 8 s
```

`seed.py` writes `tests.fixtures.casting_unit()` through `repo.save_facility`,
so the seed path and the API path are the same code. The first assessment it
produces must equal `app/src/data/assessment.json` — that is the same test as
§4, run against the database.

`replay.py` appends billing periods labelled `2025-10` … `2026-09`, each
carrying `tier = "T3"` and `source = "illustrative monthly split of the
annual bill"`. The snapshot rows it creates have `trigger = "replay"`. The
client shows the word *replay* wherever it shows those points. This is the
line between a demo and a fabrication: the data is labelled as what it is.

---

## 9. Intake (Block 5)

`POST /intake/bill` accepts a PDF, runs `pymupdf4llm` to text, asks the model
for a `BillingPeriod`-shaped extraction with a confidence, and **returns a
draft**. The client shows the draft beside the page image; the operator
confirms; only then does the client `POST /facilities/{fid}/billing`. The
model never writes to the database.

`extraction_confidence` is the model's own estimate, clamped to `[0, 1]`, and
the period's `electricity_tier` is `T1` only if the operator confirms the
figure against the page; otherwise `T2`.

Voice follows the same shape and is specified in `EVIDENCE.md` § Voice.

---

## 10. Run

```bash
# once
.venv/bin/pip install -r backend/requirements.txt

# every time
.venv/bin/python -m backend.seed
.venv/bin/uvicorn backend.main:app --host 127.0.0.1 --port 8000 --workers 1 --reload
```

`backend/requirements.txt`, pinned to what `pip index` reports today:

```
fastapi==0.141.1
uvicorn[standard]==0.52.4
sse-starlette==3.4.11
pydantic==2.13.5
python-multipart==0.0.20
```

Block 5 adds `pymupdf4llm` and `google-genai`. Not before.

Tests:

```bash
.venv/bin/python -m pytest backend/tests engine/tests -q
```

---

## 11. Rules for this directory

1. **No SQL in routers. No engine calls in routers.** A router validates the
   body (by typing it), calls one function in `repo`/`state`/`usecases`, and
   returns. If a router is longer than twenty lines, something leaked.
2. **No second schema.** Request and response bodies for engine data are
   `engine.domain.schema` classes. Do not write `NodeIn`, `NodeOut`,
   `NodeCreate`. One `Node`.
3. **No network on the assess path.** `assess` reads the DB and calls the
   engine. Emission factors are in `factors.py`, versioned and cited. If a
   factor set is refreshed from Climatiq or CEA, that is a script that edits
   `factors.py` and a commit that says so — not a request at assessment time.
4. **Every write recomputes.** There is no "save without assessing". The
   assessment *is* the saved state.
5. **The model never writes.** Intake returns drafts. Evidence returns
   bindings with verdicts. A human confirms; the API persists.
6. **Errors are sentences.** `422 {"detail": "process node 'u-hold' has a
   partial rating; missing load_factor"}`. Not `{"error": "VALIDATION_ERROR",
   "code": 4001}`.
7. **Label replayed or illustrative data at the source.** `trigger`,
   `tier`, `source` columns exist so the UI can say what a point is without
   guessing.

---

## Sources

- [sse-starlette](https://github.com/sysid/sse-starlette) — `EventSourceResponse`, `ServerSentEvent`, `ping`, disconnect detection.
- [SQLite: WAL mode](https://sqlite.org/wal.html) and [Bert Hubert, *SQLITE_BUSY despite a timeout*](https://berthub.eu/articles/posts/a-brief-post-on-sqlite3-database-locked-despite-timeout/) — why `BEGIN IMMEDIATE`.
- [zhanymkanov/fastapi-best-practices](https://github.com/zhanymkanov/fastapi-best-practices) — async routes and blocking I/O; "excessively use Pydantic"; DB naming conventions. Adopted where it fits five routers; its per-domain package layout is not.
- [fastapi/full-stack-fastapi-template](https://github.com/fastapi/full-stack-fastapi-template) — read for the routers/crud/models split; deliberately not copied.
