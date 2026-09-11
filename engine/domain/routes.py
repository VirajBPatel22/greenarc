"""Waste routing — the hierarchy, and what a stream qualifies for.

Implements Table 13 and Figure 12 of the report. Streams are routed by their
measured or declared **properties**, never by their name: two streams both
called "waste heat" at 90 C and 300 C have nothing in common.

Used twice. Loss detection asks whether any route exists for a discarded stream
(an L3 circularity loss). Intervention generation asks which route, and what it
would recover.
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum

from .schema import Destination, Node, NodeClass


class Tier(IntEnum):
    """The waste hierarchy. Lower is better; a stream takes the best it qualifies for."""

    PREVENTION = 1
    REUSE = 2
    RECYCLING = 3
    RECOVERY = 4
    TREATMENT = 5
    DISPOSAL = 6


#: Destinations that mean the value in a stream is currently being thrown away.
DISCARDED: frozenset[Destination] = frozenset({
    Destination.LANDFILL,
    Destination.DRAIN,
    Destination.FLARE,
    Destination.VENTED,
})


@dataclass(frozen=True)
class Route:
    key: str
    label: str
    tier: Tier
    applies_to: frozenset[NodeClass]
    #: Inclusive temperature window, for heat streams. None means unconstrained.
    temperature_c: tuple[float, float] | None = None
    max_contamination: str | None = None        # "low" | "medium" | "high"
    min_moisture_pct: float | None = None
    #: Fraction of the stream's content a competent installation recovers.
    recovery_fraction: float = 0.0
    #: What the recovered stream displaces, if anything.
    displaces: str | None = None                # a factor key
    note: str = ""


_CONTAMINATION_ORDER = {"low": 0, "medium": 1, "high": 2}

ROUTES: tuple[Route, ...] = (
    Route(
        key="economiser", label="Economiser on the flue path",
        tier=Tier.RECOVERY, applies_to=frozenset({NodeClass.FLUE_GAS, NodeClass.WASTE_HEAT}),
        temperature_c=(150.0, 400.0), recovery_fraction=0.55, displaces="natural_gas",
        note="Feedwater preheat from flue gas.",
    ),
    Route(
        key="air_preheater", label="Combustion air pre-heater",
        tier=Tier.RECOVERY, applies_to=frozenset({NodeClass.FLUE_GAS, NodeClass.WASTE_HEAT}),
        temperature_c=(150.0, 400.0), recovery_fraction=0.45, displaces="natural_gas",
    ),
    Route(
        key="charge_preheat", label="Charge pre-heating from flue gas",
        tier=Tier.RECOVERY, applies_to=frozenset({NodeClass.FLUE_GAS}),
        temperature_c=(200.0, 800.0), recovery_fraction=0.35, displaces="grid_electricity_in",
        note="Raises incoming metal temperature, reducing melting energy.",
    ),
    Route(
        key="absorption_chiller", label="Absorption chiller",
        tier=Tier.RECOVERY, applies_to=frozenset({NodeClass.WASTE_HEAT}),
        temperature_c=(150.0, 400.0), recovery_fraction=0.30, displaces="grid_electricity_in",
    ),
    Route(
        key="orc", label="Organic Rankine cycle",
        tier=Tier.RECOVERY, applies_to=frozenset({NodeClass.WASTE_HEAT}),
        temperature_c=(180.0, 400.0), recovery_fraction=0.18, displaces="grid_electricity_in",
        note="Low conversion efficiency; viable only at steady high flow.",
    ),
    Route(
        key="water_preheat", label="Process and feedwater pre-heating",
        tier=Tier.RECOVERY, applies_to=frozenset({NodeClass.WASTE_HEAT, NodeClass.EFFLUENT}),
        temperature_c=(40.0, 150.0), recovery_fraction=0.50, displaces="natural_gas",
    ),
    Route(
        key="inhouse_remelt", label="In-house remelt of returns",
        tier=Tier.RECYCLING, applies_to=frozenset({NodeClass.SOLID_WASTE}),
        max_contamination="low", recovery_fraction=0.85, displaces="aluminium_primary",
        note="Closed loop: the recovered stream re-enters as charge.",
    ),
    Route(
        key="external_secondary", label="External secondary recovery",
        tier=Tier.RECYCLING, applies_to=frozenset({NodeClass.SOLID_WASTE}),
        max_contamination="high", recovery_fraction=0.60, displaces=None,
        note="Sold to a secondary processor; the credit sits outside the boundary.",
    ),
    Route(
        key="reprocess_feedstock", label="Reprocessing as own feedstock",
        tier=Tier.REUSE, applies_to=frozenset({NodeClass.SOLID_WASTE}),
        max_contamination="low", recovery_fraction=0.90, displaces="aluminium_primary",
        note="Rejects within specification tolerance, returned directly.",
    ),
    Route(
        key="anaerobic_digestion", label="Anaerobic digestion",
        tier=Tier.RECOVERY, applies_to=frozenset({NodeClass.SOLID_WASTE}),
        min_moisture_pct=0.50, recovery_fraction=0.40, displaces="natural_gas",
    ),
)


def _contamination_ok(route: Route, node: Node) -> bool:
    if route.max_contamination is None:
        return True
    if node.contamination is None:
        return False        # a contamination limit cannot be met by an unknown
    return (_CONTAMINATION_ORDER[node.contamination]
            <= _CONTAMINATION_ORDER[route.max_contamination])


def _temperature_ok(route: Route, node: Node) -> bool:
    if route.temperature_c is None:
        return True
    if node.temperature_c is None:
        return False
    lo, hi = route.temperature_c
    return lo <= node.temperature_c <= hi


def _moisture_ok(route: Route, node: Node) -> bool:
    if route.min_moisture_pct is None:
        return True
    if node.moisture_pct is None:
        return False
    return node.moisture_pct >= route.min_moisture_pct


def eligible(node: Node) -> tuple[Route, ...]:
    """Routes this stream qualifies for, best tier first.

    Eligibility is decided on declared properties. A stream with no properties
    declared qualifies only for routes that impose no property constraint, which
    is the honest answer: we cannot claim a route we cannot justify.
    """
    matches = [
        r for r in ROUTES
        if node.node_class in r.applies_to
        and _temperature_ok(r, node)
        and _contamination_ok(r, node)
        and _moisture_ok(r, node)
    ]
    return tuple(sorted(matches, key=lambda r: (r.tier, -r.recovery_fraction)))


def best(node: Node) -> Route | None:
    """The highest-value admissible route, or None."""
    routes = eligible(node)
    return routes[0] if routes else None


def is_discarded(node: Node) -> bool:
    """Is this output stream's value currently being thrown away?"""
    return node.destination in DISCARDED


def closes_a_loop(route: Route) -> bool:
    """Does taking this route displace a purchased input?

    This is what separates a circular measure from a housekeeping one, and it is
    the larger of the two terms in Equation (7) of the report.
    """
    return route.displaces is not None
