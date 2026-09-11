"""Specific energy consumption and benchmark gap (F4)."""
import pytest

from domain.balance import billed_electricity
from domain.sec import BenchmarkError, benchmark, facility_sec, specific_energy
from domain.schema import Tier
from domain.units import Q

from .fixtures import casting_unit


class TestPublishedWorkedExample:
    def _result(self):
        f = casting_unit()
        billed, tier = billed_electricity(f.billing)
        return facility_sec(f, billed, tier)

    def test_sec(self):
        """888,000 kWh / 600 t = 1,480 kWh/t."""
        assert self._result().sec == pytest.approx(1_480)

    def test_unit_label(self):
        assert self._result().unit == "kWh/t"

    def test_benchmark_gap(self):
        """(1480 - 1150) / 1150 = 28.7 percent."""
        assert self._result().gamma_pct == pytest.approx(28.7, abs=0.05)

    def test_exceeds_benchmark(self):
        assert self._result().exceeds_benchmark

    def test_recoverable_energy_is_the_gap_times_output(self):
        r = self._result()
        assert r.recoverable_kwh == pytest.approx((1480 - 1150) * 600)

    def test_tier_inherits_the_weaker_of_energy_and_output(self):
        assert self._result().tier is Tier.DOCUMENTED


class TestBenchmarkComparison:
    def test_a_plant_at_good_practice_has_no_gap(self):
        r = specific_energy(Q.of(1150 * 600, "kWh"), 600, "t",
                            Tier.DOCUMENTED, "non_ferrous_casting")
        assert r.gamma == pytest.approx(0.0)
        assert not r.exceeds_benchmark
        assert r.recoverable_kwh == 0.0

    def test_a_plant_beating_good_practice_has_a_negative_gap(self):
        r = specific_energy(Q.of(1000 * 600, "kWh"), 600, "t",
                            Tier.DOCUMENTED, "non_ferrous_casting")
        assert r.gamma < 0
        assert not r.exceeds_benchmark
        assert r.recoverable_kwh == 0.0

    def test_best_observed_sits_below_good_practice(self):
        for b in (benchmark("non_ferrous_casting"), benchmark("grey_iron_foundry")):
            assert b.best_observed < b.good_practice

    def test_every_benchmark_is_attributed(self):
        from domain.sec import BENCHMARKS
        for b in BENCHMARKS.values():
            assert b.authority and b.version and b.citation()


class TestGuards:
    def test_unknown_sector_raises_with_a_useful_message(self):
        with pytest.raises(BenchmarkError, match="known sectors"):
            benchmark("teleportation")

    def test_zero_output_raises(self):
        with pytest.raises(ValueError, match="must be positive"):
            specific_energy(Q.of(1000, "kWh"), 0, "t", Tier.DOCUMENTED)

    def test_mismatched_benchmark_unit_raises(self):
        """A kWh/t benchmark must not be applied to output measured in m2."""
        with pytest.raises(BenchmarkError, match="quoted in"):
            specific_energy(Q.of(1000, "kWh"), 10, "m2",
                            Tier.DOCUMENTED, "non_ferrous_casting")

    def test_facility_without_output_raises(self):
        f = casting_unit().model_copy(update={"product_output": None})
        billed, tier = billed_electricity(f.billing)
        with pytest.raises(ValueError, match="no product output"):
            facility_sec(f, billed, tier)

    def test_unknown_sector_falls_back_to_no_benchmark(self):
        f = casting_unit().model_copy(update={"sector": "something_new"})
        billed, tier = billed_electricity(f.billing)
        r = facility_sec(f, billed, tier)
        assert r.sec == pytest.approx(1_480)
        assert r.benchmark is None and r.gamma is None
        assert not r.exceeds_benchmark
