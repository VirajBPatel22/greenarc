# GreenArc — the ten-hour plan

Written 12 Sep 2026 against `main` at the README rewrite. This is the order of
work, who owns what, and what "done" means for each block. It is deliberately
short enough to keep open in a split pane.

The order is the one agreed: **schema → wiring map → real-time → everything
dynamic → (stretch) evidence and voice**. Nothing later in the list starts
until the block before it demos end-to-end.

Reference docs, read in this order:

| | Read when |
|---|---|
| [`BACKEND.md`](BACKEND.md) | before touching `backend/` — tables, endpoints, run commands |
| [`FRONTEND-WIRING.md`](FRONTEND-WIRING.md) | before touching `app/src` — every button and graph, what it reads, what it writes |
| [`EVIDENCE.md`](EVIDENCE.md) | only in Block 5 — RAG and voice, designed but deferred |
| [`PRACTICES.md`](PRACTICES.md) | before your first commit — what a reviewer will reject |

---

## Fixed points

These do not move during the ten hours:

1. **`engine/domain/schema.py` is the contract.** The database mirrors it
   column-for-column. The API speaks it. The client's `Assessment` type in
   `app/src/data/assessment.ts` is its output shape. Nobody adds a field the
   engine does not produce.
2. **`tools/make_fixture.py::build()` is the assess use-case.** The backend
   lifts it, it does not rewrite it. `POST /assess` must return byte-identical
   JSON to what `make_fixture.py` writes today for the same facility. That is
   the acceptance test for Block 1 and it is automated.
3. **One process, one SQLite file, one uvicorn worker.** The SSE broadcaster
   lives in-process. `--workers 1` is not a limitation for a demo, it is the
   design.
4. **The demo survives a dead backend.** `VITE_OFFLINE=1` boots the client
   from `assessment.json` exactly as it runs today. Nothing in Blocks 1–4 may
   break that path.
5. **No number on screen originates in the UI, the LLM, or a seed file that
   is not engine input.** Same rule as always, now with a network in the way.

---

## Owners

| | Owns in this plan | Because |
|---|---|---|
| **Krushna** | `backend/` core: tables, repository, assess use-case, SSE, seed | owns the engine and the contract |
| **Viraj** | `app/src/api/`, the `figures` migration, wiring every screen | owns the dashboard IA and wrote the backend docs |
| **Neel** | UI-state endpoints (layout, pipes, plan, workspace), then intake | owns the screens that write that state; owns intake/evidence per `ARCHITECTURE.md` |

One owner per file per block. If you need a change in someone else's file,
message them; do not edit it.

**Integrate every two hours.** Ten hours is five integration points. A branch
that is not merged at the checkpoint is behind, not "nearly done".

---

## Block 0 — setup · 0:00–0:30 · everyone

- [x] `main` builds (`tsc -b` clean, `pytest` 202 green) — done before this plan
- [ ] Krushna: `backend/` skeleton per `BACKEND.md` § Layout; `pip install`
      pinned deps into the existing `.venv`; `GET /health` returns `{"ok": true}`
- [ ] Viraj: `app/vite.config.ts` proxy `/api → http://127.0.0.1:8000`;
      `src/api/client.ts` and `src/api/store.ts` per `FRONTEND-WIRING.md`
- [ ] Neel: read `FRONTEND-WIRING.md` § UI state; confirm the four UI-state
      shapes (layout, pipes, plan, workspace) against the components he wrote
- [ ] Everyone: branch from `main` — `krushna/backend`, `viraj/wiring`, `neel/state`

**Done when** all three can `curl localhost:8000/health` and `npm run dev`
still shows the dashboard unchanged.

---

## Block 1 — schema and the first live number · 0:30–2:30

### Krushna
- [ ] `backend/schema.sql` — every table in `BACKEND.md` § Tables, verbatim
- [ ] `backend/db.py` — connection with WAL + `busy_timeout`, `schema.sql`
      applied on start if the file is new
- [ ] `backend/repo.py` — `load_facility(id) -> Facility` and
      `save_facility(Facility)`; round-trip test against `tests.fixtures.casting_unit()`
- [ ] `backend/usecases/assess.py` — `build(facility, tariff, melted_t) -> dict`,
      lifted from `tools/make_fixture.py` unchanged; `make_fixture.py` now
      imports it (one implementation, two callers)
- [ ] `backend/seed.py` — writes the fixture facility to the DB and runs one
      assessment; idempotent
- [ ] `POST /facilities/{id}/assess`, `GET /facilities/{id}/assessment`
- [ ] **Test:** `assess` output == `make_fixture.py` output, key for key

### Viraj
- [ ] `src/api/assessment.ts` — store + `useAssessment()` + `fetchAssessment()`
- [ ] `src/data/assessment.ts` keeps the JSON import behind `VITE_OFFLINE`;
      `figures.ts` becomes `figuresFor(a)` + `useFigures()` (recipe in
      `FRONTEND-WIRING.md` § The swap)
- [ ] Migrate the four KPI tiles only. Nothing else yet.

### Neel
- [ ] Tables `layout`, `pipe`, `plan_task`, `employee`, `profile`, `notify_prefs`
      per `BACKEND.md`; `GET`/`PUT` for each; no engine involvement
- [ ] `PlantFlow` pipes state persisted (today `useState(INIT_PIPES)` is lost
      on reload)

**Done when** the KPI row on `/dashboard` renders from `GET …/assessment` with
the backend up, and from `assessment.json` with `VITE_OFFLINE=1`. Both show
7,894 · 28.7% · ₹24.35 L · 17.6%.

**Checkpoint 1 — 2:30.** Merge all three. Tag `v0.1-live-kpi`.

---

## Block 2 — the wiring map · 2:30–5:00

Work through `FRONTEND-WIRING.md` § Screen map top to bottom. Each row names
the element, what it reads, what it writes, and the endpoint. The table is the
work list; tick rows in the doc as they land.

### Krushna
- [ ] Node CRUD: `POST/PUT/DELETE /facilities/{id}/nodes[/{node_id}]` —
      body validated by `schema.Node`, recompute on every write, SSE publish
- [ ] Billing: `POST/PUT /facilities/{id}/billing[/{label}]`, same recompute
- [ ] `GET /facilities/{id}/events` — SSE per `BACKEND.md` § Events
- [ ] `GET /facilities/{id}/assessments` — snapshot history, summary columns only

### Viraj
- [ ] Finish the `figures` migration: every component in the list in
      `FRONTEND-WIRING.md` § Files to touch, mechanically
- [ ] `connectEvents()` — one `EventSource` per tab, refetch on
      `assessment.updated`
- [ ] Plant Flow device form gains the three rating fields
      (`rated_kw`, `hours_per_year`, `load_factor`) — the form submits a real
      `Node`, not a sprite

### Neel
- [ ] Action Plan reads/writes `…/plan`; server seeds from the latest
      assessment when the table is empty (same seed logic as `plan.ts::seed`)
- [ ] Settings profile / employees / notify read/write `/workspace/*`
- [ ] Layout drag on the canvas → debounced `PUT …/layout`

**Done when** this sequence works in two browser tabs side by side: open
`/plant-flow` in both → edit `HOLD-01` load factor 0.30 → 0.45 in one →
within a second the other tab's closure gap, KPI tiles and Loss Profile have
moved, with no reload.

That is the demo moment. Rehearse it now, not at 9:30.

**Checkpoint 2 — 5:00.** Merge. Tag `v0.2-reactive`.

---

## Block 3 — real-time, honestly · 5:00–7:00

"Real-time" here means three things, all of them real. See
`FRONTEND-WIRING.md` § What real-time means for the reasoning.

### Krushna
- [ ] Every assessment is a snapshot row; `GET …/assessments` returns
      `[{id, createdAt, trigger, rho, gapKwh, secValue, baselineT, annualSaving}]`
- [ ] `backend/replay.py` — appends the twelve illustrative monthly billing
      periods one every N seconds, each triggering a recompute; labelled as a
      **replay** in the response (`trigger: "replay"`), never as telemetry

### Viraj
- [ ] Trend and Reports series read snapshot history instead of holding one
      figure flat (`period.ts::seriesFor` → `historySeries`)
- [ ] **Gap History** heatmap: today the cells are constants. Wire to the
      history (ρ per snapshot, bucketed by day/week) or, if fewer than two
      snapshots exist, render the empty state with "No history yet — first
      assessment 12 Sep". Never leave the constants.
- [ ] **Energy Consumption** bars: today constants. Wire to
      `closure.perAsset` + residual — this data is real and already there.

### Neel
- [ ] Asset Register → Events tab reads snapshot history as the event log
      (each recompute is an event with its trigger and delta)
- [ ] Topbar notification panel: toast on `assessment.updated` with the
      delta in ρ

**Done when** running `replay.py` makes the Trend line move across twelve
points while the dashboard is open, and the subtitle on Trend no longer says
"held across the window".

**Checkpoint 3 — 7:00.** Merge. Tag `v0.3-history`.

---

## Block 4 — everything dynamic · 7:00–8:30 · everyone

A sweep, not a build. The question for every screen: *is there a number,
label, or status on this screen that would not change if the engine's output
changed?* If yes, it is stale by construction.

- [ ] `grep -rn "const [A-Z_]* = \[" app/src/components app/src/routes` —
      every constant array of numbers is either wired or deleted
- [ ] `grep -rn "held\|illustrative\|synthes" app/src` — every note that
      described a workaround is removed with the workaround
- [ ] Every tier badge reads the tier from the data it sits beside
- [ ] Topbar subtitle reads the *latest* billed kWh, not the fixture's
- [ ] `resetLayout`, `Clear pipes`, `Reset` go through the API
- [ ] Sign-in `Employee` list comes from `/workspace/employees`
- [ ] Delete `app/src/new/**` and `Shell.tsx` — dead since `3331bfa`, kept
      compiling for no reason. (Needs Krushna's yes; they are his.)

**Done when** `VITE_OFFLINE=1` and the live backend render the same screens
with the same numbers, and a second `seed.py --reset` followed by one node
edit changes every screen that should change.

**Checkpoint 4 — 8:30.** Merge. Tag `v0.4-dynamic`.

---

## Block 5 — demo hardening · 8:30–10:00 · everyone

From the demo checklist in `PRACTICES.md` § Demo day:

- [ ] `make demo` (or `./demo.sh`): seeds, starts backend, starts client,
      opens the browser — one command from a cold laptop
- [ ] Hotspot tested; nothing on the assess path touches the network
- [ ] Two rehearsed paths: (a) the load-factor edit; (b) the replay
- [ ] One judge-driven input: "add a device" — the form is the thing they
      touch
- [ ] 60-second screen recording of path (a), filed at `docs/media/demo.mp4`
- [ ] README § Run it locally updated to the one command

**Stretch, in this order, only if Checkpoint 4 landed on time:**

1. **Bill PDF intake** (Neel) — `POST /intake/bill` per `BACKEND.md` §
   Intake. Returns a *draft* `BillingPeriod` with `extraction_confidence`;
   the operator confirms before it is saved. Never auto-writes.
2. **Evidence binding** (Neel) — the three-branch verifier in `EVIDENCE.md`.
   Ships only with the "unreferenced" branch working; a top-3-cosine that
   always finds something is worse than nothing.
3. **Voice intake** — `EVIDENCE.md` § Voice. Same rule: transcript → draft
   `Facility` diff → operator confirms.

Voice is last because it is the most impressive and the least load-bearing.
A judge who asks "so where did this number come from?" is answered by Blocks
1–4, not by Block 5.

---

## If you are behind

Cut in this order, from the bottom: voice → evidence → bill intake → replay
script → Gap History wiring (render the empty state) → Events tab. Never cut
the offline flag, the assess-equals-fixture test, or the two-tab demo.

## Definition of done for the whole thing

A judge on their own laptop, with the repo cloned and one command run, can:
add a device with a nameplate, watch the closure gap move, open the trend and
see the history of what they just did, export the report, and be told the
provenance tier of every number they looked at. Nothing they saw was typed
into a component.
