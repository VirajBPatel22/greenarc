<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="design/brand/greenarc-mark-white-256.png">
  <img src="design/brand/greenarc-mark-256.png" width="96" alt="GreenArc">
</picture>

# GreenArc

**Industrial carbon diagnostics for small and medium enterprises**

HackOut'26 · Circular Carbon Ecosystem · **Team Foxbat**

Virajkumar Patel · Krushna Parmar · Neel Prajapati

[![engine](https://img.shields.io/badge/engine-202%20tests%20passing-2ea44f?style=flat-square)](engine/)
[![report](https://img.shields.io/badge/ideation-39%20pages-132649?style=flat-square)](report/greenarc.pdf)
[![brand](https://img.shields.io/badge/brand-assets-2D71F7?style=flat-square)](design/brand/)

</div>

---

## The problem

> **Industrial Emission Leak-Point Detector & Circular Alternative Recommender**
>
> Small and medium industries often don't know exactly where their carbon
> footprint originates or what circular alternatives are available. Build a tool
> where a business inputs process data (energy source, materials, waste streams)
> and the system identifies top emission sources, then recommends specific
> circular interventions along with estimated cost and CO₂ savings.

A small factory receives **one electricity bill for the whole plant**. It cannot
tell which machine earned which part of it. Without attribution there is no basis
for deciding what to fix first, so in most cases nothing is fixed.

The scale of the blind spot is documented: across 429 enterprises in 11 Indian
industrial clusters, only **56%** record their energy use in any form and only
**35%** had been audited in three years.

Existing remedies do not reach this segment. A manual energy audit gives the right
answer but is expensive and rationed. Enterprise sustainability software is priced
for listed companies. Industrial energy-management platforms assume a sensor
network the unit does not have.

## The approach

**GreenArc works from documents the factory already holds.** The operator lists
what the plant runs, buys and discards, and uploads twelve months of bills. The
system then:

1. computes emissions from a **versioned, cited** emission-factor set
2. derives **specific energy consumption** per tonne of product
3. compares that against published **sector benchmarks**
4. **reconciles** attributable demand against what the meter actually billed

That fourth step is the differentiator. The residual — the **closure gap** — is
consumption the enterprise cannot explain, and it is obtained **without a single
sensor**.

```
attributable 731,808 kWh    billed 888,000 kWh    gap 156,192 kWh  (17.6%)
```

Detected losses are classified, ranked, and turned into circular interventions
that are quantified, costed, ordered by marginal abatement cost, and bundled until
they clear the savings threshold that public support schemes require.

---

## 🗺️ System map — click any box

Every node below links to the code or document that owns it. Colour indicates
who is responsible.

```mermaid
flowchart TB
    subgraph INTAKE["📥 Intake"]
        UP["Document upload<br/>+ OCR"]
        CHAT["Conversational<br/>extraction"]
        FORM["Direct entry<br/>+ templates"]
    end

    subgraph CORE["⚙️ Domain engine — pure, no I/O"]
        SCHEMA["schema.py<br/><b>THE CONTRACT</b>"]
        UNITS["units.py<br/>unit registry"]
        BAL["balance.py<br/><b>F3 closure</b>"]
        FACT["factors.py<br/>emission factors"]
        SEC["sec.py<br/>F4 benchmark gap"]
        LEAK["leaks.py<br/>F5 taxonomy"]
        INTV["interventions.py<br/>F6 · F7"]
        MACC["macc.py<br/>F8 · F9"]
    end

    subgraph EVID["🔎 Evidence"]
        RET["Hybrid retrieval"]
        VER["Verification<br/>F12"]
    end

    subgraph UI["🖥️ Interface"]
        GRAPH["Graph editor<br/>F2"]
        PLANT["Plant view"]
        ADV["Advisor + MACC"]
    end

    subgraph OUT["📄 Output"]
        REP["Audit-grade report<br/>F13"]
        SCHEME["Scheme eligibility<br/>F9"]
    end

    UP --> SCHEMA
    CHAT --> SCHEMA
    FORM --> SCHEMA
    SCHEMA --> UNITS --> BAL
    SCHEMA --> FACT --> SEC
    BAL --> LEAK
    SEC --> LEAK
    LEAK --> INTV --> MACC
    MACC --> RET --> VER --> REP
    MACC --> SCHEME
    GRAPH --> SCHEMA
    SCHEMA --> PLANT
    MACC --> ADV
    REP -.->|next bill · F14| BAL

    click SCHEMA "engine/domain/schema.py" "The shared contract"
    click UNITS "engine/domain/units.py" "Unit registry"
    click BAL "engine/domain/balance.py" "Closure detection"
    click FACT "engine/domain/factors.py" "Built — emission factors"
    click SEC "engine/domain/sec.py" "Built — SEC and benchmark gap"
    click LEAK "engine/domain/leaks.py" "Built — four-class detection and ranking"
    click INTV "engine/domain/interventions.py" "Built — catalogue, ceilings, costing"
    click MACC "engine/domain/macc.py" "Built — abatement cost, bundling, schemes"
    click UP "refs/neel.md" "Neel"
    click CHAT "refs/neel.md" "Neel"
    click FORM "refs/virajkumar.md" "Virajkumar"
    click RET "refs/neel.md" "Neel"
    click VER "refs/neel.md" "Neel"
    click GRAPH "refs/virajkumar.md" "Virajkumar"
    click PLANT "refs/virajkumar.md" "Virajkumar"
    click ADV "refs/virajkumar.md" "Virajkumar"
    click REP "refs/neel.md" "Neel"
    click SCHEME "refs/krushna.md" "Krushna"

    classDef done fill:#E3F7F2,stroke:#146E3C,stroke-width:2px,color:#132649
    classDef eng  fill:#EAF1FE,stroke:#2D71F7,color:#132649
    classDef ui   fill:#E6F4F4,stroke:#006E73,color:#132649
    classDef ev   fill:#FDF6E3,stroke:#B8860B,color:#132649
    classDef out  fill:#F6F8FA,stroke:#666D80,color:#132649

    class SCHEMA,UNITS,BAL,FACT,SEC,LEAK,INTV,MACC done
    class GRAPH,PLANT,ADV,FORM ui
    class RET,VER,UP,CHAT ev
    class REP,SCHEME out
```

> 🟢 green = built and tested · 🔵 blue = engine, Krushna · 🟦 teal = interface,
> Virajkumar · 🟡 amber = intake & evidence, Neel

**Full architecture and the request path:** [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
**Design system, components and the rules for new screens:** [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md)

---

## Who owns what

| | Owner | Current focus | Working notes |
|---|---|---|---|
| 🟦 | **Virajkumar Patel** | Dashboard — information architecture and restructuring, ahead of building the Figma screens out | [`refs/virajkumar.md`](refs/virajkumar.md) |
| 🔵 | **Krushna Parmar** | Domain engine — factors, SEC and benchmark gap, loss taxonomy, interventions, MACC | [`refs/krushna.md`](refs/krushna.md) |
| 🟡 | **Neel Prajapati** | Landing Page (✅ Done) · Dashboard UI (✅ Done) · Asset Register (✅ Done) | [`refs/neel.md`](refs/neel.md) |

Once the engine is complete and the dashboard structure is settled, all three
converge on building the dashboard out from the Figma screens in
[`design/`](design/).

**The integration contract is [`engine/domain/schema.py`](engine/domain/schema.py).**
It is frozen. All three work against it, which is what lets the three streams
proceed in parallel without blocking each other. Changing it requires agreement
from all three.

---

## Repository layout

```
├── README.md              ← you are here
├── CLAUDE.md              rules for contributors and coding agents
├── docs/
│   └── ARCHITECTURE.md    full system design, interactive
├── refs/                  📚 reference material and per-person working notes
│   ├── MASTER-CONTEXT.md  ⭐ the complete project brief — read this first
│   ├── virajkumar.md      · krushna.md · neel.md
├── app/                   React dashboard  🚧 shell + Facility Overview built
│   ├── src/design/        specs.json extracted from Figma + specs.ts
│   ├── src/data/          assessment.json, real engine output
│   └── /kit               every primitive beside its Figma reference
├── tools/                 extract_specs.py · make_fixture.py
├── engine/                Python domain engine  ✅ 202 tests passing
│   ├── domain/            units · schema · balance · factors · sec
│   │                      routes · leaks · physics · interventions · macc
│   └── tests/
├── report/                ideation submission (LaTeX → PDF)
│   ├── greenarc.tex       · greenarc.pdf  (39 pages)
│   └── figs/
└── design/                design tokens + 41 screens + 71 assets from Figma
    ├── brand/             🎨 the mark, 16 → 1024 px, light and dark, + SVG
    ├── tokens.css         shadcn variables, light and dark
    └── INDEX.html         browsable contact sheet
```

## Quick start

**Engine**

```bash
python -m venv .venv && .venv/bin/pip install -r engine/requirements.txt
cd engine && ../.venv/bin/python -m pytest
```

**Report**

```bash
cd report && tectonic greenarc.tex
```

**Dashboard**

```bash
cd app && npm install && npm run dev      # http://localhost:5173
```

`/` is the Facility Overview, `/kit` is the component kit. Both render real
engine output, not invented numbers. Read
[`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md) before adding a screen.

---

## Current state

| Feature | Status |
|---|---|
| F2 Process graph with quantified edges | schema done, editor pending |
| **F3 Energy balance closure** | ✅ **built, 53 tests** |
| F10 Provenance tiers | ✅ built |
| F1 Three-path intake | pending |
| **F4 SEC and benchmark gap** | ✅ **built** |
| **F5 Four-class loss taxonomy** | ✅ **built** |
| **F6 · F7 Circular interventions and ceilings** | ✅ **built** |
| **F8 · F9 MACC and threshold bundling** | ✅ **built** |
| F12 Source-bound recommendations | pending |
| F13 Audit-grade report | pending |

Full feature definitions: [`refs/MASTER-CONTEXT.md`](refs/MASTER-CONTEXT.md) §5j.

---

## Brand

<img src="design/brand/greenarc-mark-128.png" width="48" align="left" hspace="12" alt="">

The mark lives in [`design/brand/`](design/brand/) as an SVG master plus PNGs at
**1024 · 512 · 256 · 128 · 64 · 48 · 32 · 16**, each in a light and a reversed
variant, with a multi-resolution `favicon.ico`. Brand blue is `#2D71F7`.

Prefer the SVG. Do not re-colour it, and do not pair it with the source kit's
wordmark. [Usage rules →](design/brand/README.md)

<br clear="left"/>

---

<div align="center">
<sub>Mark and design system adapted from the SmartyAir UI kit by dpopstudio (UI8), under licence.</sub>
</div>
