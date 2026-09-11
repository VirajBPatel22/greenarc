# Virajkumar Patel — working notes

**Current focus:** Dashboard — information architecture and restructuring, then building out the Figma screens
**Features owned:** F2 process graph editor · F8 abatement visualisation

Append new entries at the top with a date. Do not rewrite history — if you
changed your mind, say so in a new entry and explain why.

---

## Open questions

*(things you need from the other two, or from the brief)*

-

## Decisions

*(a choice you made that someone else would otherwise have to rediscover)*

-

## Tried and rejected

*(save the next person the dead end)*

-

## Links

*(anything you keep reopening)*

-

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
