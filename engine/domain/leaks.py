"""Loss detection and ranking (feature F5).

Four disjoint classes, each with an independent detection criterion, then one
composite score. Implements Section 7.3 and Equation (4) of the report:

    S = w1*E_hat + w2*gamma_hat + w3*r_hat + w4*a_hat,    sum(w) = 1

Magnitude and benchmark gap are unbounded, so they are min-max normalised
against the facility: a score is a statement about *this plant*, not an
absolute. Recoverability and actionability are already fractions and are used
directly. The weight vector and the per-term components are both exposed,
because a ranking nobody can inspect is a ranking nobody should trust.
"""

from __future__ import annotations

from dataclasses import dataclass, field

from . import routes
from .balance import Closure
from .factors import EmissionLine
from .schema import LossClass, Role, Tier, weakest
from .sec import SecResult
from .units import Q

# --------------------------------------------------------------------------
# defaults
#
# Recoverability is how much of the loss is technically retrievable.
# Actionability is how cheaply the enterprise can begin.
# Both are judgement, so both are constants that can be argued with rather than
# numbers buried in a formula.
# --------------------------------------------------------------------------

#: An unattributed load is worth walking the plant for: a clamp meter and an
#: afternoon. Cheap to act on, but until it is found we cannot say how much of
#: it is recoverable.
CLOSURE_RECOVERABILITY = 0.50
CLOSURE_ACTIONABILITY = 0.90

#: The gap to good practice is real but usually needs capital.
EFFICIENCY_RECOVERABILITY = 0.70
EFFICIENCY_ACTIONABILITY = 0.60

#: A direct hotspot is harder to act on than an efficiency gap, because reducing
#: it means changing what the plant buys or makes rather than how well it runs.
#: It is not, however, unrecoverable: a material hotspot almost always has a
#: substitution route, which is the largest single abatement in the worked
#: example of the report.
DIRECT_RECOVERABILITY = 0.45
DIRECT_ACTIONABILITY = 0.25

CIRCULARITY_ACTIONABILITY = 0.55

#: A source is a direct hotspot once it carries this share of total emissions.
DIRECT_SHARE_THRESHOLD = 0.15


@dataclass(frozen=True)
class Weights:
    """How the four terms of Equation (4) trade off.

    Magnitude carries half. A source responsible for most of the footprint has
    to rank first, whatever its other properties: presenting a 144 tCO2e
    efficiency gap above a 7,248 tCO2e material hotspot would be indefensible,
    and an early version of this module did exactly that.
    """

    magnitude: float = 0.50
    benchmark: float = 0.20
    recoverability: float = 0.20
    actionability: float = 0.10

    def __post_init__(self) -> None:
        total = (self.magnitude + self.benchmark
                 + self.recoverability + self.actionability)
        if abs(total - 1.0) > 1e-9:
            raise ValueError(f"weights must sum to 1, got {total}")
        for name in ("magnitude", "benchmark", "recoverability", "actionability"):
            if not 0.0 <= getattr(self, name) <= 1.0:
                raise ValueError(f"weight {name} must lie in [0, 1]")


DEFAULT_WEIGHTS = Weights()


@dataclass(frozen=True)
class Loss:
    """One detected inefficiency, with the numbers that produced it."""

    id: str
    loss_class: LossClass
    title: str
    detail: str
    magnitude: Q                 # tCO2e per annum attributable to this loss
    tier: Tier
    node_id: str | None = None
    benchmark_gap: float = 0.0   # gamma; zero where no benchmark applies
    recoverability: float = 0.0
    actionability: float = 0.0
    evidence: dict[str, float | str] = field(default_factory=dict)

    @property
    def t(self) -> float:
        return self.magnitude.as_("tCO2e")


@dataclass(frozen=True)
class ScoredLoss:
    loss: Loss
    score: float
    components: dict[str, float]     # normalised terms, so the score is inspectable

    @property
    def t(self) -> float:
        return self.loss.t


# --------------------------------------------------------------------------
# detectors
# --------------------------------------------------------------------------

def detect_closure(closure: Closure, grid_factor_key: str = "grid_electricity_in") -> Loss | None:
    """L4. Billed demand exceeds demand attributable to declared assets.

    Returns None when the residual is inside the combined tolerance of nameplate
    ratings and load-factor estimates: there is nothing to report.
    """
    if not closure.is_material:
        return None

    from .factors import emissions
    mag = emissions(closure.gap_kwh, "kWh", grid_factor_key)

    return Loss(
        id="L4-closure",
        loss_class=LossClass.CLOSURE,
        title="Unattributed electricity consumption",
        detail=(
            f"{closure.gap_kwh:,.0f} kWh per year, {closure.rho:.1%} of the bill, "
            "is not explained by any declared asset. Typically idle-running "
            "equipment, undeclared load, or machines operating well below "
            "rated efficiency."
        ),
        magnitude=mag,
        tier=closure.tier,
        recoverability=CLOSURE_RECOVERABILITY,
        actionability=CLOSURE_ACTIONABILITY,
        evidence={
            "billed_kwh": closure.billed_kwh,
            "attributable_kwh": closure.attributable_kwh,
            "gap_kwh": closure.gap_kwh,
            "rho": closure.rho,
        },
    )


def detect_efficiency(sec: SecResult,
                      grid_factor_key: str = "grid_electricity_in") -> Loss | None:
    """L2. Specific energy consumption above published good practice."""
    if sec.benchmark is None or not sec.exceeds_benchmark:
        return None

    from .factors import emissions
    recoverable = sec.recoverable_kwh or 0.0
    mag = emissions(recoverable, "kWh", grid_factor_key)

    return Loss(
        id="L2-sec",
        loss_class=LossClass.EFFICIENCY,
        title="Specific energy consumption above sector benchmark",
        detail=(
            f"{sec.sec:,.0f} {sec.unit} against good practice of "
            f"{sec.benchmark.good_practice:,.0f}, a gap of {sec.gamma:.1%}. "
            f"Closing it would recover about {recoverable:,.0f} kWh per year."
        ),
        magnitude=mag,
        tier=sec.tier,
        benchmark_gap=sec.gamma or 0.0,
        recoverability=EFFICIENCY_RECOVERABILITY,
        actionability=EFFICIENCY_ACTIONABILITY,
        evidence={
            "sec": sec.sec,
            "benchmark": sec.benchmark.good_practice,
            "gamma": sec.gamma or 0.0,
            "recoverable_kwh": recoverable,
            "citation": sec.benchmark.citation(),
        },
    )


def detect_direct(lines: list[EmissionLine],
                  threshold: float = DIRECT_SHARE_THRESHOLD) -> list[Loss]:
    """L1. Sources carrying a disproportionate share of total emissions."""
    from .factors import total as total_emissions

    grand = total_emissions(lines).as_("tCO2e")
    if grand <= 0:
        return []

    out: list[Loss] = []
    for ln in sorted(lines, key=lambda x: -x.t):
        share = ln.t / grand
        if share < threshold:
            continue
        out.append(Loss(
            id=f"L1-{ln.factor_key}",
            loss_class=LossClass.DIRECT,
            title=f"{ln.source} dominates the footprint",
            detail=(
                f"{ln.t:,.0f} tCO2e per year, {share:.0%} of the facility total, "
                f"from {ln.quantity:,.0f} {ln.quantity_unit}."
            ),
            magnitude=ln.emissions,
            tier=ln.tier,
            recoverability=DIRECT_RECOVERABILITY,
            actionability=DIRECT_ACTIONABILITY,
            evidence={
                "share": share,
                "quantity": ln.quantity,
                "unit": ln.quantity_unit,
                "factor_key": ln.factor_key,
                "citation": ln.citation,
            },
        ))
    return out


def detect_circularity(facility, displaced_factor_key: str | None = None) -> list[Loss]:
    """L3. Output streams discarded although a recovery route exists.

    Magnitude is the emissions embodied in the input the recovered stream would
    displace. Where a route recovers nothing that re-enters the boundary, the
    loss is still reported but carries no displaced-input magnitude.
    """
    from .factors import emissions, get

    out: list[Loss] = []
    for node in facility.by_role(Role.OUTPUT):
        if not routes.is_discarded(node):
            continue

        route = routes.best(node)
        if route is None:
            continue

        qty = node.quantity
        mag = Q.of(0.0, "kgCO2e")
        displaced = route.displaces or displaced_factor_key
        recovered = 0.0

        if qty is not None and displaced is not None:
            f = get(displaced)
            if f.consumes is qty.dimension:
                recovered = qty.value * route.recovery_fraction
                mag = emissions(recovered, qty.unit, displaced)

        out.append(Loss(
            id=f"L3-{node.id}",
            loss_class=LossClass.CIRCULARITY,
            title=f"{node.name} discarded despite an available route",
            detail=(
                f"Currently sent to {node.destination.value}. "
                f"{route.label} applies, recovering about "
                f"{route.recovery_fraction:.0%} of the stream"
                + (f" and displacing purchased {displaced.replace('_', ' ')}."
                   if displaced else ".")
            ),
            magnitude=mag,
            tier=qty.tier if qty is not None else node.tier,
            node_id=node.id,
            recoverability=route.recovery_fraction,
            actionability=CIRCULARITY_ACTIONABILITY,
            evidence={
                "destination": node.destination.value,
                "route": route.key,
                "route_tier": int(route.tier),
                "recovery_fraction": route.recovery_fraction,
                "recovered_quantity": recovered,
                "displaces": displaced or "",
            },
        ))
    return out


# --------------------------------------------------------------------------
# ranking
# --------------------------------------------------------------------------

def _normalise(values: list[float]) -> list[float]:
    """Min-max to [0, 1]. A flat series maps to 1: everything is equally top."""
    if not values:
        return []
    lo, hi = min(values), max(values)
    if hi - lo < 1e-12:
        return [1.0] * len(values)
    return [(v - lo) / (hi - lo) for v in values]


def rank(losses: list[Loss], weights: Weights = DEFAULT_WEIGHTS) -> list[ScoredLoss]:
    """Score and order losses. Ties break on magnitude, then on id for stability."""
    if not losses:
        return []

    # Magnitude and benchmark gap are unbounded, so they are normalised against
    # this facility. Recoverability and actionability are already fractions by
    # construction; re-normalising them would destroy their absolute meaning and
    # force whichever loss happens to be lowest to exactly zero.
    mag = _normalise([l.t for l in losses])
    ben = _normalise([l.benchmark_gap for l in losses])
    rec = [l.recoverability for l in losses]
    act = [l.actionability for l in losses]

    scored: list[ScoredLoss] = []
    for i, l in enumerate(losses):
        components = {
            "magnitude": mag[i],
            "benchmark": ben[i],
            "recoverability": rec[i],
            "actionability": act[i],
        }
        score = (weights.magnitude * mag[i]
                 + weights.benchmark * ben[i]
                 + weights.recoverability * rec[i]
                 + weights.actionability * act[i])
        scored.append(ScoredLoss(loss=l, score=score, components=components))

    return sorted(scored, key=lambda s: (-s.score, -s.t, s.loss.id))


@dataclass(frozen=True)
class LossReport:
    losses: tuple[ScoredLoss, ...]
    weights: Weights
    total: Q
    tier: Tier

    @property
    def total_t(self) -> float:
        return self.total.as_("tCO2e")

    def of_class(self, cls: LossClass) -> tuple[ScoredLoss, ...]:
        return tuple(s for s in self.losses if s.loss.loss_class is cls)

    @property
    def top(self) -> ScoredLoss | None:
        return self.losses[0] if self.losses else None


def assemble(losses: list[Loss], weights: Weights = DEFAULT_WEIGHTS) -> LossReport:
    """Rank a set of detected losses and summarise them.

    Magnitudes deliberately are **not** summed into a headline: an L1 hotspot and
    an L2 efficiency gap on the same equipment overlap, so adding them would
    double count. The total here is provided for scale only.
    """
    scored = rank(losses, weights)
    total = Q.of(0.0, "kgCO2e")
    for s in scored:
        total = total + s.loss.magnitude
    tier = weakest(*(s.loss.tier for s in scored)) if scored else Tier.ASSUMED
    return LossReport(losses=tuple(scored), weights=weights, total=total, tier=tier)
