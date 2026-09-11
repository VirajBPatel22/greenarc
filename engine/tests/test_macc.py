"""Abatement cost ordering and threshold bundling (F8, F9)."""

import math
from dataclasses import replace

import pytest

from domain import interventions as iv
from domain import macc
from domain.macc import Basis, Strategy, bundle, curve, marginal_abatement_cost
from domain.units import Q

from .fixtures import MELTED_TOTAL_T, TARIFF_INR_PER_KWH, casting_unit

BASELINE_KWH = 888_000.0
BASELINE_T = 7_894.0


def _opps():
    return iv.generate(casting_unit(), TARIFF_INR_PER_KWH, MELTED_TOTAL_T)


def _bundle(**kw):
    return bundle(_opps(), BASELINE_KWH, BASELINE_T, **kw)


class TestAbatementCost:
    def test_follows_equation_eight(self):
        from domain.physics import capital_recovery_factor
        for o in _opps():
            mac, ann = marginal_abatement_cost(o, rate=0.10)
            assert ann == pytest.approx(
                o.capex * capital_recovery_factor(0.10, o.life_years))
            assert mac == pytest.approx((ann - o.annual_saving) / o.t)

    def test_every_measure_here_pays_for_itself(self):
        """All five carry negative cost: they save more than they consume."""
        assert all(e.pays_for_itself for e in curve(_opps()))

    def test_a_measure_that_abates_nothing_is_infinitely_expensive(self):
        dead = replace(_opps()[0], emissions_saved=Q.of(0.0, "kgCO2e"))
        assert marginal_abatement_cost(dead)[0] == math.inf

    def test_a_higher_discount_rate_makes_capital_dearer(self):
        o = next(o for o in _opps() if o.capex > 0)
        assert marginal_abatement_cost(o, 0.18)[0] > marginal_abatement_cost(o, 0.04)[0]


class TestCurve:
    def test_ordered_cheapest_first(self):
        macs = [e.mac for e in curve(_opps())]
        assert macs == sorted(macs)

    def test_cumulative_abatement_is_a_running_total(self):
        entries = curve(_opps())
        assert entries[-1].cumulative_abatement == pytest.approx(
            sum(e.t for e in entries))
        running = [e.cumulative_abatement for e in entries]
        assert running == sorted(running)

    def test_ordering_is_deterministic(self):
        assert ([e.opportunity.key for e in curve(_opps())]
                == [e.opportunity.key for e in curve(_opps())])

    def test_the_cheapest_is_not_the_largest(self):
        """Precisely why the curve ranks by cost rather than by tonnage."""
        entries = curve(_opps())
        largest = max(entries, key=lambda e: e.t)
        assert entries[0].opportunity.key != largest.opportunity.key


class TestBundling:
    def test_clears_the_ten_percent_threshold(self):
        b = _bundle(threshold=0.10)
        assert b.clears_threshold
        assert b.energy_saving_fraction == pytest.approx(0.125, abs=0.005)

    def test_capital_matches_the_published_bundle(self):
        assert _bundle().capex == pytest.approx(14.85e5, rel=0.01)

    def test_a_carbon_only_measure_is_still_recommended(self):
        """Scheme thresholds are written against energy. Dropping the largest
        abatement because it saves no kilowatt-hours would be indefensible."""
        b = _bundle()
        assert "secondary_aluminium" in {e.opportunity.key for e in b.entries}
        assert "secondary_aluminium" not in {e.opportunity.key
                                             for e in b.threshold_subset}

    def test_energy_fraction_counts_only_the_qualifying_subset(self):
        b = _bundle()
        assert b.energy_saved_kwh == pytest.approx(
            sum(e.opportunity.energy_saved_kwh for e in b.threshold_subset))

    def test_abatement_counts_everything_recommended(self):
        b = _bundle()
        assert b.abatement_t == pytest.approx(sum(e.t for e in b.entries))
        assert b.abatement_t > 1_000

    def test_disabling_the_extension_leaves_only_the_qualifying_subset(self):
        b = _bundle(include_all_profitable=False)
        assert len(b.entries) == len(b.threshold_subset)
        assert b.abatement_t < 100

    def test_a_zero_threshold_qualifies_nothing(self):
        assert _bundle(threshold=0.0).threshold_subset == ()

    def test_an_unreachable_threshold_still_returns_what_exists(self):
        b = _bundle(threshold=0.95)
        assert not b.clears_threshold
        assert len(b.entries) == len(_opps())

    def test_threshold_outside_the_unit_interval_raises(self):
        with pytest.raises(ValueError, match=r"\[0, 1\]"):
            _bundle(threshold=1.4)

    def test_fewest_measures_uses_no_more_than_cheapest_first(self):
        few = _bundle(strategy=Strategy.FEWEST_MEASURES, include_all_profitable=False)
        cheap = _bundle(strategy=Strategy.CHEAPEST_FIRST, include_all_profitable=False)
        assert len(few.threshold_subset) <= len(cheap.threshold_subset)
        assert few.clears_threshold


class TestWarnings:
    def test_overlapping_measures_on_one_unit_are_flagged(self):
        """Leak repair reduces the load a speed drive would then act on."""
        w = " ".join(_bundle().warnings)
        assert "same unit" in w and "additive" in w

    def test_carbon_only_measures_are_flagged_against_eligibility(self):
        w = " ".join(_bundle().warnings)
        assert "save no energy" in w and "94%" in w


class TestSchemeEligibility:
    def test_the_national_and_state_schemes_both_qualify(self):
        assert {"adeetie", "gujarat_aatmanirbhar"} <= {s.key for s in _bundle().eligible}

    def test_support_is_capped_by_the_scheme_ceiling(self):
        b = _bundle()
        gj = next(s for s in b.eligible if s.key == "gujarat_aatmanirbhar")
        assert b.support_from("gujarat_aatmanirbhar") == pytest.approx(
            min(b.capex * gj.support_rate, gj.max_support))
        assert b.support_from("gujarat_aatmanirbhar") <= 2e6

    def test_net_capital_uses_the_best_single_scheme_not_the_sum(self):
        b = _bundle()
        best = max(b.support_from(s.key) for s in b.eligible)
        assert b.net_capex == pytest.approx(b.capex - best)

    def test_falling_short_of_the_threshold_is_explained(self):
        b = _bundle(threshold=0.0, include_all_profitable=False)
        reasons = {s.key: why for s, why in b.ineligible}
        assert "below the 10% the scheme requires" in reasons["adeetie"]

    def test_every_scheme_states_what_it_requires(self):
        for s in macc.SCHEMES:
            assert s.name and s.authority and s.requires

    def test_thresholds_are_written_against_energy(self):
        """Which is why a carbon-only measure cannot qualify a bundle."""
        for s in macc.SCHEMES:
            assert s.basis is Basis.ENERGY


class TestProvenance:
    def test_bundle_inherits_a_tier(self):
        assert _bundle().tier.value in {"T1", "T2", "T3", "T4"}

    def test_payback_is_capital_over_annual_saving(self):
        b = _bundle()
        assert b.payback_months == pytest.approx(b.capex / b.annual_saving * 12)
        assert b.payback_months < 12
