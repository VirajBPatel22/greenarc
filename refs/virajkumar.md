# Virajkumar Patel — working notes

**Current focus:** Dashboard — full information architecture mapped, building React components
**Features owned:** F2 process graph editor · F8 abatement visualisation · Dashboard (M5)

Append new entries at the top with a date. Do not rewrite history — if you
changed your mind, say so in a new entry and explain why.

---

## Open questions

*(things you need from the other two, or from the brief)*

- Need `POST /assess` endpoint from FastAPI layer before any tile can use live data
- Confirm: does `leaks.py` expose a single composite 0–100 score for the Leak Score donut?

## Decisions

- **Every metric on the dashboard must be tCO₂e, ₹, or % vs benchmark.** No temperature, pressure, bar, m³/h — those are the drift trap (predictive maintenance mis-categorisation risk).
- **"Updated from your July bill"** everywhere — never "live", "real-time", or "12s ago".
- Status pills renamed: Running/Warning/Offline → **OK / Leaking / Unmeasured**.
- Sidebar is a 1:1 relabel of the kit — no restructure needed.
- `app/src/components/ui/` already has `button.tsx`, `card.tsx`, `pill.tsx` — use these, do not rewrite.
- All 4 KPI tiles use real engine data once `POST /assess` is up. Nothing hardcoded for demo.

## Tried and rejected

- ~~Data Confidence % as Tile 4~~ — not impactful enough as a top-line KPI.
- ~~Leak Score as Tile 4~~ — better as the donut visual (3 rings give context a bare number can't). As a tile "42" raises "what is 42?" without answer.
- ~~Benchmark Gap as Tile 4~~ — already visible on the SEC Gauge directly below; redundant.
- **Tile 4 = Closure Gap (17.6%)** ✅ — closes the story: "you couldn't even see this energy until now." The judge asks "what is 17.6%?" and the answer is the whole product pitch.

## Links

- Kit screens: `design/screens/dashboard*.png` — open these before touching any component
- Figma specs extracted: `app/src/design/specs.json` — 1437 lines, all component measurements
- Design tokens: `app/src/tokens.css` and `tailwind.config.js` — already wired
- Engine: `engine/domain/` — all files done as of 2026-09-12

---

## 2026-09-12 — full dashboard IA mapped

Full kit → GreenArc remap decided. See below.

### Engine status (checked against git log)

All domain files are done and tested. 83+ tests passing.

| File | Features | Status |
|---|---|---|
| `balance.py` | F3 closure detection | ✅ |
| `factors.py` | F4 emission factors | ✅ |
| `sec.py` | F4 SEC vs benchmark | ✅ |
| `leaks.py` | F5 four-class loss + Leak Score | ✅ |
| `interventions.py` | F6 F7 catalogue + physics + ceilings | ✅ |
| `macc.py` | F8 F9 MACC + ≥10% bundler | ✅ |

App scaffold also done (Phase 0 + 1): `app/` has Vite + React + Tailwind + shadcn tokens + button/card/pill primitives + Figma spec extraction.

### Dashboard — complete kit → GreenArc remap

#### Top bar
| Kit | GreenArc |
|---|---|
| SmartyAir logo | GreenArc logo (`design/brand/greenarc-mark.svg`) |
| `COMP-01` dropdown | Facility name dropdown |
| `Updated: 12s ago` | **"Updated from your July bill"** |

#### 4 KPI tiles (top row)
| # | Kit | GreenArc | Value (worked example) | Engine source |
|---|---|---|---|---|
| 1 | Temperature · 43°C | **Total Emissions** | **7,894 tCO₂e/yr** | `factors.py` |
| 2 | Runtime · 12,000 hrs | **Revenue at Risk** | **₹2.4 Cr** | `macc.py` + CBAM rate |
| 3 | Output · 11.2M m³ | **Free Abatement** | **₹18.4L/yr** | `macc.py` bundle |
| 4 | Status · ON | **Closure Gap** | **17.6%** · 156,192 kWh · Jul bill | `balance.py` |

Each tile: icon · title · subtitle · value · provenance badge (🟢🟡🟠).

#### Left column
| Kit element | GreenArc element | Engine source |
|---|---|---|
| **Pressure Gauge** · 6.2 bar · "Normal" | **SEC Gauge** · needle at 1,480 kWh/t · benchmark line 1,150 · "28.7% above good practice" RED | `sec.py` → `SecResult.gamma_pct` |
| **Alert Information** · High Pressure / Pressure Fluctuation | **Top Leaks list** · ranked rows: node · L1/L2/L3/L4 · tCO₂e/yr · ₹/yr · tier badge | `leaks.py` |

Top Leaks rows (worked example):
```
🔴 Compressed Air    L2 Efficiency   31% above benchmark   ₹4.2L/yr  🟠
🔴 Holding Furnace   L1 Direct       642 tCO₂e/yr          ₹3.1L/yr  🟡
🟠 Melting Furnace   L4 Closure      156,192 kWh gap        ₹8.5L/yr  🟡
```

#### Centre column
| Kit element | GreenArc element | Engine source |
|---|---|---|
| **Cycle Count heatmap** · hour × day | **Carbon Intensity by Shift** · same grid · colour = tCO₂e/hr | COULD — Electricity Maps API |
| **Energy Consumption bar** · 188/300 kWh | **Closure Gap bar** · Attributable 731,808 kWh · Billed 888,000 kWh · Gap 156,192 kWh (17.6%) RED | `balance.py` |
| **Energy Consumption Log Table** | **Emission Log Table** · Bill period · Attributable kWh · Billed kWh · Gap · Tier badge | `balance.py` |

#### Right column
| Kit element | GreenArc element | Engine source |
|---|---|---|
| **Compressor Health donut · 73%** · 3 rings (Pressure/Temperature/Vibration) | **Leak Score donut** · score e.g. 42 · "Leaking" RED · 3 rings: Energy leak / Material leak / Closure gap | `leaks.py` |
| **AI Suggestion** text + button | **Top Circular Fix** · title · −tCO₂e/yr · ₹ saved · payback · citation chip · "Fix this →" | `interventions.py` + `macc.py` |

#### Modals
**Intervention card** (opens from "Fix this →"):
- Kit: Optimize Result · 73%→81% · 3 bullets · Expected Impact tiles
- GreenArc: Leak Score 42→78 · 3 circular actions with physics numbers · −tCO₂e/yr · ₹/yr · payback · citation chip per action · "≥10% bundle → ADEETIE + Gujarat subsidy unlocked" badge
- Engine: `interventions.py` + `macc.py`

**Leak Breakdown modal** (opens from Leak Score donut):
- Kit: Performance Analyze · 3 tabs: Cycle Count / Runtime Hours / Performance
- GreenArc: 3 tabs: Energy Leaks (L1+L2) · Material Leaks (L3) · Closure (L4)
- Engine: `leaks.py`

#### Sidebar relabel (1:1, no restructure)
```
Dashboard          → Facility Overview      ← you are here
Real Time Data     → Asset Register
Historical Data    → Trend & Benchmark
Compressor         → Plant Flow
AI Recommendations → Circular Advisor
Maintenance Sched  → Action Plan
Generate Report    → Compliance & Report
Setting            → Settings
```

### Build order for dashboard components

1. `KpiTile` — reusable, takes `{label, value, unit, badge, icon}`
2. `SecGauge` — dial component wired to `SecResult.gamma_pct`
3. `ClosureGapBar` — two-bar component wired to `Closure`
4. `LeakScoreDonut` — 3-ring donut wired to `Leaks`
5. `TopLeaksList` — ranked rows wired to `LeakResult[]`
6. `TopCircularFix` — single card wired to top `Opportunity`
7. `EmissionLogTable` — table wired to `BillingPeriod[]`
8. `InterventionModal` — modal wired to `Bundle`
9. `LeakBreakdownModal` — 3-tab modal wired to `LeakResult`

### Non-negotiables (from MASTER-CONTEXT)
- No metric on this page in bar, °C, m³/h, or any unit other than tCO₂e / ₹ / % vs benchmark
- Provenance badge 🟢🟡🟠⚪ on every number — badge sits on the number, never in a footnote
- Assumption panel: judge can change any load factor and every downstream number updates live

---

## Dashboard components — full plan

> **Do not build yet.** This section is the plan. Build only after team sync.
> All components live in `app/src/components/dashboard/`.
> Primitives (`button`, `card`, `pill`) already exist in `app/src/components/ui/` — use them, do not rewrite.

### Component 1 — `KpiTile`
**Replaces:** Temperature / Runtime / Output / Status tiles (top row)
**Props:** `label` · `sublabel` · `value` · `unit` · `badge` (T1/T2/T3) · `icon` · `detail` (small text below value)
**Engine source:** varies per tile (see table above)

| Instance | label | value | unit | detail |
|---|---|---|---|---|
| Tile 1 | Total Emissions | 7,894 | tCO₂e/yr | 8% electricity · 92% material |
| Tile 2 | Revenue at Risk | 2.4 | ₹ Cr | Rajkot castings · CBAM live |
| Tile 3 | Free Abatement | 18.4 | ₹L/yr | 3 fixes below MACC zero |
| Tile 4 | Closure Gap | 17.6 | % | 156,192 kWh · Jul bill |

---

### Component 2 — `SecGauge`
**Replaces:** Pressure Gauge (left panel)
**What it shows:** dial/arc needle at actual SEC · fixed benchmark line · % above label
**Props:** `actual` (kWh/t) · `benchmark` (kWh/t) · `sector` · `badge`
**Engine source:** `sec.py` → `SecResult` → `sec`, `benchmark.good_practice`, `gamma_pct`
**Example:** needle at 1,480 · benchmark line at 1,150 · label "28.7% above good practice" RED

---

### Component 3 — `TopLeaksList`
**Replaces:** Alert Information (left panel, below SEC Gauge)
**What it shows:** ranked list of worst nodes, max 4 rows
**Props:** `leaks: LeakRow[]` where each row has `node` · `class` (L1–L4) · `tco2` · `rupees` · `badge`
**Engine source:** `leaks.py` → ranked `LeakResult[]`
**Example rows:**
```
🔴 Compressed Air    L2 Efficiency   31% above benchmark   ₹4.2L/yr  🟠
🔴 Holding Furnace   L1 Direct       642 tCO₂e/yr          ₹3.1L/yr  🟡
🟠 Melting Furnace   L4 Closure      156,192 kWh gap        ₹8.5L/yr  🟡
```

---

### Component 4 — `ClosureGapBar`
**Replaces:** Energy Consumption bar (centre panel)
**What it shows:** two horizontal bars — attributable demand vs billed — gap highlighted red
**Props:** `attributable_kwh` · `billed_kwh` · `period_label`
**Engine source:** `balance.py` → `Closure` → `attributable`, `billed`, `gap`, `gap_fraction`
**Example:** 731,808 kWh ████░ vs 888,000 kWh ████▓ · "156,192 kWh unaccounted (17.6%)" RED

---

### Component 5 — `LeakScoreDonut`
**Replaces:** Compressor Health donut (right panel)
**What it shows:** 3-ring donut · composite score · "Leaking" label
**Props:** `score` (0–100) · `rings: {energy, material, closure}` (0–1 each) · `badge`
**Engine source:** `leaks.py` → composite `LeakScore`
**Rings:**
- Ring 1 (outer): Energy leak (L1 + L2) — efficiency gap
- Ring 2 (middle): Material leak (L3) — circularity gap
- Ring 3 (inner): Closure gap (L4) — unaccounted energy
**Clicking opens:** `LeakBreakdownModal`

---

### Component 6 — `TopCircularFixCard`
**Replaces:** AI Suggestion card (right panel, below donut)
**What it shows:** single best intervention with citation chip and CTA button
**Props:** `title` · `tco2_saved` · `rupees_saved` · `payback_months` · `citation` · `onFix()`
**Engine source:** `interventions.py` + `macc.py` → top `Opportunity` from bundle
**Example:** "Switch to 60% recycled Al · −62 tCO₂e/yr · ₹4.2L saved · 14-mo payback · 📎 IAI 2022"
**Button:** "Fix this →" opens `InterventionModal`

---

### Component 7 — `EmissionLogTable`
**Replaces:** Energy Consumption Log Table (bottom centre)
**What it shows:** bill period history table
**Props:** `rows: LogRow[]` where each has `period` · `attributable_kwh` · `billed_kwh` · `gap_kwh` · `gap_pct` · `badge`
**Engine source:** `balance.py` per `BillingPeriod`

---

### Component 8 — `InterventionModal` (modal)
**Replaces:** Optimize Result modal
**What it shows:** Leak Score before→after · 3 circular actions · Expected Impact · subsidy badge
**Props:** `before_score` · `after_score` · `actions: Action[]` · `bundle: Bundle`
**Engine source:** `interventions.py` + `macc.py` → `Bundle`
**Key elements:**
- Score ring 42 → 78 (two donuts with arrow)
- 3 action rows: title · tCO₂e · ₹/yr · citation chip
- Impact tiles: −tCO₂e/yr · ₹/yr · capex · payback
- Badge: "≥10% bundle → ADEETIE + Gujarat subsidy unlocked 🏆"

---

### Component 9 — `LeakBreakdownModal` (modal)
**Replaces:** Performance Analyze modal
**What it shows:** 3-tab breakdown of all leaks by class
**Props:** `leaks: LeakResult[]`
**Engine source:** `leaks.py`
**Tabs:**
- **Energy Leaks** — L1 Direct + L2 Efficiency, node by node
- **Material Leaks** — L3 Circularity, waste streams + routes
- **Closure Gap** — L4, unaccounted energy per billing period

---

### Engine file → dashboard component map (summary)

| Engine file | What it computes | Dashboard components that use it |
|---|---|---|
| `balance.py` | Closure, attributable vs billed | Tile 4 · ClosureGapBar · EmissionLogTable |
| `factors.py` | tCO₂e per source | Tile 1 · EmissionLogTable |
| `sec.py` | SEC vs benchmark, gamma | Tile 1 (detail) · SecGauge |
| `leaks.py` | 4-class loss + Leak Score | TopLeaksList · LeakScoreDonut · LeakBreakdownModal |
| `interventions.py` | Intervention catalogue + physics | TopCircularFixCard · InterventionModal |
| `macc.py` | MACC + bundle + schemes | Tile 2 · Tile 3 · InterventionModal |
| `schema.py` | Tier / provenance | Badge on every component |

---

## 2026-09-12 — assignment

Dashboard — information architecture and restructuring, then building out the Figma screens

---

## 2026-09-12 — start

Repository set up. Contract frozen at `engine/domain/schema.py`.
Read `refs/MASTER-CONTEXT.md` before starting.
