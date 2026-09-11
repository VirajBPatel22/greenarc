"""Marginal abatement cost and threshold bundling (features F8 and F9).

Implements Equations (8) and (9) of the report.

    MAC = (C_cap * CRF(r, n) + dC_op) / dE

Ranking by tonnage buries the cheap measures behind the large ones. Ranking by
cost of abatement puts them first, which is the order a business with limited
capital can actually proceed in. A measure with negative MAC saves more in
operating expenditure than it consumes in capital.

Bundling then selects from the cheap end until the saving clears the minimum a
support scheme requires, and reports which schemes the result qualifies for.
"""

from __future__ import annotations

import math
from dataclasses import dataclass, field
from enum import Enum

from .interventions import Family, Opportunity
from .physics import capital_recovery_factor
from .schema import Tier, weakest
from .units import Q

#: Discount rate used to annualise capital. A small enterprise borrowing at
#: commercial rates sits near this; schemes that subsidise interest lower it,
#: which is itself a reason to report scheme eligibility alongside the curve.
DEFAULT_DISCOUNT_RATE = 0.10


class Basis(str, Enum):
    """What a scheme measures its threshold against."""

    ENERGY = "energy"
    EMISSIONS = "emissions"


class Strategy(str, Enum):
    CHEAPEST_FIRST = "cheapest_first"     # least cost of abatement first
    FEWEST_MEASURES = "fewest_measures"   # largest saving first


# --------------------------------------------------------------------------
# schemes
# --------------------------------------------------------------------------

@dataclass(frozen=True)
class Scheme:
    key: str
    name: str
    authority: str
    min_saving_fraction: float
    basis: Basis
    support_rate: float            # fraction of capital supported
    max_support: float             # rupees
    min_capex: float = 0.0
    max_capex: float = math.inf
    requires: tuple[str, ...] = ()
    note: str = ""

    def supports(self, capex: float) -> float:
        """Capital support this scheme would contribute."""
        if not self.min_capex <= capex <= self.max_capex:
            return 0.0
        return min(capex * self.support_rate, self.max_support)


SCHEMES: tuple[Scheme, ...] = (
    Scheme(
        key="adeetie",
        name="Assistance in Deploying Energy Efficient Technologies in "
             "Industries and Establishments",
        authority="Ministry of Power and Bureau of Energy Efficiency",
        min_saving_fraction=0.10, basis=Basis.ENERGY,
        support_rate=0.75, max_support=1.5e7,
        min_capex=1e6, max_capex=1.5e8,
        requires=(
            "Udyam registration",
            "Investment-grade energy audit and a project report a lender will accept",
            "Demonstrated saving of at least 10 percent, sustained",
        ),
        note="Interest subvention of 5 percent for micro and small enterprises, "
             "3 percent for medium. The audit-derived project report is "
             "reimbursed separately.",
    ),
    Scheme(
        key="gujarat_aatmanirbhar",
        name="Aatmanirbhar Gujarat Scheme for MSMEs: assistance for saving in "
             "consumption of energy and water",
        authority="Industries and Mines Department, Government of Gujarat",
        min_saving_fraction=0.10, basis=Basis.ENERGY,
        support_rate=0.25, max_support=2e6,
        requires=(
            "Energy audit by an approved consultant",
            "Reduction of at least 10 percent in consumption",
        ),
        note="Also reimburses 75 percent of the audit cost, capped at 50,000 rupees.",
    ),
    Scheme(
        key="sidbi_4e",
        name="SIDBI End-to-End Energy Efficiency",
        authority="Small Industries Development Bank of India",
        min_saving_fraction=0.0, basis=Basis.ENERGY,
        support_rate=0.0, max_support=0.0,
        min_capex=1e6, max_capex=5e7,
        requires=("Bankable detailed project report",),
        note="Debt rather than a grant: finance at a concessional rate, "
             "including the walk-through and detailed audit.",
    ),
)


# --------------------------------------------------------------------------
# the curve
# --------------------------------------------------------------------------

@dataclass(frozen=True)
class Entry:
    """One measure placed on the abatement cost curve."""

    opportunity: Opportunity
    mac: float                  # rupees per tCO2e abated
    annualised_capex: float
    cumulative_abatement: float  # tCO2e, running total in curve order

    @property
    def t(self) -> float:
        return self.opportunity.t

    @property
    def pays_for_itself(self) -> bool:
        return self.mac < 0


def marginal_abatement_cost(o: Opportunity,
                            rate: float = DEFAULT_DISCOUNT_RATE) -> tuple[float, float]:
    """Cost per tonne abated, and the annualised capital behind it.

    The operating term is the negative of the annual saving: a measure that
    reduces the electricity bill reduces operating cost.
    """
    if o.t <= 0:
        return math.inf, 0.0
    annualised = o.capex * capital_recovery_factor(rate, o.life_years)
    return (annualised - o.annual_saving) / o.t, annualised


def curve(opportunities: list[Opportunity],
          rate: float = DEFAULT_DISCOUNT_RATE) -> list[Entry]:
    """Order measures by cost of abatement, cheapest first, with a running total."""
    priced = []
    for o in opportunities:
        mac, annualised = marginal_abatement_cost(o, rate)
        priced.append((mac, annualised, o))

    # Ties break on larger abatement, then on key, so the order is stable.
    priced.sort(key=lambda p: (p[0], -p[2].t, p[2].key))

    out: list[Entry] = []
    running = 0.0
    for mac, annualised, o in priced:
        running += o.t
        out.append(Entry(opportunity=o, mac=mac, annualised_capex=annualised,
                         cumulative_abatement=running))
    return out


# --------------------------------------------------------------------------
# bundling
# --------------------------------------------------------------------------

@dataclass(frozen=True)
class Bundle:
    entries: tuple[Entry, ...]
    #: The subset that established scheme eligibility. Support thresholds are
    #: written against energy, so a measure that abates carbon without saving
    #: kilowatt-hours contributes nothing to qualifying, however large it is.
    threshold_subset: tuple[Entry, ...]
    baseline_energy_kwh: float
    baseline_emissions_t: float
    strategy: Strategy
    threshold: float
    tier: Tier
    warnings: tuple[str, ...] = ()
    eligible: tuple[Scheme, ...] = ()
    ineligible: tuple[tuple[Scheme, str], ...] = ()
    _support: dict[str, float] = field(default_factory=dict)

    @property
    def energy_saved_kwh(self) -> float:
        """Energy saved by the subset that qualifies the bundle for support."""
        return sum(e.opportunity.energy_saved_kwh for e in self.threshold_subset)

    @property
    def abatement_t(self) -> float:
        return sum(e.t for e in self.entries)

    @property
    def capex(self) -> float:
        return sum(e.opportunity.capex for e in self.entries)

    @property
    def annual_saving(self) -> float:
        return sum(e.opportunity.annual_saving for e in self.entries)

    @property
    def energy_saving_fraction(self) -> float:
        if self.baseline_energy_kwh <= 0:
            return 0.0
        return self.energy_saved_kwh / self.baseline_energy_kwh

    @property
    def emissions_saving_fraction(self) -> float:
        if self.baseline_emissions_t <= 0:
            return 0.0
        return self.abatement_t / self.baseline_emissions_t

    @property
    def clears_threshold(self) -> bool:
        return self.energy_saving_fraction >= self.threshold

    @property
    def payback_months(self) -> float:
        from .physics import payback_months as pb
        return pb(self.capex, self.annual_saving)

    def support_from(self, scheme_key: str) -> float:
        return self._support.get(scheme_key, 0.0)

    @property
    def net_capex(self) -> float:
        """Capital after the best single scheme's support.

        Schemes are not assumed to stack: that is a question for the
        administrator, not for this model.
        """
        best = max(self._support.values(), default=0.0)
        return self.capex - best


def _overlap_warnings(entries: list[Entry]) -> list[str]:
    """Measures sharing a node may not be additive.

    Repairing compressed-air leaks reduces the load a speed drive would then act
    on, so claiming both savings in full overstates the result. The engine
    surfaces this rather than silently double counting; resolving it needs a
    sequenced calculation, which is a later piece of work.
    """
    seen: dict[str, list[str]] = {}
    for e in entries:
        seen.setdefault(e.opportunity.node_id, []).append(e.opportunity.label)
    return [
        f"{len(labels)} measures act on the same unit "
        f"({', '.join(labels)}); savings may not be fully additive"
        for labels in seen.values() if len(labels) > 1
    ]


def bundle(opportunities: list[Opportunity],
           baseline_energy_kwh: float,
           baseline_emissions_t: float,
           threshold: float = 0.10,
           strategy: Strategy = Strategy.CHEAPEST_FIRST,
           rate: float = DEFAULT_DISCOUNT_RATE,
           include_all_profitable: bool = True) -> Bundle:
    """Select measures to clear `threshold`, then add anything else that pays.

    Implements Equation (9), with one deliberate extension. Scheme thresholds
    are written against **energy**, so a measure that abates a great deal of
    carbon without saving a kilowatt-hour contributes nothing to qualifying.
    Selecting only against the threshold would therefore drop the largest
    abatement in the facility on a technicality. Once the threshold is met, any
    remaining measure with negative cost of abatement is added: recommending
    that an enterprise leave a self-financing measure on the table would be
    indefensible.

    `CHEAPEST_FIRST` works from the cheap end of the curve, the order a
    capital-constrained enterprise can follow. `FEWEST_MEASURES` minimises how
    many measures are needed, which is the literal reading of the equation and
    is useful where each measure carries a fixed administrative cost.
    """
    if not 0.0 <= threshold <= 1.0:
        raise ValueError("threshold must lie in [0, 1]")

    entries = curve(opportunities, rate)
    if strategy is Strategy.FEWEST_MEASURES:
        entries = sorted(entries, key=lambda e: (-e.opportunity.energy_saved_kwh,
                                                 e.mac, e.opportunity.key))

    target = threshold * baseline_energy_kwh
    qualifying: list[Entry] = []
    accumulated = 0.0

    for e in entries:
        if accumulated >= target:
            break
        qualifying.append(e)
        accumulated += e.opportunity.energy_saved_kwh

    chosen = list(qualifying)
    if include_all_profitable:
        picked = {id(e.opportunity) for e in qualifying}
        chosen += [e for e in entries
                   if id(e.opportunity) not in picked and e.pays_for_itself]

    # Re-price in curve order so the cumulative totals read correctly.
    ordered = curve([e.opportunity for e in chosen], rate)
    subset = curve([e.opportunity for e in qualifying], rate)

    tier = (weakest(*(e.opportunity.tier for e in ordered))
            if ordered else Tier.ASSUMED)
    warnings = list(_overlap_warnings(ordered))

    carbon_only = [e for e in ordered if e.opportunity.energy_saved_kwh <= 0]
    if carbon_only:
        share = sum(e.t for e in carbon_only) / max(sum(e.t for e in ordered), 1e-9)
        warnings.append(
            f"{len(carbon_only)} measure(s) carrying {share:.0%} of the abatement "
            "save no energy, so they do not count toward scheme eligibility"
        )

    b = Bundle(
        entries=tuple(ordered),
        threshold_subset=tuple(subset),
        baseline_energy_kwh=baseline_energy_kwh,
        baseline_emissions_t=baseline_emissions_t,
        strategy=strategy,
        threshold=threshold,
        tier=tier,
        warnings=tuple(warnings),
    )
    return _attach_eligibility(b)


def _attach_eligibility(b: Bundle) -> Bundle:
    eligible: list[Scheme] = []
    ineligible: list[tuple[Scheme, str]] = []
    support: dict[str, float] = {}

    for s in SCHEMES:
        achieved = (b.energy_saving_fraction if s.basis is Basis.ENERGY
                    else b.emissions_saving_fraction)
        if achieved < s.min_saving_fraction:
            ineligible.append((
                s, f"saving of {achieved:.1%} is below the "
                   f"{s.min_saving_fraction:.0%} the scheme requires"))
            continue
        if b.capex < s.min_capex:
            ineligible.append((
                s, f"capital of {b.capex/1e5:.2f} lakh is below the "
                   f"{s.min_capex/1e5:.0f} lakh floor"))
            continue
        if b.capex > s.max_capex:
            ineligible.append((s, "capital exceeds the scheme ceiling"))
            continue
        eligible.append(s)
        support[s.key] = s.supports(b.capex)

    return Bundle(
        entries=b.entries,
        threshold_subset=b.threshold_subset,
        baseline_energy_kwh=b.baseline_energy_kwh,
        baseline_emissions_t=b.baseline_emissions_t,
        strategy=b.strategy,
        threshold=b.threshold,
        tier=b.tier,
        warnings=b.warnings,
        eligible=tuple(eligible),
        ineligible=tuple(ineligible),
        _support=support,
    )
