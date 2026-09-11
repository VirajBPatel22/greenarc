"""The process-graph contract.

This module is the single source of truth shared by the graph editor, the
engine, the report generator and the evidence layer. Change it deliberately.

Mirrors Section 7.2 of the report: V = V_in u V_proc u V_out, with every edge
carrying (kind, quantity, unit).
"""

from __future__ import annotations

from enum import Enum
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

from .units import Dimension, dimension_of


# --------------------------------------------------------------------------
# provenance
# --------------------------------------------------------------------------

class Tier(str, Enum):
    """Where a value came from, which fixes the band reported beside it."""

    DOCUMENTED = "T1"   # bill, invoice, nameplate            +/- 5%
    DERIVED = "T2"      # computed from documented inputs     +/- 15%
    ASSUMED = "T3"      # sector default or conversation      wide
    MEASURED = "T4"     # metered                             +/- 2%


#: Half-width of the reported uncertainty band, as a fraction.
BAND: dict[Tier, float] = {
    Tier.MEASURED: 0.02,
    Tier.DOCUMENTED: 0.05,
    Tier.DERIVED: 0.15,
    Tier.ASSUMED: 0.40,
}

#: Weakest-first ordering. An intervention inherits the weakest tier it rests on.
_TIER_RANK: dict[Tier, int] = {
    Tier.MEASURED: 0,
    Tier.DOCUMENTED: 1,
    Tier.DERIVED: 2,
    Tier.ASSUMED: 3,
}


def weakest(*tiers: Tier) -> Tier:
    """The least trustworthy tier among those given."""
    if not tiers:
        raise ValueError("weakest() requires at least one tier")
    return max(tiers, key=lambda t: _TIER_RANK[t])


# --------------------------------------------------------------------------
# taxonomy
# --------------------------------------------------------------------------

class Role(str, Enum):
    INPUT = "input"
    PROCESS = "process"
    OUTPUT = "output"


class NodeClass(str, Enum):
    # inputs
    GRID_SUPPLY = "grid_supply"
    FUEL = "fuel"
    MATERIAL = "material"
    # process units
    BOILER = "boiler"
    FURNACE = "furnace"
    HOLDING_FURNACE = "holding_furnace"
    COMPRESSOR = "compressor"
    CHILLER = "chiller"
    DRYER = "dryer"
    MOTOR = "motor"
    PUMP = "pump"
    DG_SET = "dg_set"
    VESSEL = "vessel"
    AUXILIARY = "auxiliary"
    # outputs
    PRODUCT = "product"
    WASTE_HEAT = "waste_heat"
    SOLID_WASTE = "solid_waste"
    EFFLUENT = "effluent"
    FLUE_GAS = "flue_gas"


class StreamKind(str, Enum):
    ELECTRICITY = "electricity"
    FUEL = "fuel"
    MATERIAL = "material"
    HEAT = "heat"
    WASTE = "waste"
    PRODUCT = "product"


class Destination(str, Enum):
    """Where an output stream currently goes. Drives circularity detection."""

    LANDFILL = "landfill"
    DRAIN = "drain"
    FLARE = "flare"
    VENTED = "vented"
    SOLD = "sold"
    REUSED_INTERNALLY = "reused_internally"
    PRODUCT = "product"


class LossClass(str, Enum):
    DIRECT = "L1"
    EFFICIENCY = "L2"
    CIRCULARITY = "L3"
    CLOSURE = "L4"


# --------------------------------------------------------------------------
# building blocks
# --------------------------------------------------------------------------

Fraction = Annotated[float, Field(ge=0.0, le=1.0)]
NonNeg = Annotated[float, Field(ge=0.0)]


class Base(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)


class Measured(Base):
    """A number that knows where it came from."""

    value: float
    unit: str
    tier: Tier = Tier.ASSUMED
    source: str | None = None   # "July 2026 bill, page 1"

    @model_validator(mode="after")
    def _known_unit(self) -> "Measured":
        dimension_of(self.unit)   # raises UnitError on an unknown unit
        return self

    @property
    def dimension(self) -> Dimension:
        return dimension_of(self.unit)

    @property
    def band(self) -> float:
        return BAND[self.tier]


class Node(Base):
    id: str
    name: str
    role: Role
    node_class: NodeClass

    # process units
    rated_kw: NonNeg | None = None
    hours_per_year: NonNeg | None = None
    load_factor: Fraction | None = None
    fuel: str | None = None

    # input and output nodes
    quantity: Measured | None = None
    destination: Destination | None = None
    #: Emission-factor key describing what this node actually is. Required to
    #: tell an aluminium ingot from a steel billet: both are a mass, and
    #: dimension alone would let a steel substitution fire on an aluminium node.
    factor_key: str | None = None

    # properties that decide waste routing (Table 13 of the report)
    temperature_c: float | None = None
    moisture_pct: Fraction | None = None
    contamination: Literal["low", "medium", "high"] | None = None

    tier: Tier = Tier.ASSUMED

    @model_validator(mode="after")
    def _process_units_are_rateable(self) -> "Node":
        """A process unit must yield an energy figure by one route or the other.

        Either a full nameplate rating, or a directly declared quantity. Mixed
        or partial ratings are rejected, because a missing load factor silently
        defaults to something and that is how wrong numbers get published.
        """
        if self.role is not Role.PROCESS:
            return self

        rating_fields = ("rated_kw", "hours_per_year", "load_factor")
        present = [f for f in rating_fields if getattr(self, f) is not None]

        if present and len(present) < len(rating_fields):
            missing = [f for f in rating_fields if getattr(self, f) is None]
            raise ValueError(
                f"process node {self.id!r} has a partial rating; "
                f"missing {', '.join(missing)}"
            )
        if not present and self.quantity is None:
            raise ValueError(
                f"process node {self.id!r} declares neither a nameplate rating "
                "(rated_kw, hours_per_year, load_factor) nor a measured quantity"
            )
        if present and self.quantity is not None:
            raise ValueError(
                f"process node {self.id!r} declares both a rating and a "
                "quantity; one of them would be silently ignored"
            )
        return self


class Stream(Base):
    """A quantified edge. Decoration would make the graph a drawing tool."""

    id: str
    source: str        # node id
    target: str        # node id
    kind: StreamKind
    quantity: Measured
    destination: Destination | None = None


class BillingPeriod(Base):
    label: str                       # "2026-07"
    electricity: Measured | None = None
    fuel: dict[str, Measured] = Field(default_factory=dict)
    amount: Measured | None = None
    extraction_confidence: Fraction = 1.0


class Facility(Base):
    id: str
    name: str
    sector: str
    district: str | None = None
    contract_demand_kva: NonNeg | None = None
    product_unit: str = "t"
    product_output: Measured | None = None

    nodes: list[Node] = Field(default_factory=list)
    streams: list[Stream] = Field(default_factory=list)
    billing: list[BillingPeriod] = Field(default_factory=list)

    @model_validator(mode="after")
    def _edges_reference_real_nodes(self) -> "Facility":
        ids = {n.id for n in self.nodes}
        if len(ids) != len(self.nodes):
            raise ValueError("duplicate node id in facility")
        for s in self.streams:
            for end in (s.source, s.target):
                if end not in ids:
                    raise ValueError(
                        f"stream {s.id!r} references unknown node {end!r}"
                    )
        return self

    def by_role(self, role: Role) -> list[Node]:
        return [n for n in self.nodes if n.role is role]
