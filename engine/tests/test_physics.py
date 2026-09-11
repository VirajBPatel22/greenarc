"""Engineering relations, checked against their closed-form values."""
import math

import pytest

from domain.physics import (
    annual_energy_kwh, capital_recovery_factor, part_load_saving,
    payback_months, scale_capex, sensible_heat_kw, vsd_saving_fraction,
)


class TestAffinityLaw:
    def test_follows_the_cube_law(self):
        for r in (0.5, 0.6, 0.7, 0.8, 0.9):
            assert vsd_saving_fraction(r) == pytest.approx(1 - r ** 3)

    def test_full_flow_saves_nothing(self):
        assert vsd_saving_fraction(1.0) == pytest.approx(0.0)

    def test_twenty_percent_flow_cut_saves_about_half(self):
        """The result that makes speed control worth the capital."""
        assert vsd_saving_fraction(0.8) == pytest.approx(0.488, abs=1e-3)

    @pytest.mark.parametrize("bad", [0.0, -0.1, 1.5])
    def test_flow_ratio_outside_the_interval_raises(self, bad):
        with pytest.raises(ValueError, match="flow ratio"):
            vsd_saving_fraction(bad)

    def test_part_load_scales_by_duty_cycle(self):
        assert part_load_saving(0.8, 0.5) == pytest.approx(vsd_saving_fraction(0.8) * 0.5)

    def test_a_machine_never_throttled_saves_nothing(self):
        assert part_load_saving(0.8, 0.0) == 0.0


class TestSensibleHeat:
    def test_matches_the_relation(self):
        assert sensible_heat_kw(2.0, 1.05, 150.0, 0.6) == pytest.approx(2.0*1.05*150*0.6)

    def test_zero_effectiveness_recovers_nothing(self):
        assert sensible_heat_kw(2.0, 1.05, 150.0, 0.0) == 0.0

    def test_scales_linearly_in_each_term(self):
        base = sensible_heat_kw(1.0, 1.0, 100.0, 0.5)
        assert sensible_heat_kw(2.0, 1.0, 100.0, 0.5) == pytest.approx(2 * base)
        assert sensible_heat_kw(1.0, 1.0, 200.0, 0.5) == pytest.approx(2 * base)

    def test_effectiveness_above_one_raises(self):
        with pytest.raises(ValueError, match="effectiveness"):
            sensible_heat_kw(1.0, 1.0, 100.0, 1.2)

    def test_annual_energy(self):
        assert annual_energy_kwh(50.0, 8000.0) == pytest.approx(400_000)


class TestCostScaling:
    def test_identity_at_the_base_size(self):
        assert scale_capex(100_000, 37, 37) == pytest.approx(100_000)

    def test_cost_rises_more_slowly_than_capacity(self):
        doubled = scale_capex(100_000, 37, 74)
        assert doubled < 200_000
        assert doubled == pytest.approx(100_000 * 2 ** 0.6)

    def test_smaller_equipment_costs_less_but_not_proportionally(self):
        halved = scale_capex(100_000, 100, 50)
        assert 50_000 < halved < 100_000

    def test_zero_capacity_raises(self):
        with pytest.raises(ValueError, match="positive"):
            scale_capex(100_000, 0, 50)


class TestPayback:
    def test_simple_payback_in_months(self):
        assert payback_months(120_000, 120_000) == pytest.approx(12.0)
        assert payback_months(85_000, 133_500) == pytest.approx(7.64, abs=0.01)

    def test_a_measure_that_never_repays_is_infinite(self):
        assert payback_months(100_000, 0) == math.inf
        assert payback_months(100_000, -5_000) == math.inf

    def test_free_measure_repays_immediately(self):
        assert payback_months(0, 50_000) == 0.0


class TestCapitalRecovery:
    def test_zero_rate_is_straight_line(self):
        assert capital_recovery_factor(0.0, 10) == pytest.approx(0.1)

    def test_known_value(self):
        assert capital_recovery_factor(0.10, 10) == pytest.approx(0.16275, abs=1e-5)

    def test_rises_with_rate(self):
        assert capital_recovery_factor(0.12, 10) > capital_recovery_factor(0.08, 10)

    def test_falls_with_life(self):
        assert capital_recovery_factor(0.10, 20) < capital_recovery_factor(0.10, 5)

    def test_zero_life_raises(self):
        with pytest.raises(ValueError, match="positive number of years"):
            capital_recovery_factor(0.1, 0)
