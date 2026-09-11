"""Specific energy consumption and the benchmark gap (feature F4).

Implements Equation (3) of the report:

    SEC   = E_total / Q_product
    gamma = (SEC_actual - SEC_bench) / SEC_bench

SEC is the quantity subsidised audit practice already reports, so using it means
the output lands in the vocabulary an accredited analyst and a scheme
administrator already use.

`gamma` is the statement that justifies investment. "The bill is high" is not a
finding; "this plant uses 29 percent more energy per tonne than good practice
for its process class" is.
"""

from __future__ import annotations

from dataclasses import dataclass

from .schema import Facility, Tier, weakest
from .units import Q


@dataclass(frozen=True)
class Benchmark:
    """Published good-practice specific energy consumption for a process class."""

    sector: str
    label: str
    good_practice: float        # in `unit`
    best_observed: float | None
    unit: str                   # "kWh/t", carried as text: SEC is a ratio
    authority: str
    version: str

    def citation(self) -> str:
        return f"{self.authority}, {self.version}"


class BenchmarkError(KeyError):
    """No benchmark published for that sector."""


_BENCHMARKS: tuple[Benchmark, ...] = (
    Benchmark(
        sector="non_ferrous_casting",
        label="Non-ferrous casting, electric melting",
        good_practice=1150.0, best_observed=980.0, unit="kWh/t",
        authority="Cluster energy-efficiency literature",
        version="2026 compilation",
    ),
    Benchmark(
        sector="grey_iron_foundry",
        label="Grey iron foundry, induction melting",
        good_practice=950.0, best_observed=750.0, unit="kWh/t",
        authority="TERI and SAMEEEKSHA, Rajkot foundries cluster profile",
        version="cluster profile",
    ),
    Benchmark(
        sector="textile_processing",
        label="Textile dyeing and processing",
        good_practice=3.6, best_observed=2.9, unit="kWh/m",
        authority="Bureau of Energy Efficiency and SAMEEEKSHA, "
                  "Surat textile cluster",
        version="energy efficiency manual",
    ),
    Benchmark(
        sector="ceramic_vitrified",
        label="Ceramic, vitrified tile",
        good_practice=4.10, best_observed=3.71, unit="kWh/m2",
        authority="Bureau of Energy Efficiency and SAMEEEKSHA, "
                  "Morbi ceramic cluster",
        version="cluster profile",
    ),
)

BENCHMARKS: dict[str, Benchmark] = {b.sector: b for b in _BENCHMARKS}

BENCHMARK_SET_VERSION = "2026.09.1"


def benchmark(sector: str) -> Benchmark:
    try:
        return BENCHMARKS[sector]
    except KeyError:
        raise BenchmarkError(
            f"no published benchmark for sector {sector!r}; "
            f"known sectors: {', '.join(sorted(BENCHMARKS))}"
        ) from None


@dataclass(frozen=True)
class SecResult:
    sec: float                   # energy per unit of product
    unit: str                    # "kWh/t"
    product_quantity: float
    product_unit: str
    energy_kwh: float
    tier: Tier
    benchmark: Benchmark | None = None

    @property
    def gamma(self) -> float | None:
        """Fractional excess over published good practice."""
        if self.benchmark is None:
            return None
        b = self.benchmark.good_practice
        return (self.sec - b) / b

    @property
    def gamma_pct(self) -> float | None:
        g = self.gamma
        return None if g is None else g * 100.0

    @property
    def exceeds_benchmark(self) -> bool:
        g = self.gamma
        return g is not None and g > 0.0

    @property
    def recoverable_kwh(self) -> float | None:
        """Energy that would be saved by reaching good practice.

        This is the upper bound on an L2 efficiency loss, not a promise: closing
        the whole gap usually requires capital the enterprise has not committed.
        """
        if self.benchmark is None:
            return None
        if not self.exceeds_benchmark:
            return 0.0
        return (self.sec - self.benchmark.good_practice) * self.product_quantity


def specific_energy(
    energy: Q,
    product_quantity: float,
    product_unit: str,
    tier: Tier,
    sector: str | None = None,
) -> SecResult:
    """Energy consumed per unit of product, compared against sector norm."""
    if product_quantity <= 0:
        raise ValueError("product output must be positive to derive SEC")

    kwh = energy.as_("kWh")
    b = benchmark(sector) if sector else None

    if b is not None:
        expected = f"kWh/{product_unit}"
        if b.unit != expected:
            raise BenchmarkError(
                f"benchmark for {sector!r} is quoted in {b.unit!r} but the "
                f"facility reports output in {product_unit!r}"
            )

    return SecResult(
        sec=kwh / product_quantity,
        unit=f"kWh/{product_unit}",
        product_quantity=product_quantity,
        product_unit=product_unit,
        energy_kwh=kwh,
        tier=tier,
        benchmark=b,
    )


def facility_sec(facility: Facility, billed: Q, billed_tier: Tier) -> SecResult:
    """SEC for a facility, using metered energy and declared output.

    Metered energy is used rather than attributable demand: the plant really did
    consume what it was billed for, whether or not we can say which machine did.
    """
    if facility.product_output is None:
        raise ValueError(
            f"facility {facility.id!r} declares no product output; "
            "specific energy consumption is undefined without it"
        )

    out = facility.product_output
    sector = facility.sector if facility.sector in BENCHMARKS else None

    return specific_energy(
        energy=billed,
        product_quantity=out.value,
        product_unit=out.unit,
        tier=weakest(billed_tier, out.tier),
        sector=sector,
    )
