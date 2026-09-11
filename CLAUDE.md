# GreenArc — contributor and agent rules

Read [`refs/MASTER-CONTEXT.md`](refs/MASTER-CONTEXT.md) before changing anything.
It carries the full brief, the research behind every design decision, and the
list of things already ruled out.

## The contract

[`engine/domain/schema.py`](engine/domain/schema.py) is the integration point
between all three work streams. **It is frozen.** Changing it blocks everyone,
so it changes only by agreement of all three.

## Non-negotiables

These come from the submitted ideation report, so breaking one makes the document
wrong.

1. **`domain/` performs no I/O.** No HTTP, no database, no model provider, no
   file access. Everything touching the outside world lives in `adapters/` behind
   an interface in `ports/`.
2. **Every internal quantity is SI.** Conversion happens in `domain/units.py` on
   the way in and on the way out, nowhere else.
3. **Assessment is deterministic.** Identical input yields an identical
   assessment. No wall-clock, no randomness, no reliance on dict ordering.
4. **No generative component originates a number or a factual claim.** A language
   model may compose a sentence around retrieved and computed content. It may not
   produce a figure, and it may not invent a citation. Where no source is found,
   the recommendation is marked unreferenced rather than given an approximate one.
5. **Every reported quantity carries a provenance tier.** A result inherits the
   weakest tier it depends on.
6. **Test the physics, not the plumbing.** A formula without a test does not ship.

## Published figures

`engine/tests/fixtures.py` encodes the worked example from Section 4 of the
ideation report. Those numbers are public. If one of those tests fails, either
the engine is wrong or the report is — find out which before changing the test.

| Quantity | Value |
|---|---|
| Attributable demand | 731,808 kWh |
| Billed | 888,000 kWh |
| Closure gap | 156,192 kWh (17.6%) |
| SEC vs benchmark | 1,480 vs 1,150 kWh/t → 28.7% |
| Baseline emissions | 7,894 tCO₂e (8% electricity / 92% material) |

## Brand

The mark is in [`design/brand/`](design/brand/): SVG master plus PNGs at 16 to
1024 px, light and reversed, and a favicon. Prefer the SVG. Brand blue is
`#2D71F7`. Do not re-colour it, and do not use the source kit's wordmark — it
reads "SmartyAir", which is not this project. Rules: `design/brand/README.md`.

## Conventions

- Small single-purpose files with honest names. `balance.py`, never `utils.py`.
- Types are the specification: Pydantic on the engine, TypeScript on the client.
- Pure functions wherever possible.
- No magic — explicit imports, no metaprogramming, no implicit globals.
- Branch per person. **Integrate every four hours.** Never let a branch live
  overnight.

## Running things

```bash
cd engine && ../.venv/bin/python -m pytest     # engine tests
cd report && tectonic greenarc.tex              # rebuild the PDF
```
