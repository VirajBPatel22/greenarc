"""Energy balance closure -- the primary diagnostic (feature F3).

Sum what the declared assets should draw, compare against what the meter
charged for, and report the difference. The residual is not an error term: it
is energy the enterprise pays for that no declared asset explains.

Implements Equation (1) of the report:

    E_attr = sum_i  P_i * h_i * lambda_i
    D_cl   = E_billed - E_attr
    rho    = D_cl / E_billed

Requires no instrumentation, which is the point.
"""

from __future__ import annotations

from dataclasses import dataclass

from .schema import BillingPeriod, Facility, Node, Role, Tier, weakest
from .units import Q, energy_from_rating


@dataclass(frozen=True)
class AssetDemand:
    node_id: str
    name: str
    energy: Q
    tier: Tier

    @property
    def kwh(self) -> float:
        return self.energy.as_("kWh")


@dataclass(frozen=True)
class Closure:
    attributable: Q
    billed: Q
    gap: Q
    rho: float
    tier: Tier
    per_asset: tuple[AssetDemand, ...]

    @property
    def attributable_kwh(self) -> float:
        return self.attributable.as_("kWh")

    @property
    def billed_kwh(self) -> float:
        return self.billed.as_("kWh")

    @property
    def gap_kwh(self) -> float:
        return self.gap.as_("kWh")

    @property
    def is_material(self) -> bool:
        """A residual worth putting in front of an operator.

        Five percent is within the combined tolerance of nameplate ratings and
        load-factor estimates; beyond that the gap is telling us something.
        """
        return self.rho > 0.05

    def gap_cost(self, tariff_inr_per_kwh: float) -> float:
        """What the unexplained energy costs per year, in rupees."""
        return self.gap_kwh * tariff_inr_per_kwh


def asset_demand(node: Node) -> AssetDemand:
    """Energy a single process unit should have drawn over the year."""
    if node.role is not Role.PROCESS:
        raise ValueError(f"node {node.id!r} is not a process unit")
    energy = energy_from_rating(
        rated_kw=node.rated_kw,
        hours=node.hours_per_year,
        load_factor=node.load_factor,
    )
    return AssetDemand(node.id, node.name, energy, node.tier)


def attributable_demand(facility: Facility) -> tuple[Q, tuple[AssetDemand, ...]]:
    """Total demand explained by declared process units, plus the breakdown.

    Auxiliary and lighting load is carried as a process node with a declared
    quantity rather than a rating, so it is picked up here too.
    """
    demands: list[AssetDemand] = []
    total = Q.of(0.0, "kWh")

    for node in facility.by_role(Role.PROCESS):
        if node.rated_kw is not None:
            d = asset_demand(node)
        elif node.quantity is not None:
            d = AssetDemand(
                node.id,
                node.name,
                Q.of(node.quantity.value, node.quantity.unit),
                node.quantity.tier,
            )
        else:                                   # pragma: no cover - schema blocks it
            raise ValueError(f"node {node.id!r} carries neither a rating nor a quantity")
        demands.append(d)
        total = total + d.energy

    return total, tuple(demands)


def billed_electricity(periods: list[BillingPeriod]) -> tuple[Q, Tier]:
    """Metered consumption across the supplied billing periods."""
    usable = [p for p in periods if p.electricity is not None]
    if not usable:
        raise ValueError("no billing period carries an electricity reading")

    total = Q.of(0.0, "kWh")
    for p in usable:
        m = p.electricity
        total = total + Q.of(m.value, m.unit)

    tier = weakest(*(p.electricity.tier for p in usable))
    return total, tier


def close(facility: Facility) -> Closure:
    """Reconcile declared assets against the meter."""
    attributable, per_asset = attributable_demand(facility)
    billed, billed_tier = billed_electricity(facility.billing)

    if billed.si <= 0:
        raise ValueError("billed electricity must be positive")

    gap = billed - attributable
    rho = gap.ratio_to(billed)

    tiers = [billed_tier, *(d.tier for d in per_asset)]
    return Closure(
        attributable=attributable,
        billed=billed,
        gap=gap,
        rho=rho,
        tier=weakest(*tiers),
        per_asset=per_asset,
    )
