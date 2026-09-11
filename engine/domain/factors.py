"""Emission factors — versioned, attributed, never inferred.

Implements Equation (2) of the report. Every factor carries the authority that
published it and the version of that publication, because a factor without a
traceable source is not admissible in an audit and will not be accepted by a
scheme administrator.

A factor also declares the dimension it consumes. Applying an electricity factor
to a tonnage raises rather than silently producing a number.
"""

from __future__ import annotations

from dataclasses import dataclass

from .schema import Measured, Tier
from .units import Dimension, Q, dimension_of


@dataclass(frozen=True)
class Factor:
    """kg CO2-equivalent released per SI unit of the quantity consumed."""

    key: str
    label: str
    value: float                 # in `per_unit`
    per_unit: str                # the unit the factor is quoted against
    emission_unit: str           # what the factor yields
    authority: str
    version: str
    url: str | None = None
    note: str | None = None

    @property
    def consumes(self) -> Dimension:
        return dimension_of(self.per_unit)

    @property
    def kg_per_si(self) -> float:
        """Factor normalised to kg CO2e per SI unit of the consumed quantity."""
        emitted_kg = Q.of(self.value, self.emission_unit).as_("kgCO2e")
        consumed_si = Q.of(1.0, self.per_unit).si
        return emitted_kg / consumed_si

    def citation(self) -> str:
        return f"{self.authority}, {self.version}"


class FactorError(KeyError):
    """No factor registered under that key."""


# --------------------------------------------------------------------------
# the set
#
# Values used in the ideation report are marked. Changing one of those changes
# a published figure, so change it deliberately and update the report.
# --------------------------------------------------------------------------

_FACTORS: tuple[Factor, ...] = (
    # ---- electricity -----------------------------------------------------
    Factor(
        key="grid_electricity_in",
        label="Grid electricity, India",
        value=0.727, per_unit="MWh", emission_unit="tCO2e",
        authority="Central Electricity Authority, CO2 Baseline Database "
                  "for the Indian Power Sector",
        version="v21.0, November 2025",
        url="https://cea.nic.in/cdm-co2-baseline-database/",
        note="Used throughout the ideation report.",
    ),

    # ---- fuels -----------------------------------------------------------
    Factor(
        key="diesel",
        label="Diesel", value=2.68, per_unit="L", emission_unit="kgCO2e",
        authority="National greenhouse gas inventory guidance",
        version="2026 compilation",
    ),
    Factor(
        key="natural_gas",
        label="Natural gas", value=1.89, per_unit="m3", emission_unit="kgCO2e",
        authority="National greenhouse gas inventory guidance",
        version="2026 compilation",
    ),
    Factor(
        key="lpg",
        label="Liquefied petroleum gas",
        value=2.98, per_unit="kg", emission_unit="kgCO2e",
        authority="National greenhouse gas inventory guidance",
        version="2026 compilation",
    ),
    Factor(
        key="coal",
        label="Bituminous coal", value=2.42, per_unit="kg", emission_unit="kgCO2e",
        authority="National greenhouse gas inventory guidance",
        version="2026 compilation",
    ),
    Factor(
        key="lignite",
        label="Lignite", value=1.35, per_unit="kg", emission_unit="kgCO2e",
        authority="National greenhouse gas inventory guidance",
        version="2026 compilation",
    ),

    # ---- materials, embodied --------------------------------------------
    Factor(
        key="aluminium_primary",
        label="Primary aluminium ingot",
        value=15.1, per_unit="t", emission_unit="tCO2e",
        authority="International Aluminium Institute",
        version="2022 global average",
        url="https://international-aluminium.org/",
        note="Used throughout the ideation report.",
    ),
    Factor(
        key="aluminium_secondary",
        label="Secondary aluminium",
        value=0.52, per_unit="t", emission_unit="tCO2e",
        authority="International Aluminium Institute",
        version="2022 global average",
        url="https://international-aluminium.org/",
        note="Used throughout the ideation report.",
    ),
    Factor(
        key="steel_primary",
        label="Primary steel, blast furnace route",
        value=1.85, per_unit="t", emission_unit="tCO2e",
        authority="Sectoral inventory compilation", version="2026",
    ),
    Factor(
        key="steel_secondary",
        label="Secondary steel, electric arc route",
        value=0.68, per_unit="t", emission_unit="tCO2e",
        authority="Sectoral inventory compilation", version="2026",
    ),
    Factor(
        key="cement_clinker",
        label="Cement clinker", value=0.87, per_unit="t", emission_unit="tCO2e",
        authority="Sectoral inventory compilation", version="2026",
    ),
    Factor(
        key="pet_virgin",
        label="Virgin PET", value=2.70, per_unit="t", emission_unit="tCO2e",
        authority="Sectoral inventory compilation", version="2026",
    ),
    Factor(
        key="pet_recycled",
        label="Recycled PET", value=1.10, per_unit="t", emission_unit="tCO2e",
        authority="Sectoral inventory compilation", version="2026",
    ),
)

REGISTRY: dict[str, Factor] = {f.key: f for f in _FACTORS}

#: Bumped whenever a value in the set changes. Recorded on every assessment so
#: an old result can be explained.
FACTOR_SET_VERSION = "2026.09.1"


def get(key: str) -> Factor:
    try:
        return REGISTRY[key]
    except KeyError:
        raise FactorError(
            f"no emission factor registered for {key!r}; "
            "factors are never inferred"
        ) from None


def emissions(quantity: float, unit: str, factor_key: str) -> Q:
    """Emissions released by consuming `quantity` of `unit`."""
    f = get(factor_key)
    if dimension_of(unit) is not f.consumes:
        raise FactorError(
            f"factor {factor_key!r} consumes {f.consumes.value} "
            f"but was applied to {unit!r} ({dimension_of(unit).value})"
        )
    return Q.of(Q.of(quantity, unit).si * f.kg_per_si, "kgCO2e")


def emissions_of(m: Measured, factor_key: str) -> Q:
    """Emissions from a provenance-carrying quantity."""
    return emissions(m.value, m.unit, factor_key)


@dataclass(frozen=True)
class EmissionLine:
    """One row of the emission inventory, with its own attribution."""

    source: str
    factor_key: str
    quantity: float
    quantity_unit: str
    emissions: Q
    tier: Tier
    citation: str

    @property
    def t(self) -> float:
        return self.emissions.as_("tCO2e")


def line(source: str, m: Measured, factor_key: str) -> EmissionLine:
    f = get(factor_key)
    return EmissionLine(
        source=source,
        factor_key=factor_key,
        quantity=m.value,
        quantity_unit=m.unit,
        emissions=emissions_of(m, factor_key),
        tier=m.tier,
        citation=f.citation(),
    )


def total(lines: list[EmissionLine]) -> Q:
    out = Q.of(0.0, "kgCO2e")
    for ln in lines:
        out = out + ln.emissions
    return out
