# GreenArc — frontend wiring

Every screen, every button, every graph: what it reads today, what it will
read, and what it writes. This is the work list for Blocks 1–4 of
[`PLAN.md`](PLAN.md). Tick a row when it lands.

Read [`BACKEND.md`](BACKEND.md) § 5 for the endpoints named here and
[`DESIGN-SYSTEM.md`](DESIGN-SYSTEM.md) § 6 for the rules that still apply —
three headline units, tier badge on every number, never say "live" unless it
is.

---

## 1. Where the client stands

There is exactly one place the client gets a number:

```
app/src/data/assessment.json   ←  tools/make_fixture.py (engine output, static)
        │
        ▼
app/src/data/assessment.ts     export const assessment = raw  ·  fmtInr fmtT fmtInt fmtPct
        │
        ├── figures.ts    kpi · secFigures · balance · lossProfile · scheme · topMeasure · explainedShare
        ├── plant.ts      unitsFromAssessment() · INIT_PIPES · KIND_LIBRARY
        ├── roster.ts     liveUnits() = units + localStorage overlay (positions, extras)
        ├── period.ts     seriesFor() — holds the annual figure flat across a window
        ├── plan.ts       seed() from losses + macc → localStorage
        ├── register.ts   registerEvents() — derived from losses/macc/unmeasured
        └── advisor.ts    replyToPrompt() — scripted from the assessment
```

Every one of those modules reads `assessment` **at module load**, as a
constant. That is the one structural fact this document exists to change:
a constant cannot update. After the swap, `assessment` is a **store**, the
modules are **functions of an assessment**, and components read it through
**one hook**.

Four things live in `localStorage` today and move to the server so two tabs
(and two laptops) agree: roster overlay (`greenarc.roster`), action plan
(`greenarc.action-plan`), workspace profile/employees/notify, and the session.
The session stays local — see `BACKEND.md` § 3, *No user/session tables*.

---

## 2. The swap

### 2.1 Files to add

```
app/src/api/
├── client.ts        api<T>(path, init?) — fetch wrapper, base URL, JSON, error → Error(detail)
├── store.ts         createStore<T>(initial) — get / set / subscribe, for useSyncExternalStore
├── assessment.ts    assessmentStore · useAssessment() · refreshAssessment(fid) · connectEvents(fid)
├── history.ts       historyStore · useHistory() · refreshHistory(fid)
├── layout.ts        layoutStore · pipesStore · useLayout() · usePipes() · putLayout · putPipes
├── plan.ts          planStore · usePlan() · putPlan
└── workspace.ts     profile · employees · notify — same shape
```

`store.ts` is twenty lines and there is no reason to add a state library for
one facility and seven resources:

```ts
export function createStore<T>(initial: T) {
  let state = initial;
  const subs = new Set<() => void>();
  return {
    get: () => state,
    set(next: T) { state = next; subs.forEach((fn) => fn()); },
    subscribe(fn: () => void) { subs.add(fn); return () => { subs.delete(fn); }; },
  };
}
```

`useSyncExternalStore(store.subscribe, store.get)` is the React-sanctioned way
to read it — it exists precisely so an external store cannot tear during a
concurrent render, and it is what Zustand and Redux use underneath.
`store.get` must return the **same reference** until `set` is called; never
build a new object inside `get`.

`assessment.ts`:

```ts
import { useSyncExternalStore } from "react";
import raw from "@/data/assessment.json";
import type { Assessment } from "@/data/assessment";
import { api, API_BASE } from "./client";
import { createStore } from "./store";

export type Source = "booting" | "live" | "offline";

export const assessmentStore = createStore<Assessment>(raw as unknown as Assessment);
export const sourceStore = createStore<Source>(import.meta.env.VITE_OFFLINE ? "offline" : "booting");

export const useAssessment = () => useSyncExternalStore(assessmentStore.subscribe, assessmentStore.get);
export const useSource = () => useSyncExternalStore(sourceStore.subscribe, sourceStore.get);

export async function refreshAssessment(fid: string) {
  assessmentStore.set(await api<Assessment>(`/facilities/${fid}/assessment`));
  sourceStore.set("live");
}

/** One EventSource per tab. Every event means "refetch"; events never carry documents. */
export function connectEvents(fid: string) {
  const es = new EventSource(`${API_BASE}/facilities/${fid}/events`);
  es.addEventListener("assessment.updated", () => { void refreshAssessment(fid); void refreshHistory(fid); });
  es.addEventListener("layout.updated", () => void refreshLayout(fid));
  es.addEventListener("pipes.updated", () => void refreshPipes(fid));
  es.addEventListener("plan.updated", () => void refreshPlan(fid));
  es.onerror = () => sourceStore.set("offline");   // EventSource reconnects on its own
  return () => es.close();
}
```

The store's **initial value is the fixture JSON**. So the first paint is
never empty, `VITE_OFFLINE=1` is just "never fetch", and a backend that dies
mid-demo leaves the last good state on screen with the source pill reading
*offline*. Boot sequence, in `main.tsx`:

```ts
if (!import.meta.env.VITE_OFFLINE) {
  refreshAssessment(FACILITY_ID).catch(() => sourceStore.set("offline"));
  connectEvents(FACILITY_ID);
}
```

The topbar shows the source: nothing when `live`; a grey *offline snapshot*
pill otherwise. This is the only place the word "live" may appear, and only
because it is true.

### 2.2 Files to change — the mechanical recipe

Apply the same three edits everywhere. Do not improve anything else while
you are in the file; that is a separate commit.

1. **Data modules take the assessment as a parameter.**
   `export const kpi = {...}` → `export function figuresFor(a: Assessment) { return { kpi: {...}, secFigures: {...}, ... }; }`
   Every internal read of `assessment.x` becomes `a.x`. Add
   `export const useFigures = () => { const a = useAssessment(); return useMemo(() => figuresFor(a), [a]); }`.
2. **Components read through the hook.**
   `import { assessment } from "@/data/assessment"` at the top of a component
   → `const a = useAssessment()` inside it, passed to whatever helper needs it.
   `import { kpi } from "@/data/figures"` → `const { kpi } = useFigures()`.
3. **`fmt*` helpers stay where they are.** They are pure; import them as before.

When done, this must print nothing:

```bash
grep -rn 'import { assessment' app/src/components app/src/routes
grep -rn '^const .* = assessment\.' app/src/data
```

Files, by owner. Viraj takes the data modules and dashboard; Neel the screens
he wrote; the split is by who knows the file.

| File | Edit | Owner |
|---|---|---|
| `data/figures.ts` | → `figuresFor(a)` + `useFigures()` | Viraj |
| `data/plant.ts` | `unitsFromAssessment(a)`; `INIT_PIPES`, `KIND_LIBRARY`, `MAP_BOX` unchanged | Viraj |
| `data/roster.ts` | `liveUnits(a, layout)`; `useRoster()` reads `useAssessment()` + `useLayout()`; `patchUnit/addUnit/removeUnit/resetLayout` → `api/layout.ts` + node endpoints | Viraj |
| `data/period.ts` | every `metricValue/benchmarkValue/provenanceBand/unitRow` takes `a`; `seriesFor` → `historySeries(history, metric, unitId)`; delete `ASSESSMENT_NOTE` | Neel |
| `data/plan.ts` | `seed()` moves to the server; keep `PlanTask`, `fmtDue`, `today` | Neel |
| `data/register.ts` | `registerEvents(a, history)` | Neel |
| `data/advisor.ts` | `replyToPrompt(prompt, units, a)`; `graphicFor(unit, a)` | Viraj |
| `data/workspace.ts` | `load*/save*` → `api/workspace.ts`; keep the types and `DEFAULT_*` for offline | Neel |
| `data/session.ts` | reads employees from `api/workspace.ts` (falls back to `DEFAULT_EMPLOYEES` offline); password map stays local | Neel |
| `components/dashboard/KPIGrid.tsx` `SECGauge.tsx` `Charts.tsx` `LeakScore.tsx` `LeaksTable.tsx` `ClosureCard.tsx` `EmissionSplit.tsx` `TopLosses.tsx` `BenchmarkGauge.tsx` `AnalysisModal.tsx` `OptimizeModal.tsx` `CompareModal.tsx` | recipe step 2 | Viraj |
| `components/layout/Topbar.tsx` | subtitle from `useAssessment()`; source pill | Viraj |
| `components/plant/PlantCanvas.tsx` `UnitDetail.tsx` `DocumentsPane.tsx` `DeviceFormModal.tsx` | recipe step 2; form gains rating fields (§3.3) | Viraj |
| `components/assets/UnitCard.tsx` `UnitDetail.tsx` `EventsPane.tsx` | recipe step 2 | Neel |
| `routes/PlantFlow.tsx` `Advisor.tsx` `Help.tsx` `Dashboard.tsx` | recipe step 2 | Viraj |
| `routes/AssetRegister.tsx` `Trend.tsx` `Reports.tsx` `ActionPlan.tsx` `Settings.tsx` | recipe step 2; stores from `api/*` | Neel |
| `routes/auth/*` | employees via `api/workspace.ts` | Neel |
| `routes/Overview.tsx`, `src/new/**`, `components/layout/Shell.tsx` | **delete** — not routed, dead since `3331bfa` | Krushna's yes |

### 2.3 Config

`app/vite.config.ts`:

```ts
server: { proxy: { "/api": { target: "http://127.0.0.1:8000", changeOrigin: true } } },
```

`app/.env.example`:

```
VITE_API_URL=/api/v1        # default; absolute URL when the backend is deployed elsewhere
VITE_OFFLINE=               # set to 1 to boot from assessment.json and never fetch
```

`client.ts` reads `import.meta.env.VITE_API_URL ?? "/api/v1"` and exports it
as `API_BASE`. Nothing else reads `import.meta.env`.

---

## 3. Screen map

Legend — **Today:** where the value comes from now. **Reads:** after the
swap. **Writes:** the endpoint a user action hits. Block numbers are from
`PLAN.md`. Rows with no *Writes* are read-only and land with the swap.

### 3.1 Facility Overview — `/dashboard`

| Element | Today | Reads | Writes | Block |
|---|---|---|---|---|
| Four KPI tiles (`KPIGrid`) | `figures.kpi` constant | `useFigures().kpi` | — | 1 |
| Tile click → Analysis modal tab | client state | same | — | — |
| SEC gauge + **Compare** (`SECGauge`, `CompareModal`) | `figures.secFigures`, `balance` | `useFigures()` | — | 1 |
| **Gap History** heatmap, Weekly/Monthly (`Charts`) | **constants** `WEEKLY`/`MONTHLY` — Figma-shaped, not data | `useHistory()` → ρ per snapshot bucketed by day/week; empty state below 2 snapshots | — | 3 |
| **Energy Consumption** bars (`Charts`) | **constant** `BARS` | `closure.perAsset` kWh + residual — this is real and already in the document | — | 3 |
| Loss Profile rings + Circular Advisor slot (`LeakScore`) | `lossProfile`, `topMeasure` | `useFigures()` | — | 1 |
| → **View Detail** | navigate `/advisor` | same | — | — |
| Energy Consumption Log Table (`LeaksTable`) + Filter / expand | `assessment.losses` | `useAssessment().losses` | — | 1 |
| Analysis modal — Cycle / Runtime / Performance (`AnalysisModal`) | `assessment`, `explainedShare` | hook | — | 1 |
| → **Optimize** (`OptimizeModal`) | `explainedShare` | hook | — | 1 |
| Topbar subtitle "billed 8,88,000 kWh" | `assessment.closure.billedKwh` | hook — becomes the *latest* period sum | — | 1 |
| Topbar notifications panel | losses | losses + toast on `assessment.updated` with Δρ | — | 3 |
| Topbar facility select `FAC-001` | static | `GET /facilities` | — | 4 |
| Sidebar **Connect a meter** | no-op | stays no-op; copy says what a meter would do | — | stretch |

### 3.2 Plant Flow — `/plant-flow`

| Element | Today | Reads | Writes | Block |
|---|---|---|---|---|
| Canvas units, callouts (demand, share) | `useRoster()` = assessment + localStorage overlay | `useRoster()` = `useAssessment()` + `useLayout()` | — | 1 |
| **Move** mode — drag a unit | `patchUnit(id, {x, y})` → localStorage | — | `PUT …/layout` debounced 300 ms | 2 |
| **Draw pipes** mode, drawn pipes | `useState(INIT_PIPES)` — **lost on reload** | `usePipes()` | `PUT …/pipes` on pointer-up | 1 |
| **Clear pipes** | `setPipes([])` | — | `PUT …/pipes` `[]` | 1 |
| **Reset** (layout + pipes) | `resetLayout()` + `setPipes(INIT_PIPES)` | — | `PUT …/layout` defaults · `PUT …/pipes` `INIT_PIPES` | 2 |
| **Sort** (demand / label / …), grid / list view | client state | same | — | — |
| Device card → **View Detail** (`UnitDetail`) | assessment + macc + losses | hook | — | 1 |
| **Add Device** (`DeviceFormModal`) | `addUnit()` → an *extra* with `kwh 0`, `T4 Unmeasured` — it never reaches the engine | — | `POST …/nodes` with `role`, `node_class`, `rated_kw`, `hours_per_year`, `load_factor`, `tier` **+** `PUT …/layout` for x/y/sprite/label | 2 |
| **Edit device** (same form on an existing unit) | `patchUnit()` — nameplate fields only, figures frozen | — | `PUT …/nodes/{id}` for rating fields · `PUT …/layout` for presentation | 2 |
| Documents pane | derived from assessment | hook | — | 1 |
| `#unit-id` deep link from Advisor | client | same | — | — |

**The form is the demo.** Today it collects label, name, type, location,
sprite. It must also collect the three rating fields, because a node without
them is not in the energy balance and the closure gap will not move. The
engine's validator rejects a partial rating with a sentence; show that
sentence under the form, verbatim. That error message is a feature: it is the
product refusing to publish a number it cannot stand behind.

### 3.3 Asset Register — `/asset-register`

| Element | Today | Reads | Writes | Block |
|---|---|---|---|---|
| **Machines** tab — unit cards | `useRoster()` | hook | — | 1 |
| Status filter All / Running / Warning / Unmeasured | client | same | — | — |
| **Add** | `DeviceFormModal` → `addUnit()` | — | same as Plant Flow add | 2 |
| Card → detail (`assets/UnitDetail`) + **Export PDF** (html2canvas + jspdf) | assessment | hook; export unchanged — it prints what is on screen | — | 1 |
| **Events** tab (`EventsPane`) | `registerEvents()` derived from losses/macc/unmeasured | `registerEvents(a, history)` — each snapshot is an event with trigger and Δ | — | 3 |
| Search, kind filter | client | same | — | — |

### 3.4 Trend & Benchmark — `/trend`

| Element | Today | Reads | Writes | Block |
|---|---|---|---|---|
| Unit select, metric select | `trendUnits()`, `METRICS` | `trendUnits(a)` | — | 1 |
| Range 1W / 1M / 6M / 1Y | client | same — selects a window over history | — | — |
| Historical line, band whiskers | `seriesFor()` — **one figure held flat**, whiskers = tier band | `historySeries(history, metric, unit)` — one point per snapshot; whiskers still the tier band | — | 3 |
| Compare A vs B modal | `compareSeries()` | from history | — | 3 |
| Filter, layers | client | same | — | — |
| Performance table → **View** | `unitRow()` → `/reports?unit=` | `unitRow(a, u)` | — | 1 |
| Subtitle "held across the window" | `ASSESSMENT_NOTE` | **deleted** — say what the series is: "one point per assessment; replayed periods marked" | — | 3 |

### 3.5 Compliance Report — `/reports`

| Element | Today | Reads | Writes | Block |
|---|---|---|---|---|
| Unit select (`?unit=`), Daily / Weekly / Monthly, date window ◀ ▶ | client | same | — | — |
| Performance graphic + layer toggles | `seriesFor()` held flat | history | — | 3 |
| Chart filter, table filter | client | same | — | — |
| Performance table rows | `unitRow()` | `unitRow(a, u)` | — | 1 |
| **Export** CSV | client Blob from the same rows | unchanged — it exports what is on screen, which is now live | — | — |
| Drill-down row → `?unit=` | client | same | — | — |

### 3.6 Circular Advisor — `/advisor`

| Element | Today | Reads | Writes | Block |
|---|---|---|---|---|
| Topic cards → **Start** | `TOPICS`, `seed()` | `seed(topic, units, a)` | — | 1 |
| Send | `replyToPrompt()` — scripted, every figure copied from the assessment | same, with `a` | `POST /advisor/ask` **only in Block 5** with evidence bindings; until then it stays scripted and says so in the empty state | 5 |
| Pick a unit → machine graphic | `graphicFor(unit)` | `graphicFor(unit, a)` | — | 1 |
| Graphic → **View detail** / **Report** | navigate | same | — | — |
| **Share** | clipboard | same | — | — |
| **Attach Files** | shows the filename, does nothing | — | `POST /intake/bill` → draft → confirm → `POST …/billing` | 5 |

### 3.7 Action Plan — `/action-plan`

| Element | Today | Reads | Writes | Block |
|---|---|---|---|---|
| Board columns Critical / Overdue / In progress | `loadPlan()` — seeded from losses + macc, then localStorage | `usePlan()` — `GET …/plan` seeds server-side when empty | — | 2 |
| **Add task** modal, assignee select, due date | `savePlan()` | — | `PUT …/plan` | 2 |
| Task menu (move column / delete) | `setTasks` + `savePlan` | — | `PUT …/plan` | 2 |
| Column filter, month ◀ ▶, calendar pick | client | same | — | — |
| Assignee names | `loadEmployees()` | `useEmployees()` | — | 2 |

### 3.8 Settings — `/settings`

| Tab · element | Today | Reads | Writes | Block |
|---|---|---|---|---|
| Profile — fields, **Save**, photo Upload / Delete | `loadProfile/saveProfile` | `useProfile()` | `PUT /workspace/profile` (photo as data URL is fine) | 2 |
| Employees — list, filter, **Add**, edit, remove | `loadEmployees/saveEmployees` | `useEmployees()` | `PUT /workspace/employees` | 2 |
| Devices — list, **Add**, edit, remove | `useRoster`, `addUnit`, `patchUnit`, `removeUnit` (extras only) | hook | node + layout endpoints; `DELETE …/nodes/{id}` returns 409 if a stream references it — show the sentence | 2 |
| Alerts — toggles, schedule, **Save** | `loadNotify/saveNotify` | `useNotify()` | `PUT /workspace/notify` | 2 |

### 3.9 Auth — `/welcome` `/sign-in` `/sign-up` `/forgot` `/verify` `/success`

| Element | Today | After | Block |
|---|---|---|---|
| Account list, sign-in, OTP `143377`, password `foundry` | `session.ts` + `workspace.ts`, all local | employees from `/workspace/employees` (offline: `DEFAULT_EMPLOYEES`); password map and session stay in `localStorage` | 4 |
| Sign-up creates an employee | `saveEmployees()` | `PUT /workspace/employees` | 4 |

Real authentication is out of scope for the ten hours and the docs say so.
Do not add a `users` table "for later".

### 3.10 Help, Kit, Compare, check pages

`/help` reads `secFigures` → hook (Block 1). `/kit`, `/compare`,
`/check/*`, `/metrics` are developer pages; they keep reading whatever they
read. `routes/Overview.tsx` is not routed and is deleted in Block 4.

---

## 4. What real-time means here

The engine produces **one assessment per facility state**. It does not
produce telemetry, and no component may pretend it does — `DESIGN-SYSTEM.md`
§ 6 already forbids "live", "real-time" and "12s ago" for that reason. So
"make it real-time" resolves to three concrete, honest behaviours:

| Behaviour | Mechanism | What the judge sees |
|---|---|---|
| **Reactive recompute** | every write → engine → snapshot → SSE → refetch | edit a load factor, every open tab moves within a second |
| **History** | every snapshot is a row; Trend/Reports/Events read the rows | a line that shows what the operator did, when, and what it changed |
| **Replay** | `backend/replay.py` appends periods on a timer, each labelled `trigger: replay`, `tier: T3` | the trend fills in across twelve points while they watch — captioned as a replay |

What it does **not** mean: a ticking counter, a "last updated 3s ago" badge,
random jitter on a bar to make it look alive, or a fake meter. The one place
a metered value could legitimately appear — a T4 on a single node — is the
*Connect a meter* CTA, and until a meter exists that button explains what one
would do rather than simulating it.

The two constant-array charts on the dashboard (`Charts.tsx` `WEEKLY`,
`MONTHLY`, `BARS`) are the only places the current UI shows a number that is
not engine output. They were shaped to the Figma kit before there was data.
Block 3 replaces both; if history is too short for the heatmap, it renders
its empty state, not the constants.

---

## 5. Acceptance

Block 1 — with the backend up, `/dashboard` KPI row reads `7,894 · 28.7% ·
₹24.35 L · 17.6%` from `GET …/assessment`; with `VITE_OFFLINE=1`, the same
four numbers from the JSON, and the topbar shows *offline snapshot*.

Block 2 — two tabs on `/plant-flow`. In one, edit `HOLD-01` → load factor
`0.30` → `0.45` → Save. In the other, without reloading, within one second:
closure gap changes from 17.6%, the KPI tiles change, the Loss Profile
changes. `curl …/assessments` shows one more row with `trigger: node`,
`triggerRef: u-hold`.

Block 3 — run `replay.py`; the Trend line on `/trend` gains a point every
interval; the Gap History heatmap fills; the Events tab lists each replay
with its label. Nothing on any screen says "held".

Block 4 — the two greps in § 2.2 print nothing; `grep -rn "const [A-Z_]* = \["
app/src/components app/src/routes` finds only layout constants (no numbers
that render as data).

---

## Sources

- [react.dev — `useSyncExternalStore`](https://react.dev/reference/react/useSyncExternalStore) — subscribe/getSnapshot contract; snapshot must be referentially stable.
- [MDN — `EventSource`](https://developer.mozilla.org/en-US/docs/Web/API/EventSource) — auto-reconnect; the six-connections-per-origin limit on HTTP/1.1.
- [Vite — server.proxy](https://vite.dev/config/server-options#server-proxy) — the `/api` proxy config.
