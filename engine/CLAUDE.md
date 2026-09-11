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
          physics.py    F6  affinity law, sensible heat, cost scaling, payback
          interventions.py  F6 F7  catalogue, ceilings, costing
          macc.py       F8 F9  abatement cost, bundling, scheme eligibility
tests/    fixtures.py + one module per domain module
```

202 tests, all offline, in about a tenth of a second. The engine is complete.

## Two traps already hit here

**Dimension is not identity.** Steel, PET and aluminium are all a mass, so
matching a substitution route on dimension alone let a steel measure fire on an
aluminium ingot. `Node.factor_key` names what a material actually is; without it
no substitution is offered, because a route we cannot justify is not a route.

**Applicability must be narrow.** `holding_insulation` originally listed both
`FURNACE` and `HOLDING_FURNACE`, so a 30 percent standing-loss saving was
claimed against the melting furnace. Catalogue entries list only the classes the
relation genuinely describes.

## Bundling is not purely Equation (9)

Scheme thresholds are written against **energy**. A measure that abates a great
deal of carbon without saving a kilowatt-hour therefore contributes nothing to
qualifying, and selecting strictly against the threshold drops the largest
abatement in the facility on a technicality: in the worked example that is 94
percent of the available tonnage. Once the threshold is met the bundler adds any
remaining measure with negative cost of abatement, and `Bundle.threshold_subset`
records which measures actually established eligibility. Recommending that an
enterprise leave a self-financing measure on the table would be indefensible.

Two conditions are surfaced rather than hidden: measures acting on the same unit
may not be additive (leak repair reduces the load a drive would then act on), and
carbon-only measures are flagged as not counting toward eligibility.

## Known divergence from the report

The published bundle table lists the material measure at 94 t switched, giving
1,371 tCO2e. The engine targets a round 50 percent secondary charge share, which
switches 90 t and gives 1,312 tCO2e. Every other line matches, and total capital
matches exactly. The report table should be regenerated from the engine rather
than the parameter bent to fit a hand-computed figure.

## Run

```bash
python -m venv ../.venv && ../.venv/bin/pip install -r requirements.txt
../.venv/bin/python -m pytest
```
