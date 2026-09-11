# GreenArc engine

Pure computational core for the GreenArc industrial carbon diagnostic.

## Rules

1. **`domain/` performs no I/O.** No HTTP, no database, no model provider, no
   file access. Everything that touches the outside world lives in `adapters/`
   behind an interface in `ports/`. This is NFR1.
2. **Every internal quantity is SI.** Convert on the way in and on the way out,
   never in between. `domain/units.py` is the only place conversion happens.
   This is NFR2.
3. **`domain/schema.py` is the contract.** The graph editor, the report
   generator and the evidence layer all read it. Change it deliberately.
4. **Assessment is deterministic.** Identical input yields an identical
   assessment. No wall-clock, no randomness, no dict-ordering dependence. NFR3.
5. **No generative component originates a number or a factual claim.** NFR4.
6. **Test the physics, not the plumbing.** A formula without a test does not
   ship.

## The published figures

`tests/fixtures.py` encodes the worked example from Section 4 of the ideation
report. Those numbers are public, so `tests/test_balance.py` holds the engine to
them exactly. If one of those fails, either the engine is wrong or the report is.

| Quantity | Value |
|---|---|
| Attributable demand | 731,808 kWh |
| Billed | 888,000 kWh |
| Closure gap | 156,192 kWh (17.6%) |
| SEC vs benchmark | 1,480 vs 1,150 kWh/t, gamma 28.7% |
| Electricity / embodied | 646 / 7,248 tCO2e, an 8/92 split |
| Baseline | 7,894 tCO2e |

## Ranking

`leaks.Weights` puts half the weight on magnitude. That is deliberate: an early
version normalised all four terms and ranked a 144 tCO2e efficiency gap above a
7,248 tCO2e material hotspot. Magnitude and benchmark gap are unbounded and so
are min-max normalised against the facility; recoverability and actionability are
already fractions and are used directly. `ScoredLoss.components` exposes every
term, so any ranking can be taken apart.

## Layout

```
domain/   units.py      SI registry, dimension-safe arithmetic
          schema.py     the contract
          balance.py    F3  energy balance closure
          factors.py    F4  versioned, attributed emission factors
          sec.py        F4  specific energy consumption, benchmark gap
          routes.py     F5  waste hierarchy and property-based routing
          leaks.py      F5  four-class detection and composite ranking
tests/    fixtures.py + one module per domain module
```

125 tests, all offline, under a tenth of a second.

## Run

```bash
python -m venv ../.venv && ../.venv/bin/pip install -r requirements.txt
../.venv/bin/python -m pytest
```
