<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="design/brand/greenarc-mark-white-256.png">
  <img src="design/brand/greenarc-mark-256.png" width="88" alt="GreenArc">
</picture>

# GreenArc

**Find where a small factory leaks energy and carbon, using only the bills it already has.**

HackOut'26 · Circular Carbon Ecosystem · Gujarat Energy Development Agency

### [greenarc-r2qd.vercel.app →](https://greenarc-r2qd.vercel.app) · [Dashboard →](https://greenarc-81xr.vercel.app) · [API →](https://greenarc.onrender.com/api/v1/health)

<sub>Team Foxbat — Virajkumar Patel · Krushna Parmar · Neel Prajapati</sub>

[![engine](https://img.shields.io/badge/engine-202%20tests-2ea44f?style=flat-square)](engine/)
[![ideation](https://img.shields.io/badge/ideation-39%20pages-132649?style=flat-square)](report/greenarc.pdf)
[![pitch](https://img.shields.io/badge/pitch%20deck-18%20slides-F59E0B?style=flat-square)](report/pitch.pdf)
[![architecture](https://img.shields.io/badge/docs-architecture-2D71F7?style=flat-square)](docs/ARCHITECTURE.md)
[![brand](https://img.shields.io/badge/design-system-666D80?style=flat-square)](docs/DESIGN-SYSTEM.md)

</div>

![GreenArc landing page](docs/media/landing.jpg)

GreenArc is an emission leak-point detector for the kind of factory that gets
one electricity bill for the whole plant and has never had an energy audit. You
describe what the plant runs, upload twelve months of bills, and it tells you
which machine is costing what, how much of the bill nobody can account for, and
which fixes pay back fastest. It does this without installing a single sensor,
and it never lets an AI make up a number.

---

## The problem, in one bill

> Small and medium industries often don't know exactly where their carbon
> footprint originates or what circular alternatives are available. Build a tool
> where a business inputs process data (energy source, materials, waste streams)
> and the system identifies top emission sources, then recommends specific
> circular interventions along with estimated cost and CO₂ savings.

A small casting unit in Rajkot pays one bill for the whole plant. It cannot tell
which furnace or compressor earned which part of it, so there is no basis for
deciding what to fix first, and in most cases nothing gets fixed.

This is not a niche gap. Across 429 enterprises in 11 Indian industrial
clusters, only **56 %** record their energy use in any form, and only **35 %**
had an audit in the last three years (CEEW). The existing remedies do not reach
them: a manual audit gives the right answer but costs ₹50K–2L and is rationed,
enterprise ESG software is priced for listed companies, and IoT energy platforms
assume a sensor network the unit does not have.

Meanwhile the deadlines are real. EU CBAM entered its payment phase in January
2026, India's Carbon Credit Trading Scheme starts trading in October 2026, and
Gujarat's own subsidy for efficient equipment requires a proven 10 % saving
before it pays.

## The idea: treat the bill as a sensor

The trick is old physics, not new AI. Nameplate rating × running hours × load
factor tells you what the declared machines *should* draw. The bill tells you
what was actually paid for. The difference is consumption the enterprise cannot
explain.

```
attributable demand   731,808 kWh
billed                888,000 kWh
closure gap           156,192 kWh   (17.6 %)   ← the finding
```

Above a 5 % materiality threshold that residual is reported as a finding rather
than smoothed into an average. From the same inputs the engine derives specific
energy per tonne (1,480 kWh/t against a cluster benchmark of 1,150, so 28.7 %
over), computes emissions from a versioned and cited factor set (7,894 tCO₂e/yr),
ranks the losses, and turns them into circular measures that are costed, ordered
by marginal abatement cost, and bundled until they clear the savings test a
public scheme requires.

On the demo unit that is five measures, ₹14.85 L of capex, ₹24.35 L/yr of
saving and a 7.3-month payback. Every one of those numbers is engine output with
a provenance tier attached, and the tests in `engine/tests/` check them against
the published ideation report on every commit.

---

## The product

Nine screens, one deterministic engine. No component on any screen originates a
number of its own. The AI features compose sentences and propose structure; they
never produce a quantity.

| Screen | The question it answers |
|---|---|
| **Facility Overview** | How much, how bad, how much is unexplained, what is it worth |
| **Asset Register** | What does the plant run, what happened to it, what was it billed |
| **Trend & Benchmark** | Is the gap actually closing, assessment after assessment |
| **Plant Flow** | What does the process look like, built by hand, voice, chat or from a map |
| **Circular Advisor** | What should I do about it, with the source named |
| **Action Plan** | Who is doing it, by when |
| **Compliance Report** | What does the auditor, the lender and the scheme officer see |
| **Settings** | Workspace, versioned emission factors, provider keys |
| **Everywhere** | Every edit re-runs the assessment and every screen updates over SSE |

### Facility Overview

Four headline quantities: annual emissions, specific energy against the
clustered average, closure gap, and identified savings. Below them the SEC gauge,
the gap history over 62 assessments, the loss profile per node, energy per cycle,
and the raw consumption log. Every card shows its provenance tier. The
**AI insight** button explains a machine's position using the same figures, not
new ones.

![Facility Overview](docs/media/screens/overview.jpg)

<details>
<summary>Lower half: loss profile, gap history, consumption log</summary>

![Loss profile, gap history and consumption log](docs/media/screens/overview-lower.jpg)
</details>

### Asset Register

The plant's own machines: name, type, location, rated kW, annual hours, load
factor. Each card shows derived demand, its share of the bill, last edit, and
whether it is metered, estimated or unmeasured. **Events** is the plant's
timeline (sensor readings, edits, bill uploads, threshold breaches) streamed
live. **Billing & Streams** lists every billing period and every material stream
between nodes, each with its tier and its source.

![Asset Register](docs/media/screens/asset-register.jpg)

<details>
<summary>Events and Billing & Streams tabs</summary>
<table><tr>
<td width="50%"><img src="docs/media/screens/asset-events.jpg" alt="Events"></td>
<td width="50%"><img src="docs/media/screens/asset-billing.jpg" alt="Billing and streams"></td>
</tr></table>
</details>

### Trend & Benchmark

One point per assessment. SEC history against the cluster line (1,695 → 1,480
kWh/t over eleven months, still above 1,150), one unit's demand against
another's, and a per-unit performance report with demand, share, kWh and rupees
at stake. The point of this screen is accountability: it shows whether an
intervention closed the gap, not whether it was planned.

![Trend and benchmark](docs/media/screens/trend.jpg)

### Plant Flow

This is the centre of the product. Plant Flow is a digital twin of the process
graph. Each unit carries its derived demand and its share of the plant total, so
the attribution behind the closure gap is something you can inspect, not
something you are asked to trust. There are four ways to build it:

- **By hand.** Drag units onto the canvas, draw pipes, edit callouts. Grid or list view.
- **By voice.** Press *Start* and describe the plant. Sarvam speech-to-text turns it into a layout proposal.
- **By chat.** Type "two compressors feed a gas furnace, the furnace feeds a holding furnace" and generate the layout.
- **From a map.** Upload a PDF or a photo of the plant layout and the AI Architect reads it into nodes and connections.

The **AI Architect (Voice / Document)** panel proposes structure only: which
units exist and how they connect. Ratings, hours and every kWh still come from
the operator or the bill. The engine will not accept a number the model made up.
Any edit on the canvas re-runs the assessment.

![Plant Flow with the AI Architect panel](docs/media/screens/plant-flow-ai-architect.jpg)

<details>
<summary>Full canvas</summary>

![Plant Flow canvas](docs/media/screens/plant-flow.jpg)
</details>

### Circular Advisor

An assistant that lives inside the assessment rather than beside it. It is
retrieval-augmented, and the retrieval is the point, so here is exactly what
happens on every question:

1. **Retrieve.** The question and its topic select sections from a curated
   knowledge base in `backend/knowledge/`: BEE and GEDA energy-efficiency
   guidance, Indian subsidy schemes (ADEETIE, SIDBI 4E, Aatmanirbhar Gujarat,
   CLCSS), ESG / BRSR / CBAM / CCTS rules, and circular casting practice.
2. **Ground.** The live assessment is injected as a structured block: closure
   gap, SEC, the MACC bundle, per-node demand.
3. **Compose.** Gemini Flash (or NVIDIA NIM as a fallback) writes the answer
   under one hard rule: every figure must appear verbatim in the assessment block
   or the knowledge block, and every claim names its source.
4. **Admit ignorance.** Where nothing is retrieved, the recommendation is marked
   *unreferenced*. It does not get an approximate citation.

Six modules (Machine Analysis, Maintenance Priorities, Operational Optimisation,
Circular Interventions, Compliance & Subsidies, Add to Action Plan), an optional
web-search toggle, and one click to push any recommendation onto the Action Plan.

We are aware this is a modest form of RAG: keyword and topic routing over four
documents, not a vector index. For a knowledge base this size it is also more
predictable, and predictability is what an auditor wants.

![Circular Advisor](docs/media/screens/advisor.jpg)

### Action Plan

Findings become cards; people move them. Columns are *Critical today*,
*Overdue* and *In progress*. Each card carries the unit, the rupee saving, capex,
payback, an assignee and a due date. Cards arrive from the MACC bundle, from the
ranked losses, and from the Advisor. The engine never invents work.

![Action Plan](docs/media/screens/action-plan.jpg)

### Compliance Report

**Trend & MACC** is the period record a lender or auditor reads: SEC, emissions
and rupees at stake per unit, the MACC on any node, CSV and audit-pack export.
**ESG Audit** is a checklist across Scope 1/2/3, energy intensity, GHG,
conservation targets and GRI 302 / 305, with every applicable scheme evaluated:
ADEETIE, SIDBI Green, GEDA, CLCSS, PAT, ICM, Ecomark.

<table><tr>
<td width="50%"><img src="docs/media/screens/reports.jpg" alt="Trend and MACC report"></td>
<td width="50%"><img src="docs/media/screens/reports-esg.jpg" alt="ESG audit checklist"></td>
</tr></table>

**ESG AI analysis** asks the seven things the bills cannot tell us: product,
state, enterprise size, audits done, ISO status, Udyam and SEBI listing. A rules
module (`backend/esg_rules.py`) then scores four pillars and picks the best
scheme. On the demo foundry that is **Aatmanirbhar Gujarat, ₹4,21,250** (25 % of
capex up to ₹20 L plus 75 % of the audit cost), with ADEETIE reported as the
subsidised loan it is rather than a grant, and CBAM reported as out of scope
because the unit does not export to the EU. Gemini writes the explanation around
those figures. It does not choose the scheme.

<table><tr>
<td width="50%"><img src="docs/media/screens/reports-esg-form.jpg" alt="ESG questionnaire"></td>
<td width="50%"><img src="docs/media/screens/reports-esg-result.jpg" alt="ESG result with best scheme"></td>
</tr></table>

### Settings

Profile, employees with Admin / Operational Control / Read-Only access, devices,
notification rules, the versioned and cited emission-factor set, and a
**Developer** tab. A Gemini key pasted there is stored masked and used by the
next Advisor, ESG and Plant Flow call without a restart. The raw key is never
logged and never sent back to the browser.

<details>
<summary>Developer and Emission Factors tabs</summary>
<table><tr>
<td width="50%"><img src="docs/media/screens/settings-developer.jpg" alt="Developer settings"></td>
<td width="50%"><img src="docs/media/screens/settings-factors.jpg" alt="Emission factors"></td>
</tr></table>
</details>

### Responsiveness

The rail has three states: labelled at 1200 px and above, an icon rail from 768
to 1199, and off-canvas below 768 behind a burger. The content area uses a
container query rather than a viewport breakpoint, because a 256 px rail and a
68 px rail give the same window two different content widths.

<table>
<tr>
<td align="center" width="64%"><img src="docs/media/dashboard-narrow.jpg" alt="The dashboard at 900px"></td>
<td align="center" width="36%"><img src="docs/media/landing-mobile.jpg" width="235" alt="The landing page at 390px"></td>
</tr>
<tr>
<td align="center"><sub><b>900 px</b> — icon rail, two-column KPI row</sub></td>
<td align="center"><sub><b>390 px</b> — the landing page</sub></td>
</tr>
</table>

---

## How this differs from a carbon calculator

Most tools stop at the footprint number. GreenArc is built around six decisions
that the others, for good commercial reasons, did not make.

**1 · The closure gap is a first-class finding.** The difference between what
declared assets should draw and what the meter billed is not a rounding error.
Above 5 % it is reported, ranked and costed, and it is found without a data
logger.

**2 · Recommendations carry their own audit trail.** Every measure links to the
regulation clause, scheme rule or case study that supports it. The model writes
the sentence; the engine supplies the number. Where there is no source, the slot
says so. This is enforced in code, not in a prompt.

**3 · Money first.** The headline is rupees at risk per year, then net capex
after public support, then payback in months. The person deciding is a factory
owner. The CBAM declaration, BRSR excerpt and scheme paperwork fall out as
by-products.

**4 · A twin you can build by talking.** Plant Flow accepts a spoken
description, a typed one, or a photo of the layout, and proposes the process
graph. Structure only; every rating still comes from a human or a bill.

**5 · Retrieval with a grounding rule, not a chatbot.** See the Advisor above.
Figures must come from the assessment or the knowledge base; sources are named;
otherwise the answer is marked unreferenced.

**6 · Scheme fit decided by rules, narrated by AI.** Eligibility tests like the
10 % billed-kWh threshold, or whether a sector is even in CBAM scope, are code.
The best scheme and its rupee value are computed. The AI explains; it does not
decide.

| | Human audit / ESCO | Enterprise ESG SaaS | IoT energy platform | **GreenArc** |
|---|---|---|---|---|
| Cost per unit | ₹50K – 2L | ₹3L+ / yr | hardware + subscription | sub-₹50K |
| Time to first result | weeks, site visit | onboarding project | sensor install | minutes, from bills |
| Needs meters | no | often | yes | **no** |
| Closure gap as a finding | sometimes | no | partial | **yes, 17.6 % on the demo** |
| Deterministic, provenance-tiered | consultant judgement | no | no | **T1–T4 on every figure** |
| Cited AI advice | none | generic | none | **RAG, source named, else "unreferenced"** |
| Scheme eligibility | manual | manual | none | **automatic, best scheme picked** |

---

## Inside the engine

Pure Python, no I/O, deterministic: identical input gives an identical
assessment. About 2,400 lines across ten modules, 202 tests.

| Module | Responsibility |
|---|---|
| [`schema.py`](engine/domain/schema.py) | the frozen integration contract between all three work streams |
| [`units.py`](engine/domain/units.py) | unit registry; every internal quantity is SI |
| [`factors.py`](engine/domain/factors.py) | versioned, cited emission factors |
| [`balance.py`](engine/domain/balance.py) | energy balance closure, the residual against the bill |
| [`sec.py`](engine/domain/sec.py) | specific energy consumption and the benchmark gap |
| [`leaks.py`](engine/domain/leaks.py) | four-class loss taxonomy, scored and ranked |
| [`physics.py`](engine/domain/physics.py) | the thermodynamic ceilings a measure cannot beat |
| [`interventions.py`](engine/domain/interventions.py) | circular measure catalogue, costing, applicability |
| [`macc.py`](engine/domain/macc.py) | marginal abatement cost, bundling, scheme eligibility |
| [`routes.py`](engine/domain/routes.py) | material and waste routing |

The worked example is a 600 t/yr non-ferrous casting unit in Rajkot with 150 kVA
contract demand, the same one in Section 4 of the ideation report.

| | |
|---|---|
| Baseline emissions | **7,894 tCO₂e/yr** — 7,248 embodied material, 646 purchased electricity |
| Specific energy | **1,480 kWh/t** against a cluster benchmark of 1,150 — 28.7 % over |
| Closure gap | **156,192 kWh** — 17.6 % of the bill, ₹11.71 L a year at the facility tariff |
| Bundled measures | 5 measures, **₹14.85 L** capex, **₹24.35 L/yr** saving, 7.3-month payback |
| Scheme support | **₹11.14 L** under ADEETIE, taking net capital to ₹3.71 L |

### The engine argues with itself, and the UI shows it

The bundle ships with its own qualifications attached and the UI renders them
verbatim. Two of the measures act on the same compressor and are not fully
additive. The measure carrying 94 % of the abatement saves no *energy* at all,
so it does not count toward the 10 % savings test a scheme requires. We think a
tool that hides that is worse than no tool.

### Provenance

Every reported quantity carries a tier, and a result inherits the weakest tier
it depends on. The engine never promotes a T3 to a T2, however long the chain.

| Tier | Meaning | Band |
|---|---|---|
| **T1** | documented — read off a bill, an invoice, or a nameplate | ±5 % |
| **T2** | derived from documented inputs | ±15 % |
| **T3** | assumed, from cluster literature | stated per figure |
| **T4** | metered | ±2 % |

No screen fabricates a T4. Where a branch has no meter the slot is rendered
unfilled, and a single installed sub-meter narrows that branch from ±15 % to
±2 % the next time the assessment runs.

---

## Architecture

```mermaid
flowchart LR
    subgraph IN["Intake"]
        direction TB
        A["Bills + OCR"]
        B["Voice · chat · map<br/>(AI Architect)"]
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
        SCH["Scheme eligibility<br/>(rules)"]
        ADV["Advisor<br/>(RAG, cited)"]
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
    MACC --> ADV
    R -.->|next bill, next period| BAL

    classDef eng fill:#EAF1FE,stroke:#2D71F7,color:#132649
    classDef io fill:#FFFFFF,stroke:#666D80,color:#132649
    class S,BAL,SEC,LEAK,MACC eng
    class A,B,C,D,R,SCH,ADV io
    style IN fill:#F6F8FA,stroke:#DFE1E7,color:#666D80
    style ENG fill:#FBFCFE,stroke:#2D71F7,color:#2D71F7
    style OUT fill:#F6F8FA,stroke:#DFE1E7,color:#666D80
```

The loop from the report back to the balance is the whole point. The next bill
tests whether a measure actually delivered, so a claimed saving becomes a
measured one.

Stack: FastAPI + SQLite (WAL) + Server-Sent Events behind the engine; React 19,
Vite, TypeScript, Tailwind and Recharts in front of it; Gemini Flash or NVIDIA
NIM for prose, Sarvam for speech-to-text.

Full request path and module boundaries: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).
Component rules and tokens: [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md).
The HTTP and database boundary: [`docs/BACKEND.md`](docs/BACKEND.md). What every
screen reads and writes: [`docs/FRONTEND-WIRING.md`](docs/FRONTEND-WIRING.md).
Evidence binding and voice intake: [`docs/EVIDENCE.md`](docs/EVIDENCE.md).

---

## Repository layout

```
├── engine/            Python domain engine — pure, deterministic, tested
│   ├── domain/        units · schema · balance · factors · sec · routes
│   │                  leaks · physics · interventions · macc
│   └── tests/         the worked example from the ideation report
├── backend/           FastAPI · SQLite · SSE · intake · advisor · esg_rules
│   └── knowledge/     the advisor's curated, cited knowledge base
├── app/               React dashboard
│   ├── src/routes/    the nine screens above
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

**Full demo, one command from cold**

```bash
python -m venv .venv && .venv/bin/pip install -r engine/requirements.txt -r backend/requirements.txt
cd app && npm install && cd ..
./demo.sh --reset
```

Then, in a second terminal, start the live replay so the Trend chart grows in
real time:

```bash
.venv/bin/python -m backend.replay --every 8
```

The app is at **http://localhost:5173**; the API health check at
**http://127.0.0.1:8000/api/v1/health**. AI features need `GEMINI_API_KEY` (or
`NIM_API_KEY`) in `.env`, or a key pasted into Settings → Developer. Voice intake
needs `SARVAM_API_KEY`. Everything else runs without any key.

**Engine only**, the 202 physics tests:

```bash
cd engine && ../.venv/bin/python -m pytest -v
```

**Landing page**, served separately at port 5174:

```bash
cd web && npm install && npm run dev
```

**Ideation report and pitch deck**:

```bash
cd report && tectonic greenarc.tex && tectonic pitch.tex
```

---

## Who works on what

| Owner | Stream |
|---|---|
| **Virajkumar Patel** | Dashboard architecture, plant view, advisor and MACC screens |
| **Krushna Parmar** | Domain engine, backend API, database, SSE pipeline |
| **Neel Prajapati** | Landing page, dashboard UI, asset register, intake and OCR |

[`engine/domain/schema.py`](engine/domain/schema.py) is the integration contract
between the three streams. It is frozen; changing it needs all three to agree.
Merge to `main` every four hours.

Picking this up mid-stream? [`refs/HANDOFF.md`](refs/HANDOFF.md) has the
prioritised list of what remains, with file pointers. Working notes:
[`refs/virajkumar.md`](refs/virajkumar.md) · [`refs/krushna.md`](refs/krushna.md).
The full brief and the approaches we ruled out: [`refs/MASTER-CONTEXT.md`](refs/MASTER-CONTEXT.md).

---

<div align="center">
<img src="design/brand/greenarc-mark-128.png" width="36" alt=""><br>
<sub>Brand blue <code>#2D71F7</code>. Mark and dashboard design system adapted from the<br>
SmartyAir UI kit by dpopstudio (UI8), under licence.</sub>
</div>
