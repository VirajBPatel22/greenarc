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
[![pitch](https://img.shields.io/badge/pitch%20deck-18%20slides-F59E0B?style=flat-square)](report/pitch.pdf)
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

## The product — nine screens, one deterministic engine

Every figure on screen is engine output. No component on any screen originates a
number of its own; the AI features compose sentences and propose structure, never
a quantity.

| Screen | What it answers |
|---|---|
| **Facility Overview** | How much, how bad, how much is unexplained, what it is worth |
| **Asset Register** | What the plant runs, what happened to it, what it was billed |
| **Trend & Benchmark** | Is the gap actually closing, assessment after assessment |
| **Plant Flow** | The process graph — built by hand, by voice, by chat or from a map |
| **Circular Advisor** | Cited, retrieval-grounded answers inside the assessment |
| **Action Plan** | Findings turned into owned, dated work |
| **Compliance Report** | The auditor's record: performance plus ESG audit and scheme fit |
| **Settings** | Workspace, versioned emission factors, live provider keys |
| **Everywhere** | Re-assessment on every edit, streamed to every screen over SSE |

### Facility Overview

Four headline quantities — annual emissions, specific energy against the
clustered average, closure gap, identified savings — with the SEC gauge, the
gap history over 62 assessments, the loss profile per node, energy consumption
per cycle, and the raw consumption log. Every card carries its provenance tier.
The **AI insight** button opens a machine-level explanation grounded in the same
figures.

![Facility Overview](docs/media/screens/overview.jpg)
![Loss profile, gap history and consumption log](docs/media/screens/overview-lower.jpg)

### Asset Register — machines, events, billing & streams

Add the company's own devices: name, type, location, rated kW, annual hours,
load factor. Each card shows derived demand, its share of the bill, last edit and
a *Warning / Unmeasured* status. **Events** is the plant's timeline — sensor
readings, node edits, bill uploads, threshold breaches — streamed live. **Billing
& Streams** lists every billing period (kWh, ₹, fuel) and every material stream
between nodes, each with its tier and source.

![Asset Register](docs/media/screens/asset-register.jpg)

<table><tr>
<td width="50%"><img src="docs/media/screens/asset-events.jpg" alt="Events"></td>
<td width="50%"><img src="docs/media/screens/asset-billing.jpg" alt="Billing and streams"></td>
</tr><tr>
<td align="center"><sub>Events — everything that happened to the plant</sub></td>
<td align="center"><sub>Billing & Streams — periods and material flows with provenance</sub></td>
</tr></table>

### Trend & Benchmark — is the gap actually closing?

One point per assessment. SEC history against the cluster line
(1,695 → 1,480 kWh/t over eleven months, still 28.7% above 1,150), demand
comparison of one unit against another, and a per-unit performance report with
demand, share, kWh and ₹ at stake. GreenArc tracks whether interventions close
the gap, not just whether they were planned.

![Trend and benchmark](docs/media/screens/trend.jpg)

### Plant Flow — build the plant digitally, by hand or by voice

The core of the product: a digital twin of the process graph. Each unit carries
its derived demand and its share of the plant total, so the attribution behind
the closure gap is inspectable rather than asserted. Four ways to build it:

- **Manual** — drag units onto the canvas, draw pipes, edit callouts; grid or list view.
- **Voice** — press *Start* and describe the plant; Sarvam speech-to-text turns it into a layout proposal.
- **Chat** — type "two compressors feed a gas furnace…" and generate the layout.
- **Upload Map** — a PDF or image of the plant layout is read into nodes and connections.

The **AI Architect (Voice / Document)** panel only proposes *structure* — which
units exist and how they connect. Ratings, hours and every kWh still come from
the operator or the bill; the engine never accepts a number the model invented.
Any edit on the canvas fires a re-assessment and every other screen updates.

![Plant Flow with the AI Architect panel](docs/media/screens/plant-flow-ai-architect.jpg)
![Plant Flow canvas](docs/media/screens/plant-flow.jpg)

### Circular Advisor — retrieval-grounded, not a bare LLM

The advisor is a RAG (retrieval-augmented generation) assistant, not a chatbot
with a system prompt. On every question it:

1. **retrieves** the relevant sections of a curated knowledge base
   (`backend/knowledge/` — BEE and GEDA energy-efficiency guidance, India
   subsidy schemes incl. ADEETIE, SIDBI 4E, Aatmanirbhar Gujarat, CLCSS; ESG /
   BRSR / CBAM / CCTS compliance; circular casting practice), routed by topic
   and keyword;
2. **injects the live assessment** — the current closure gap, SEC, MACC bundle,
   per-node demand — as a structured block;
3. **composes** with Gemini Flash (or NVIDIA NIM as a fallback) under a hard rule:
   every figure in the reply must appear verbatim in the assessment block or the
   knowledge block, and every claim names its source;
4. marks anything it cannot ground as **unreferenced** rather than inventing a
   citation.

Six modules — Machine Analysis, Maintenance Priorities, Operational Optimisation,
Circular Interventions, Compliance & Subsidies, Add to Action Plan — plus an
optional web-search toggle. Any recommendation can be pushed straight onto the
Action Plan.

![Circular Advisor](docs/media/screens/advisor.jpg)

### Action Plan — from finding to work order

MACC measures and ranked findings arrive as cards; the operator moves them, the
engine never invents work. Columns: *Critical today · Overdue · In progress*.
Each card carries unit, ₹ saving, capex, payback, assignee and due date. Cards
also arrive from the Advisor's *Add to action plan*; due-date reminders follow
the notification rules in Settings.

![Action Plan](docs/media/screens/action-plan.jpg)

### Compliance Report — performance and ESG audit in one place

**Trend & MACC** is the period record an auditor or lender reads: SEC,
emissions and ₹ at stake per unit, the MACC on any node, CSV and audit-pack
export. **ESG Audit** is a checklist across Scope 1/2/3, energy intensity, GHG,
conservation targets and GRI 302 / 305, with every applicable scheme
(ADEETIE, SIDBI Green, GEDA, CLCSS, PAT, ICM, Ecomark) evaluated.

<table><tr>
<td width="50%"><img src="docs/media/screens/reports.jpg" alt="Trend and MACC report"></td>
<td width="50%"><img src="docs/media/screens/reports-esg.jpg" alt="ESG audit checklist"></td>
</tr></table>

**ESG AI analysis** asks the seven questions the assessment cannot answer on its
own — product, state, enterprise size, audits done, ISO status, Udyam / SEBI
listing — then a rules module (`backend/esg_rules.py`) scores four pillars and
picks the best scheme deterministically. On the demo foundry that is
**Aatmanirbhar Gujarat: 25% of capex up to ₹20 L plus 75% of the audit cost,
₹4,21,250**, with ADEETIE correctly reported as a subsidised *loan* rather than a
grant and CBAM correctly reported as out of scope. Gemini writes only the
narrative around figures the rules produced.

<table><tr>
<td width="50%"><img src="docs/media/screens/reports-esg-form.jpg" alt="ESG questionnaire"></td>
<td width="50%"><img src="docs/media/screens/reports-esg-result.jpg" alt="ESG result with best scheme"></td>
</tr></table>

### Settings — workspace, emission factors and a live developer key

Profile, employees with Admin / Operational Control / Read-Only access, devices,
notification rules, the versioned and cited emission-factor set, and a
**Developer** tab where a Gemini key pasted at runtime is stored masked, pushed
into the process environment and used by the next Advisor, ESG and Plant Flow
call without a restart. The raw key is never logged or echoed back.

<table><tr>
<td width="50%"><img src="docs/media/screens/settings-developer.jpg" alt="Developer settings"></td>
<td width="50%"><img src="docs/media/screens/settings-factors.jpg" alt="Emission factors"></td>
</tr></table>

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
├── report/            ideation submission (greenarc.tex → 39-page PDF)
│                      pitch.tex → 18-slide deck · figs/screenshots/ · PPT-CONTENT.md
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

**Ideation report and pitch deck** — rebuild the PDFs:

```bash
cd report && tectonic greenarc.tex && tectonic pitch.tex
```

---

## What makes this different from a carbon calculator

Most tools stop at the footprint number. Six things GreenArc does that others don't:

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

**4 · A digital twin you can build by voice, chat or a photo of the plant**
Enterprise platforms need a sensor network and an integration project before the first
number appears. GreenArc's Plant Flow accepts a spoken description (Sarvam STT), a typed one,
or an uploaded layout drawing, and the AI Architect proposes the process graph. It proposes
structure only — every rating and every kWh still comes from the operator or the bill.

**5 · RAG advisor with a hard grounding rule, not a chatbot**
The Circular Advisor retrieves from a curated knowledge base of BEE / GEDA guidance, Indian
subsidy schemes and ESG / CBAM / CCTS rules, injects the live assessment, and is required to
use only figures present in those two blocks, naming the source each time. Six task modules and
one-click hand-off to the Action Plan.

**6 · Scheme fit decided by rules, narrated by AI**
The ESG audit scores the unit against every applicable scheme with explicit eligibility rules
(the ≥10% billed-kWh test for Aatmanirbhar Gujarat, ADEETIE as a loan, CBAM only for EU-export
sectors) and names the best one with the rupee amount. The model writes the explanation; it
never chooses the scheme or the number.

| | Human audit / ESCO | Enterprise ESG SaaS | IoT energy platforms | **GreenArc** |
|---|---|---|---|---|
| Cost per unit | ₹50K – 2L | ₹3L+/yr | hardware + subscription | sub-₹50K |
| Time to first result | weeks, site visit | onboarding project | sensor install | minutes, from bills |
| Needs meters | no | often | yes | **no** |
| Closure gap as a finding | sometimes | no | partial | **yes, 17.6% on the demo** |
| Deterministic, provenance-tiered | consultant judgement | no | no | **T1–T4 on every figure** |
| Cited AI advice | none | generic | none | **RAG, source named, else "unreferenced"** |
| Scheme eligibility | manual | manual | none | **automatic, best scheme picked** |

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
