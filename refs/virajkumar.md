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

*(a choice you made that someone else would otherwise have to rediscover)*

- **Every metric on the dashboard must be tCO₂e, ₹, or % vs benchmark.** No temperature, pressure, bar, m³/h.
- **"Updated from your July bill"** everywhere — never "live", "real-time", or "12s ago".
- Status pills renamed: Running/Warning/Offline → **OK / Leaking / Unmeasured**.
- Tile 4 = Closure Gap (17.6%) — closes the story for the judge.

## Tried and rejected

*(save the next person the dead end)*

- ~~Data Confidence % as Tile 4~~ — not impactful enough as a top-line KPI.
- ~~Leak Score as Tile 4~~ — better as the donut visual.
- ~~Benchmark Gap as Tile 4~~ — already visible on the SEC Gauge; redundant.

## Links

*(anything you keep reopening)*

- Kit screens: `design/screens/dashboard*.png`
- Figma specs: `app/src/design/specs.json`
- Design tokens: `app/src/tokens.css` and `tailwind.config.js`
- Engine: `engine/domain/`

---

## 2026-09-12 — sidebar IA finalised

### Final sidebar structure

```
📂 Overview
   ├── Facility Overview        (was Dashboard)
   ├── Asset Register           (was Real Time Data)
   └── Trend & Benchmark        (was Historical Data)

📂 Plant
   ├── Plant Flow               (was Compressor)
   ├── Circular Advisor          (was AI Recommendations)
   └── Action Plan              (was Maintenance Schedule)

📂 Reports
   └── Compliance & Report      (was Generate Report)

📂 Others
   └── Settings                 (was Setting)
```

### Page-by-page: what you see → which engine file

| # | Old Name → **New Name** | Pages inside | What you see | Engine file(s) | Engine | UI |
|---|---|---|---|---|---|---|
| 1 | Dashboard → **Facility Overview** | Dashboard + Intervention modal + Leak Breakdown modal | 4 KPI tiles (tCO₂e, ₹ at risk, ₹ free abatement, Closure Gap 17.6%) · SEC gauge · Leak Score donut · Top Leaks list · Top Circular Fix | `balance.py` `factors.py` `sec.py` `leaks.py` `interventions.py` `macc.py` | ✅ Done | ❌ Not built |
| 2 | Real Time Data → **Asset Register** | Unit cards grid + Unit Detail page | Unit cards with tCO₂e/yr, SEC, Leak Score, status pill (OK/Leaking/Unmeasured). Detail page: editable nameplate kW, hours, load factor, fuel — each with provenance badge | `schema.py` `factors.py` `sec.py` `leaks.py` | ✅ Done | ❌ Not built |
| 3 | Historical Data → **Trend & Benchmark** | Time-series charts + SEC comparison | tCO₂e & SEC over time · closure gap trend · your SEC vs cluster best-practice (two-picker comparison) | `sec.py` `balance.py` | ✅ 90% | ❌ Not built |
| 4 | Compressor → **Plant Flow** | React Flow canvas + Add Source modal (3-tab) | Drag-drop process graph. Nodes = units, edges carry {kind, qty, unit}. Width = quantity, colour = leak severity. Add via: Type it / Talk to AI / Upload bill. Three categories: Equipment / Material / Waste | `schema.py` (Node, Stream, Facility) | ✅ 70% | ❌ Not built |
| 5 | AI Recommendations → **Circular Advisor** | Hub (4 cards) + Advisor detail + MACC chart | 4 chips: Top Leaks · Circular Alternatives · Cost & Payback · What-If. Detail: 3 circular actions with citation chips. MACC bar chart sorted by abatement cost. ≥10% bundle indicator | `leaks.py` `interventions.py` `macc.py` | ✅ 85% | ❌ Not built |
| 6 | Maintenance Schedule → **Action Plan** | Kanban board | 3 columns: Quick Wins (<12mo) / Needs Finance / Done. Cards carry ₹ saved + tCO₂e saved + subsidy status | `interventions.py` `macc.py` | ✅ 80% | ❌ Not built |
| 7 | Generate Report → **Compliance & Report** | Report builder + Compliance vault + Report preview | Period picker + export. Vault: ADEETIE / Gujarat subsidy / CBAM-ESG / Assumptions Register. Preview: every number hyperlinked to source | `factors.py` `sec.py` `balance.py` `macc.py` | ✅ 70% | ❌ Not built |
| 8 | Setting → **Settings** | Profile + Employees + Notifications | Facility profile (sector, district, contract demand kVA). Alert rules: SEC drift / closure gap / zone change / subsidy deadline | `schema.py` (Facility) | ✅ Auth exists | ✅ Reskin only |

### Vocabulary changes (apply everywhere)

| Old | New |
|---|---|
| Machine / Device / Compressor | **Process Unit** |
| Health | **Leak Score** |
| Optimize | **Fix this** |
| Running / Warning / Offline | **OK / Leaking / Unmeasured** |
| "Updated 12s ago" | **"Updated from your July bill"** |

### Dashboard KPI tiles — final

| Tile | Value | Engine |
|---|---|---|
| 1 | **tCO₂e/yr** (e.g. 7,894) | `factors.py` → `emissions()` |
| 2 | **₹ at risk** (CBAM exposure) | `factors.py` + `macc.py` |
| 3 | **₹ free abatement** (negative MAC) | `macc.py` → lines where `mac < 0` |
| 4 | **Closure Gap** (e.g. 17.6%) | `balance.py` → `Closure.rho` |

### Build summary

- **Engine:** ~85% done, 202 tests passing across 8 domain modules
- **UI:** ~5% done — Button, Card, Pill, TierBadge components + design tokens built. All 18+ React pages/modals remaining
- **Blockers:** need `POST /assess` from FastAPI; confirm `leaks.py` composite 0–100 score

---

## 2026-09-12 — assignment

Dashboard — information architecture and restructuring, then building out the Figma screens

---

## 2026-09-12 — start

Repository set up. Contract frozen at `engine/domain/schema.py`.
Read `refs/MASTER-CONTEXT.md` before starting.

---

## 2026-09-12 — assignment

Dashboard — information architecture and restructuring, then building out the Figma screens

---

## Handover — shell and Facility Overview

Phases 1 to 3 are on `main`. What you have:

- `npm install && npm run dev` in `app/`, then `/kit` and `/`
- **`docs/DESIGN-SYSTEM.md`** — read this first. Components, tokens, the rules
  for a new screen, and the traps already hit.
- `src/design/specs.json` — measured Figma values for every button variant.
  Re-extract with `python3 tools/extract_specs.py` after a Figma change.
- `src/data/assessment.json` — real engine output. Regenerate with
  `./.venv/bin/python tools/make_fixture.py`.
- `/kit` — every primitive beside its Figma render. Build a component, open the
  page, compare. That is the acceptance test.

Routes still to build are stubbed and marked *soon* in the sidebar: Asset
Register, Trend & Benchmark, Plant Flow, Circular Advisor, Action Plan,
Compliance Report, Settings.

Plant Flow is the demo centrepiece. `@xyflow/react` is already installed, and the
29 machine sprites are in `design/assets/`.
