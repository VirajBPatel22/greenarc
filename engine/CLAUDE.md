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

## Layout

```
domain/      units.py schema.py balance.py     <- pure, no I/O
tests/       fixtures.py test_units.py test_balance.py
```

## Run

```bash
python -m venv ../.venv && ../.venv/bin/pip install -r requirements.txt
../.venv/bin/python -m pytest
```
