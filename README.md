<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="design/brand/greenarc-mark-white-256.png">
  <img src="design/brand/greenarc-mark-256.png" width="88" alt="GreenArc">
</picture>

# GreenArc

**Industrial emission leak-point detector and circular alternative recommender**

HackOut'26 · Circular Carbon Ecosystem · Gujarat Energy Development Agency

### [hackout26.maverickspectrum.com →](https://hackout26.maverickspectrum.com)

<sub>Team Foxbat — Virajkumar Patel · Krushna Parmar · Neel Prajapati</sub>

[![engine](https://img.shields.io/badge/engine-202%20tests-2ea44f?style=flat-square)](engine/)
[![ideation](https://img.shields.io/badge/ideation-39%20pages-132649?style=flat-square)](report/greenarc.pdf)
[![architecture](https://img.shields.io/badge/docs-architecture-2D71F7?style=flat-square)](docs/ARCHITECTURE.md)
[![brand](https://img.shields.io/badge/design-system-666D80?style=flat-square)](docs/DESIGN-SYSTEM.md)

</div>

![GreenArc landing page](docs/media/landing.jpg)

---

## The problem

> Small and medium industries often don't know exactly where their carbon
> footprint originates or what circular alternatives are available. Build a tool
> where a business inputs process data (energy source, materials, waste streams)
> and the system identifies top emission sources, then recommends specific
> circular interventions along with estimated cost and CO₂ savings.

A small factory receives **one electricity bill for the whole plant**. It cannot
tell which machine earned which part of it. Without attribution there is no basis
for deciding what to fix first, so in most cases nothing is fixed.

The blind spot is documented: across 429 enterprises in 11 Indian industrial
clusters, only **56%** record their energy use in any form, and only **35%** had
been audited in three years.

The existing remedies do not reach this segment. A manual energy audit gives the
right answer but is expensive and rationed. Enterprise sustainability software is
priced for listed companies. Industrial energy-management platforms assume a
sensor network the unit does not have.

## The approach

GreenArc works from documents the factory already holds. The operator lists what
the plant runs, buys and discards, and uploads twelve months of bills. From that
alone the system:

1. computes emissions from a **versioned, cited** emission-factor set
2. derives **specific energy consumption** per tonne of product
3. compares that against published **sector benchmarks**
4. **reconciles** attributable demand against what the meter actually billed

Step four is the part no carbon calculator does. Nameplate rating × running hours
× load factor gives what the declared assets *should* draw. The bill says what was
paid for. The residual is consumption the enterprise cannot explain — and it is
obtained **without installing a single sensor**.

```
attributable 731,808 kWh     billed 888,000 kWh     unexplained 156,192 kWh  (17.6%)
```

Above a 5% materiality threshold that residual is reported as a finding rather
than smoothed into an average. Detected losses are then classified, ranked,
and turned into circular interventions that are quantified, costed, ordered by
marginal abatement cost, and bundled until they clear the savings threshold that
public support schemes require.

---

## The dashboard

Every figure on screen is engine output. No component on any screen originates a
number of its own.

**Facility Overview** — the four headline quantities, specific energy against the
cluster benchmark, and the loss profile ranked by abatement.

![Facility Overview](docs/media/dashboard.png)

**Ranked findings** — each loss carries its class, its abatement in tCO₂e, the
money at risk, and a provenance tier. The advisor slot proposes the single
largest measure with its capex and payback, not a generic suggestion.

![Ranked findings and the circular advisor](docs/media/findings.png)

**Plant Flow** — the process graph. Each unit carries its derived demand and its
share of the plant total, so the attribution behind the closure gap is inspectable
rather than asserted.

![Plant Flow](docs/media/plant-flow.png)

**Asset Register** — what the plant runs: rating, location, annual hours, and
whether the unit is metered, estimated or unmeasured.

![Asset Register](docs/media/asset-register.png)

**Trend & Benchmark** — specific energy over time against the benchmark band, and
one unit compared against another.

![Trend and benchmark](docs/media/trend.png)

**Compliance Report** — the period record an auditor or a lender reads, exportable.

![Compliance report](docs/media/reports.png)

Circular Advisor and Action Plan are the two screens still being built out; they
resolve against the same MACC output already driving the advisor slot above.

### Responsiveness

The rail is three states, not two: labelled at 1200 and above, an icon rail from
768 to 1199, and off-canvas below 768 behind a burger. The content area is a
container query rather than a viewport breakpoint, because a 256px rail and a 68px
rail give the same window two different content widths.

<table>
<tr>
<td align="center" width="64%"><img src="docs/media/dashboard-narrow.png" alt="The dashboard at 900px"></td>
<td align="center" width="36%"><img src="docs/media/landing-mobile.png" width="235" alt="The landing page at 390px"></td>
</tr>
<tr>
<td align="center"><sub><b>900 px</b> — icon rail, two-column KPI row</sub></td>
<td align="center"><sub><b>390 px</b> — the landing page</sub></td>
</tr>
</table>

---

## The landing page

Live at **[hackout26.maverickspectrum.com](https://hackout26.maverickspectrum.com)**.

![The five engine modules](docs/media/landing-engine.png)

![Answers you can take to a lender](docs/media/landing-how.png)

---

## Inside the engine

Pure Python, no I/O, deterministic — identical input yields an identical
assessment. 2,449 lines across ten modules, 202 tests.

| Module | Responsibility |
|---|---|
| [`schema.py`](engine/domain/schema.py) | the frozen integration contract between all three work streams |
| [`units.py`](engine/domain/units.py) | unit registry; every internal quantity is SI |
| [`factors.py`](engine/domain/factors.py) | versioned, cited emission factors |
| [`balance.py`](engine/domain/balance.py) | energy balance closure — the residual against the bill |
| [`sec.py`](engine/domain/sec.py) | specific energy consumption and the benchmark gap |
| [`leaks.py`](engine/domain/leaks.py) | four-class loss taxonomy, scored and ranked |
| [`physics.py`](engine/domain/physics.py) | the thermodynamic ceilings a measure cannot beat |
| [`interventions.py`](engine/domain/interventions.py) | circular measure catalogue, costing, applicability |
| [`macc.py`](engine/domain/macc.py) | marginal abatement cost, bundling, scheme eligibility |
| [`routes.py`](engine/domain/routes.py) | material and waste routing |

On the worked example — an illustrative 600 t/yr non-ferrous casting unit in
Rajkot, 150 kVA contract demand:

| | |
|---|---|
| Baseline emissions | **7,894 tCO₂e/yr** — 7,248 embodied material, 646 purchased electricity |
| Specific energy | **1,480 kWh/t** against a cluster benchmark of 1,150 — 28.7% over |
| Closure gap | **156,192 kWh** — 17.6% of the bill, ₹11.71 L a year at the facility tariff |
| Bundled measures | 5 measures, **₹14.85 L** capex, **₹24.35 L/yr** saving, 7.3 month payback |
| Scheme support | **₹11.14 L** under ADEETIE, taking net capital to ₹3.71 L |

### Honesty is a feature, not a disclaimer

The bundle above ships with the engine's own qualifications attached, and the UI
renders them verbatim rather than summarising them away — for instance that two
of the measures act on the same compressor and so are not fully additive, and
that the measure carrying 94% of the abatement saves no *energy*, which means it
does not count toward the 10% savings test a scheme requires.

**Every reported quantity carries a provenance tier, and a result inherits the
weakest tier it depends on.**

| Tier | Meaning | Band |
|---|---|---|
| **T1** | documented — read off a bill, an invoice, or a nameplate | ±5% |
| **T2** | derived from documented inputs | ±15% |
| **T3** | assumed, from cluster literature | stated per figure |
| **T4** | metered | ±2% |

No screen fabricates a T4. Where a branch has no meter, the slot is rendered
unfilled, and a single installed meter narrows that branch from ±15% to ±2%.

---

## Architecture

```mermaid
flowchart LR
    subgraph IN["Intake"]
        direction TB
        A["Documents<br/>+ OCR"]
        B["Conversational<br/>extraction"]
        C["Direct entry"]
    end
    subgraph ENG["Domain engine — pure, no I/O"]
        direction TB
        S["schema · units"]
        BAL["balance<br/>closure gap"]
        SEC["factors · sec<br/>benchmark gap"]
        LEAK["leaks<br/>ranked findings"]
        MACC["interventions · macc<br/>cost, payback, bundle"]
    end
    subgraph OUT["Output"]
        direction TB
        D["Dashboard"]
        R["Audit-grade report"]
        SCH["Scheme eligibility"]
    end

    A --> S
    B --> S
    C --> S
    S --> BAL --> LEAK
    S --> SEC --> LEAK
    LEAK --> MACC
    MACC --> D
    MACC --> R
    MACC --> SCH
    R -.->|next bill, next period| BAL

    classDef eng fill:#EAF1FE,stroke:#2D71F7,color:#132649
    classDef io fill:#FFFFFF,stroke:#666D80,color:#132649
    class S,BAL,SEC,LEAK,MACC eng
    class A,B,C,D,R,SCH io
    style IN fill:#F6F8FA,stroke:#DFE1E7,color:#666D80
    style ENG fill:#FBFCFE,stroke:#2D71F7,color:#2D71F7
    style OUT fill:#F6F8FA,stroke:#DFE1E7,color:#666D80
```

The loop back from the report to the balance is the point: the next bill tests
whether a measure actually delivered, so a claimed saving becomes a measured one.

Full request path and module boundaries: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).
Component rules, tokens and the constraints on a new screen:
[`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md).

The backend that puts an HTTP boundary and a database around the engine is
specified in [`docs/BACKEND.md`](docs/BACKEND.md); what every screen reads and
writes in [`docs/FRONTEND-WIRING.md`](docs/FRONTEND-WIRING.md); the build order
in [`docs/PLAN.md`](docs/PLAN.md); evidence binding and voice intake in
[`docs/EVIDENCE.md`](docs/EVIDENCE.md).

---

## Repository layout

```
├── engine/            Python domain engine — pure, deterministic, tested
│   ├── domain/        units · schema · balance · factors · sec · routes
│   │                  leaks · physics · interventions · macc
│   └── tests/         the worked example from the ideation report
├── app/               React dashboard
│   ├── src/routes/    the screens above
│   ├── src/data/      assessment.json — real engine output
│   └── src/design/    specs.json, extracted from Figma
├── web/               the landing page
├── design/            tokens, 41 Figma screens, 71 assets, brand marks
├── report/            ideation submission — greenarc.tex → 39-page PDF
├── docs/              ARCHITECTURE.md · DESIGN-SYSTEM.md · BACKEND.md
│                      FRONTEND-WIRING.md · PLAN.md · EVIDENCE.md · PRACTICES.md
├── refs/              the full project brief and per-person working notes
└── CLAUDE.md          rules for contributors and coding agents
```

## Run it locally

**Full demo — one command from cold**

```bash
python -m venv .venv && .venv/bin/pip install -r engine/requirements.txt -r backend/requirements.txt
cd app && npm install && cd ..
./demo.sh --reset
```

Then in a second terminal start the live replay so the Trend chart grows in real time:

```bash
.venv/bin/python -m backend.replay --every 8
```

The app is at **http://localhost:5173**. The API health check is at **http://127.0.0.1:8000/api/v1/health**.

**Engine only** — run the 202 physics tests:

```bash
cd engine && ../.venv/bin/python -m pytest -v
```

**Landing page** — served separately at port 5174:

```bash
cd web && npm install && npm run dev
```

**Ideation report** — rebuild the 39-page PDF:

```bash
cd report && tectonic greenarc.tex
```

---

## What makes this different from a carbon calculator

Most tools stop at the footprint number. Three things GreenArc does that others don't:

**1 · Balance closure as a sensor substitute**
The gap between what the declared assets *should* draw (nameplate × hours × load) and what the
meter actually billed is consumption the enterprise cannot explain. Above a 5% materiality
threshold that gap becomes a first-class finding — not a rounding error, not a footnote. An 18%
gap means one-fifth of the electricity spend is invisible, and it is found without installing a
single data logger.

**2 · Recommendations that carry their own audit trail**
Every intervention links back to the regulation clause or case study that supports it. The LLM
composes the sentence; it does not originate the number. Where no source is retrieved the slot
reads "unreferenced" rather than inventing a plausible-sounding citation. This is enforced at the
engine level, not as a prompt instruction.

**3 · Money-first framing throughout**
The headline metric is *₹ at risk per year*, not tonnes. The MACC bundle leads with net capex
after public support and payback in months, because the person making the decision is a factory
owner, not a climate officer. The compliance paperwork (CBAM declaration, BRSR excerpt, scheme
eligibility) is generated as a by-product, not the primary output.

---

## Provenance — how every figure is grounded

No number on any screen is invented. Every quantity carries a provenance tier that the UI renders
verbatim and that the report exports.

| Tier | Source | Uncertainty |
|---|---|---|
| **T1 · Documented** | read off a bill, invoice, or nameplate | ±5% |
| **T2 · Derived** | computed from T1 inputs by the engine | ±15% |
| **T3 · Assumed** | drawn from cluster literature, stated per figure | stated |
| **T4 · Metered** | a live channel, where one exists | ±2% |

A result inherits the weakest tier it depends on. The engine never promotes a T3 to a T2, even
when the computed chain is long. A single installed sub-meter on the compressor circuit upgrades
that branch from ±15% to ±2% and the dashboard reflects the change immediately.

---

## The numbers in this repo are real

The worked example running in the seed database is the same casting unit described in Section 4 of
the ideation report — 600 t/yr non-ferrous casting, Rajkot, 150 kVA contract demand. The engine
numbers match the published figures exactly, and `engine/tests/test_seed.py` checks them on every
commit. If a test fails, either the engine is wrong or the report is — the policy is to find out
which before changing the test.

```
attributable demand   731,808 kWh
billed                888,000 kWh
closure gap           156,192 kWh  (17.6 %)  ← this is the finding
SEC                   1,480 kWh/t  vs benchmark 1,150  → 28.7 % over
baseline emissions    7,894 tCO₂e/yr
bundled measures      ₹14.85 L capex · ₹24.35 L/yr saving · 7.3 month payback
scheme support        ₹11.14 L under ADEETIE → net capital ₹3.71 L
```

---

## Who works on what

| Owner | Stream |
|---|---|
| **Virajkumar Patel** | Dashboard architecture, plant view, advisor and MACC screens |
| **Krushna Parmar** | Domain engine, backend API, database, SSE pipeline |
| **Neel Prajapati** | Landing page, dashboard UI, asset register, intake and OCR |

[`engine/domain/schema.py`](engine/domain/schema.py) is the integration contract between all three
streams. It is frozen — changing it requires agreement from all three. **Merge to `main` every 4 hours.**

**Picking this up mid-stream?** See [`refs/HANDOFF.md`](refs/HANDOFF.md) for a prioritised list
of everything remaining, with file pointers and suggested implementations for each item.

Working notes: [`refs/virajkumar.md`](refs/virajkumar.md) ·
[`refs/krushna.md`](refs/krushna.md) · [`refs/krushna.md`](refs/krushna.md).
Full brief and ruled-out approaches: [`refs/MASTER-CONTEXT.md`](refs/MASTER-CONTEXT.md).

---

<div align="center">
<img src="design/brand/greenarc-mark-128.png" width="36" alt=""><br>
<sub>Brand blue <code>#2D71F7</code>. Mark and dashboard design system adapted from the<br>
SmartyAir UI kit by dpopstudio (UI8), under licence.</sub>
</div>
