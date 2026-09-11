"""Intervention catalogue and generation (features F6 and F7).

Stages 1 to 4 of the eight-stage procedure in Section 8.4 of the report:
applicability filter, quantify saving, technical ceiling, cost and payback.
Ranking, bundling and evidence binding live downstream.

The catalogue is **data**, not code. Adding a measure is a new entry, not a
release.

Stage 3 is the one that decides whether an engineer believes the output. "Use
recycled metal" is a slogan; the first question it provokes is how much can be
substituted before the castings fail specification. Every entry therefore
carries a ceiling and the constraint that sets it.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum

from . import physics, routes
from .factors import get as get_factor
from .schema import Facility, Node, NodeClass, Role, Tier, weakest
from .units import Q

#: Default industrial tariff, rupees per kilowatt-hour. Overridden per facility
#: when a bill carries an amount.
DEFAULT_TARIFF = 7.50


class Family(str, Enum):
    EQUIPMENT = "equipment"
    MATERIAL = "material"
    WASTE = "waste"


@dataclass(frozen=True)
class Measure:
    """One entry in the catalogue.

    `saving_fraction` is of the host node's annual energy, and already accounts
    for the duty cycle where the relation requires it.
    """

    key: str
    label: str
    family: Family
    applies_to: frozenset[NodeClass]
    relation: str                      # which formula produced the saving
    ceiling: str                       # the technical limit, in plain words
    constraints: tuple[str, ...]
    capex_base: float                  # rupees, at `capex_base_capacity`
    capex_base_capacity: float         # kW for equipment, tonnes per year otherwise
    life_years: int = 10
    opex_delta: float = 0.0            # rupees per year, positive is a cost
    saving_fraction: float | None = None
    precondition: str = ""
    note: str = ""


@dataclass(frozen=True)
class Opportunity:
    """A catalogue measure applied to a specific node, fully quantified."""

    key: str
    label: str
    family: Family
    node_id: str
    node_name: str
    energy_saved_kwh: float
    emissions_saved: Q
    capex: float
    opex_delta: float
    annual_saving: float               # rupees per year, net of opex
    payback_months: float
    life_years: int
    tier: Tier
    relation: str
    ceiling: str
    constraints: tuple[str, ...]
    evidence: dict[str, float | str] = field(default_factory=dict)

    @property
    def t(self) -> float:
        return self.emissions_saved.as_("tCO2e")

    @property
    def lakh(self) -> float:
        return self.annual_saving / 1e5

    @property
    def capex_lakh(self) -> float:
        return self.capex / 1e5

    @property
    def repays_within(self) -> bool:
        return self.payback_months <= self.life_years * 12


# --------------------------------------------------------------------------
# the catalogue
#
# Saving fractions are of the host node's annual energy. Each is traceable to a
# relation in physics.py or to a cited survey range; none is a bare assertion.
# --------------------------------------------------------------------------

#: Compressed-air surveys commonly report leakage above 20% against a
#: good-practice norm below 5%. Repairing to norm recovers the difference.
AIR_LEAKAGE_TYPICAL = 0.27
AIR_LEAKAGE_TARGET = 0.05

#: Share of compressor running hours spent throttled, and the flow ratio while
#: throttled. Speed control only saves during those hours.
COMPRESSOR_PART_LOAD_HOURS = 0.50
COMPRESSOR_PART_LOAD_FLOW = 0.80

#: Charge pre-heating from flue gas typically returns 5 to 10 percent of
#: melting energy.
CHARGE_PREHEAT_SAVING = 0.078

#: Holding furnaces left uninsulated and held through idle periods lose a large
#: share of their input. Insulation together with schedule discipline recovers
#: most of it.
HOLDING_INSULATION_SAVING = 0.30


CATALOGUE: tuple[Measure, ...] = (
    Measure(
        key="air_leak_repair",
        label="Compressed-air leak survey and repair",
        family=Family.EQUIPMENT,
        applies_to=frozenset({NodeClass.COMPRESSOR}),
        relation="leakage survey: recoverable share is typical leakage less the good-practice norm",
        ceiling="Leakage cannot be driven below about 5 percent in a working plant",
        constraints=(
            "Requires an ultrasonic survey and a repair round",
            "Recurs: leakage returns within 12 to 18 months without a standing programme",
        ),
        saving_fraction=AIR_LEAKAGE_TYPICAL - AIR_LEAKAGE_TARGET,
        capex_base=85_000, capex_base_capacity=37.0, life_years=3,
        opex_delta=0.0,
        precondition="Compressed-air system with no recent leak survey",
        note="Shortest payback of the equipment measures, and needs no plant shutdown.",
    ),
    Measure(
        key="compressor_vsd",
        label="Variable-speed drive on the compressor",
        family=Family.EQUIPMENT,
        applies_to=frozenset({NodeClass.COMPRESSOR, NodeClass.PUMP, NodeClass.MOTOR}),
        relation="affinity laws, Equation (5), averaged over the part-load duty cycle",
        ceiling="Saves only during throttled hours; a machine at constant full load gains nothing",
        constraints=(
            "Requires part-load operation over a meaningful share of hours",
            "Motor must be drive-rated or replaced",
            "Harmonic mitigation may be required on a weak supply",
        ),
        saving_fraction=physics.part_load_saving(
            COMPRESSOR_PART_LOAD_FLOW, COMPRESSOR_PART_LOAD_HOURS),
        capex_base=250_000, capex_base_capacity=37.0, life_years=12,
        precondition="Part-load operation exceeding 30 percent of running hours",
    ),
    Measure(
        key="holding_insulation",
        label="Holding-furnace insulation and schedule discipline",
        family=Family.EQUIPMENT,
        applies_to=frozenset({NodeClass.HOLDING_FURNACE}),
        relation="standing-loss reduction: insulation upgrade plus elimination of idle holding",
        ceiling="Standing losses cannot be removed entirely; refractory and access openings remain",
        constraints=(
            "Requires a shutdown window for the insulation work",
            "Schedule discipline must be sustained or the saving decays",
        ),
        saving_fraction=HOLDING_INSULATION_SAVING,
        capex_base=180_000, capex_base_capacity=60.0, life_years=8,
        precondition="Holding furnace held through idle periods",
    ),
    Measure(
        key="charge_preheat",
        label="Flue-gas heat recovery to charge pre-heating",
        family=Family.EQUIPMENT,
        applies_to=frozenset({NodeClass.FURNACE}),
        relation="sensible heat recovery, Q = m_dot cp dT epsilon, returned to the charge",
        ceiling="Bounded by available flue temperature and by the moisture the charge will tolerate",
        constraints=(
            "Requires flue temperature above 200 C",
            "Charge handling must be reconfigured around the pre-heater",
            "Not applicable where the charge is wet or oily",
        ),
        saving_fraction=CHARGE_PREHEAT_SAVING,
        capex_base=620_000, capex_base_capacity=300.0, life_years=12,
        opex_delta=18_000,
        precondition="Furnace venting flue gas above 200 C",
    ),
)


@dataclass(frozen=True)
class Substitution:
    """A material substitution route, with the ceiling that bounds it."""

    key: str
    label: str
    from_factor: str
    to_factor: str
    max_share: float                  # technical ceiling on secondary content
    price_delta_per_t: float          # rupees; negative means the substitute is cheaper
    capex: float
    capex_note: str
    ceiling: str
    constraints: tuple[str, ...]
    life_years: int = 10


SUBSTITUTIONS: tuple[Substitution, ...] = (
    Substitution(
        key="secondary_aluminium",
        label="Raise secondary aluminium charge share",
        from_factor="aluminium_primary",
        to_factor="aluminium_secondary",
        max_share=0.60,
        price_delta_per_t=-18_000,
        capex=350_000,
        capex_note="Charge preparation and a spectrometer for incoming quality control",
        ceiling="Up to about 60 percent secondary content for non-structural castings; "
                "above that alloy impurity limits bind",
        constraints=(
            "Incoming scrap must be graded and analysed",
            "Alloy specification must tolerate the resulting impurity profile",
            "Not applicable to structural or pressure-rated castings",
        ),
    ),
    Substitution(
        key="secondary_steel",
        label="Raise scrap share in the steel charge",
        from_factor="steel_primary",
        to_factor="steel_secondary",
        max_share=0.70,
        price_delta_per_t=-9_000,
        capex=400_000,
        capex_note="Scrap segregation and analysis",
        ceiling="Bounded by residual copper and tin tolerance for the grade",
        constraints=("Residual element limits must be met for the grade",),
    ),
    Substitution(
        key="recycled_pet",
        label="Substitute recycled PET for virgin resin",
        from_factor="pet_virgin",
        to_factor="pet_recycled",
        max_share=0.50,
        price_delta_per_t=-12_000,
        capex=150_000,
        capex_note="Drying and intake handling",
        ceiling="Food-contact and clarity requirements bound recycled content",
        constraints=("Not applicable where food-contact approval is required",),
    ),
)

#: First-phase target for secondary charge share. Deliberately well inside the
#: technical ceiling: a plant does not move to the limit in one step, and a
#: recommendation it cannot act on this year is not a recommendation.
DEFAULT_TARGET_SECONDARY_SHARE = 0.50


# --------------------------------------------------------------------------
# generation
# --------------------------------------------------------------------------

def _node_energy_kwh(node: Node) -> float:
    if node.rated_kw is not None:
        return node.rated_kw * node.hours_per_year * node.load_factor
    if node.quantity is not None and node.quantity.dimension.value == "energy":
        return Q.of(node.quantity.value, node.quantity.unit).as_("kWh")
    return 0.0


def for_node(node: Node, tariff: float = DEFAULT_TARIFF,
             grid_factor_key: str = "grid_electricity_in") -> list[Opportunity]:
    """Equipment measures admissible on one process unit."""
    from .factors import emissions

    if node.role is not Role.PROCESS:
        return []

    base_kwh = _node_energy_kwh(node)
    if base_kwh <= 0:
        return []

    out: list[Opportunity] = []
    for m in CATALOGUE:
        if node.node_class not in m.applies_to:      # stage 1
            continue
        if m.saving_fraction is None:
            continue

        saved_kwh = base_kwh * m.saving_fraction     # stage 2, bounded by stage 3
        saved_co2 = emissions(saved_kwh, "kWh", grid_factor_key)

        capacity = node.rated_kw or m.capex_base_capacity
        capex = physics.scale_capex(m.capex_base, m.capex_base_capacity, capacity)
        annual = saved_kwh * tariff - m.opex_delta   # stage 4

        out.append(Opportunity(
            key=m.key, label=m.label, family=m.family,
            node_id=node.id, node_name=node.name,
            energy_saved_kwh=saved_kwh, emissions_saved=saved_co2,
            capex=capex, opex_delta=m.opex_delta, annual_saving=annual,
            payback_months=physics.payback_months(capex, annual),
            life_years=m.life_years, tier=node.tier,
            relation=m.relation, ceiling=m.ceiling, constraints=m.constraints,
            evidence={
                "base_kwh": base_kwh,
                "saving_fraction": m.saving_fraction,
                "tariff": tariff,
                "capex_scaled_from": m.capex_base,
                "capacity_kw": capacity,
            },
        ))
    return out


def substitution_for(node: Node, sub: Substitution,
                     melted_total_t: float | None = None,
                     target_share: float = DEFAULT_TARGET_SECONDARY_SHARE,
                     ) -> Opportunity | None:
    """Material substitution on a purchased input.

    Implements Equation (6). The quantity switched is bounded twice: by the
    technical ceiling on secondary content, and by the first-phase target.
    """
    from .factors import emissions

    if node.role is not Role.INPUT or node.quantity is None:
        return None

    primary_t = Q.of(node.quantity.value, node.quantity.unit).as_("t")
    if primary_t <= 0:
        return None

    total_t = melted_total_t or primary_t
    current_secondary_share = max(0.0, 1.0 - primary_t / total_t)

    ceiling = min(target_share, sub.max_share)               # stage 3
    if ceiling <= current_secondary_share:
        return None                                           # nothing to gain

    switched_t = (ceiling - current_secondary_share) * total_t
    switched_t = min(switched_t, primary_t)

    ef_from = get_factor(sub.from_factor)
    ef_to = get_factor(sub.to_factor)
    saved = (emissions(switched_t, "t", sub.from_factor)
             - emissions(switched_t, "t", sub.to_factor))     # stage 2

    annual = -sub.price_delta_per_t * switched_t              # stage 4
    return Opportunity(
        key=sub.key, label=sub.label, family=Family.MATERIAL,
        node_id=node.id, node_name=node.name,
        energy_saved_kwh=0.0, emissions_saved=saved,
        capex=sub.capex, opex_delta=0.0, annual_saving=annual,
        payback_months=physics.payback_months(sub.capex, annual),
        life_years=sub.life_years, tier=node.quantity.tier,
        relation="material substitution, Equation (6)",
        ceiling=sub.ceiling, constraints=sub.constraints,
        evidence={
            "switched_t": switched_t,
            "current_secondary_share": current_secondary_share,
            "target_share": ceiling,
            "technical_ceiling": sub.max_share,
            "ef_from": ef_from.value,
            "ef_to": ef_to.value,
            "price_delta_per_t": sub.price_delta_per_t,
            "capex_note": sub.capex_note,
        },
    )


def waste_for(node: Node, tariff: float = DEFAULT_TARIFF) -> list[Opportunity]:
    """Valorisation of a discarded output stream, via the best admissible route."""
    from .factors import emissions, get

    if node.role is not Role.OUTPUT or not routes.is_discarded(node):
        return []
    route = routes.best(node)
    if route is None or node.quantity is None or route.displaces is None:
        return []

    f = get(route.displaces)
    if f.consumes is not node.quantity.dimension:
        return []

    recovered = node.quantity.value * route.recovery_fraction
    saved = emissions(recovered, node.quantity.unit, route.displaces)

    # Value of the displaced purchase. Energy carriers are valued at tariff;
    # material displacement is left to the substitution path, which knows prices.
    annual = 0.0
    if node.quantity.dimension.value == "energy":
        annual = Q.of(recovered, node.quantity.unit).as_("kWh") * tariff

    capex = 450_000.0
    return [Opportunity(
        key=f"waste_{route.key}", label=route.label, family=Family.WASTE,
        node_id=node.id, node_name=node.name,
        energy_saved_kwh=0.0, emissions_saved=saved,
        capex=capex, opex_delta=0.0, annual_saving=annual,
        payback_months=physics.payback_months(capex, annual),
        life_years=10, tier=node.quantity.tier,
        relation="waste valorisation, Equation (7): avoided disposal plus displaced input",
        ceiling=f"Route recovers about {route.recovery_fraction:.0%} of the stream",
        constraints=(route.note,) if route.note else (),
        evidence={
            "route": route.key,
            "route_tier": int(route.tier),
            "recovery_fraction": route.recovery_fraction,
            "recovered": recovered,
            "displaces": route.displaces,
        },
    )]


def generate(facility: Facility, tariff: float = DEFAULT_TARIFF,
             melted_total_t: float | None = None) -> list[Opportunity]:
    """All admissible measures for a facility, unranked.

    Measures on the same node may overlap: repairing air leaks reduces the base
    a speed drive would then act on. `Opportunity.node_id` is carried so a
    bundler can detect that rather than silently double counting.
    """
    out: list[Opportunity] = []
    for node in facility.by_role(Role.PROCESS):
        out.extend(for_node(node, tariff))
    for node in facility.by_role(Role.OUTPUT):
        out.extend(waste_for(node, tariff))
    for node in facility.by_role(Role.INPUT):
        if node.quantity is None or node.factor_key is None:
            # Without a declared factor key we cannot say what the material is,
            # and a substitution route we cannot justify is not offered.
            continue
        for sub in SUBSTITUTIONS:
            if sub.from_factor != node.factor_key:
                continue
            if (opp := substitution_for(node, sub, melted_total_t)) is not None:
                out.append(opp)
    return out
