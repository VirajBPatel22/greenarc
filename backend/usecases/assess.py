"""The assessment document for one facility state.

Block 1 (Krushna): lift `tools/make_fixture.py::build()` here unchanged, with
the three fixture constants — `casting_unit()`, `TARIFF_INR_PER_KWH`,
`MELTED_TOTAL_T` — turned into parameters. Then `make_fixture.py` imports
this. One implementation, two callers, and
tests/test_assess_matches_fixture.py asserts they agree key for key.

The response adds two keys the fixture does not have, `id` and `createdAt`,
at the router — not here. This function is pure.
"""
from __future__ import annotations

from domain.schema import Facility


def build(facility: Facility, tariff: float, melted_total_t: float | None) -> dict:
    raise NotImplementedError("Block 1: lift tools/make_fixture.py::build()")
