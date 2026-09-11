"""Unit registry.

Enforces NFR2: every quantity inside the domain layer is held in SI. Conversion
happens on the way in and on the way out, nowhere else.

A unit bug is the most likely way this system produces an absurd number, so
arithmetic between incompatible dimensions raises rather than silently coercing.
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import Enum


class Dimension(str, Enum):
    ENERGY = "energy"          # joule
    MASS = "mass"              # kilogram
    VOLUME = "volume"          # cubic metre
    POWER = "power"            # watt
    TIME = "time"              # second
    CURRENCY = "currency"      # rupee
    EMISSIONS = "emissions"    # kilogram CO2-equivalent
    RATIO = "ratio"            # dimensionless


# unit -> (factor to SI, dimension)
_UNITS: dict[str, tuple[float, Dimension]] = {
    # energy
    "J": (1.0, Dimension.ENERGY),
    "kJ": (1e3, Dimension.ENERGY),
    "MJ": (1e6, Dimension.ENERGY),
    "GJ": (1e9, Dimension.ENERGY),
    "Wh": (3_600.0, Dimension.ENERGY),
    "kWh": (3.6e6, Dimension.ENERGY),
    "MWh": (3.6e9, Dimension.ENERGY),
    "toe": (4.1868e10, Dimension.ENERGY),
    # mass
    "kg": (1.0, Dimension.MASS),
    "g": (1e-3, Dimension.MASS),
    "t": (1e3, Dimension.MASS),
    "MT": (1e3, Dimension.MASS),
    # volume
    "m3": (1.0, Dimension.VOLUME),
    "SCM": (1.0, Dimension.VOLUME),
    "L": (1e-3, Dimension.VOLUME),
    "litre": (1e-3, Dimension.VOLUME),
    # power
    "W": (1.0, Dimension.POWER),
    "kW": (1e3, Dimension.POWER),
    "MW": (1e6, Dimension.POWER),
    # time
    "s": (1.0, Dimension.TIME),
    "h": (3_600.0, Dimension.TIME),
    "hr": (3_600.0, Dimension.TIME),
    "day": (86_400.0, Dimension.TIME),
    "year": (31_536_000.0, Dimension.TIME),
    # currency -- Indian scale words are a real source of error, so they are units
    "INR": (1.0, Dimension.CURRENCY),
    "thousand_INR": (1e3, Dimension.CURRENCY),
    "lakh": (1e5, Dimension.CURRENCY),
    "crore": (1e7, Dimension.CURRENCY),
    # emissions
    "kgCO2e": (1.0, Dimension.EMISSIONS),
    "tCO2e": (1e3, Dimension.EMISSIONS),
    # dimensionless
    "ratio": (1.0, Dimension.RATIO),
    "percent": (1e-2, Dimension.RATIO),
}


class UnitError(ValueError):
    """Unknown unit, or an operation between incompatible dimensions."""


def dimension_of(unit: str) -> Dimension:
    try:
        return _UNITS[unit][1]
    except KeyError:
        raise UnitError(f"unknown unit {unit!r}") from None


def to_si(value: float, unit: str) -> float:
    """Convert a value expressed in `unit` into its SI base unit."""
    try:
        factor, _ = _UNITS[unit]
    except KeyError:
        raise UnitError(f"unknown unit {unit!r}") from None
    return value * factor


def from_si(value_si: float, unit: str) -> float:
    """Express an SI value in `unit`. Used only at the presentation boundary."""
    try:
        factor, _ = _UNITS[unit]
    except KeyError:
        raise UnitError(f"unknown unit {unit!r}") from None
    return value_si / factor


def convert(value: float, src: str, dst: str) -> float:
    if dimension_of(src) is not dimension_of(dst):
        raise UnitError(
            f"cannot convert {src!r} ({dimension_of(src).value}) "
            f"to {dst!r} ({dimension_of(dst).value})"
        )
    return from_si(to_si(value, src), dst)


@dataclass(frozen=True)
class Q:
    """A quantity that refuses to be added to a different dimension.

    Values are carried in SI. `Q.of(600, "t")` and `Q.of(0.6, "kg")` are both
    masses and may be added; a mass and an energy may not.
    """

    si: float
    dim: Dimension

    @classmethod
    def of(cls, value: float, unit: str) -> "Q":
        return cls(to_si(value, unit), dimension_of(unit))

    def as_(self, unit: str) -> float:
        if dimension_of(unit) is not self.dim:
            raise UnitError(
                f"cannot express {self.dim.value} in {unit!r} "
                f"({dimension_of(unit).value})"
            )
        return from_si(self.si, unit)

    def _check(self, other: "Q", op: str) -> None:
        if self.dim is not other.dim:
            raise UnitError(
                f"cannot {op} {self.dim.value} and {other.dim.value}"
            )

    def __add__(self, other: "Q") -> "Q":
        self._check(other, "add")
        return Q(self.si + other.si, self.dim)

    def __sub__(self, other: "Q") -> "Q":
        self._check(other, "subtract")
        return Q(self.si - other.si, self.dim)

    def __mul__(self, k: float) -> "Q":
        return Q(self.si * k, self.dim)

    __rmul__ = __mul__

    def __truediv__(self, k: float) -> "Q":
        return Q(self.si / k, self.dim)

    def ratio_to(self, other: "Q") -> float:
        """Dimensionless ratio of two quantities of the same dimension."""
        self._check(other, "compare")
        return self.si / other.si


def energy_from_rating(rated_kw: float, hours: float, load_factor: float) -> Q:
    """Energy consumed by an asset over a period.

    The relation behind the attributable demand of Equation (1) in the report:
    rated power multiplied by operating hours multiplied by load factor.
    """
    if not 0.0 <= load_factor <= 1.0:
        raise ValueError(f"load factor must lie in [0, 1], got {load_factor}")
    if rated_kw < 0 or hours < 0:
        raise ValueError("rated power and hours must be non-negative")
    return Q.of(rated_kw * hours * load_factor, "kWh")
