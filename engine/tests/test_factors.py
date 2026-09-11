"""Emission factor tests.

Factors are never inferred, and a factor applied to the wrong dimension must
raise rather than quietly produce a number.
"""
import pytest

from domain import factors
from domain.factors import FactorError, EmissionLine, emissions, get, line, total
from domain.schema import Measured, Tier

from .fixtures import casting_unit


class TestPublishedValues:
    """These appear in the ideation report. Changing one changes the report."""

    def test_grid_factor(self):
        f = get("grid_electricity_in")
        assert f.value == 0.727 and f.per_unit == "MWh"
        assert "Central Electricity Authority" in f.authority

    def test_primary_and_secondary_aluminium(self):
        assert get("aluminium_primary").value == 15.1
        assert get("aluminium_secondary").value == 0.52

    def test_secondary_aluminium_is_far_cleaner(self):
        """Roughly a factor of thirty — the reason F6 dominates F3 and F4."""
        ratio = get("aluminium_primary").value / get("aluminium_secondary").value
        assert ratio == pytest.approx(29.0, abs=1.0)


class TestApplication:
    def test_electricity_matches_the_report(self):
        """888 MWh x 0.727 = 645.6 tCO2e, reported as 646."""
        e = emissions(888_000, "kWh", "grid_electricity_in")
        assert e.as_("tCO2e") == pytest.approx(645.576)
        assert round(e.as_("tCO2e")) == 646

    def test_ingot_matches_the_report(self):
        """480 t x 15.1 = 7,248 tCO2e."""
        e = emissions(480, "t", "aluminium_primary")
        assert e.as_("tCO2e") == pytest.approx(7_248)

    def test_the_published_split_is_eight_and_ninety_two_percent(self):
        elec = emissions(888_000, "kWh", "grid_electricity_in").as_("tCO2e")
        mat = emissions(480, "t", "aluminium_primary").as_("tCO2e")
        baseline = elec + mat
        assert round(baseline) == 7_894
        assert elec / baseline == pytest.approx(0.08, abs=0.005)
        assert mat / baseline == pytest.approx(0.92, abs=0.005)

    def test_unit_within_dimension_does_not_matter(self):
        a = emissions(1, "MWh", "grid_electricity_in").si
        b = emissions(1000, "kWh", "grid_electricity_in").si
        assert a == pytest.approx(b)

    def test_zero_quantity_gives_zero(self):
        assert emissions(0, "t", "aluminium_primary").si == 0


class TestGuards:
    def test_unknown_factor_raises(self):
        with pytest.raises(FactorError, match="never inferred"):
            get("unobtainium")

    def test_wrong_dimension_raises(self):
        with pytest.raises(FactorError, match="consumes"):
            emissions(480, "t", "grid_electricity_in")

    def test_mass_factor_on_energy_raises(self):
        with pytest.raises(FactorError, match="consumes"):
            emissions(100, "kWh", "aluminium_primary")


class TestAttribution:
    def test_every_factor_carries_an_authority_and_version(self):
        for f in factors.REGISTRY.values():
            assert f.authority and f.version, f.key
            assert f.citation()

    def test_line_carries_tier_and_citation(self):
        m = Measured(value=480, unit="t", tier=Tier.DOCUMENTED, source="invoices")
        ln = line("Primary ingot", m, "aluminium_primary")
        assert ln.t == pytest.approx(7_248)
        assert ln.tier is Tier.DOCUMENTED
        assert "International Aluminium Institute" in ln.citation

    def test_total_sums_an_inventory(self):
        f = casting_unit()
        ingot = next(n for n in f.nodes if n.id == "in-ingot")
        lines = [
            line("Electricity", f.billing[0].electricity, "grid_electricity_in"),
            line("Primary ingot", ingot.quantity, "aluminium_primary"),
        ]
        assert round(total(lines).as_("tCO2e")) == 7_894

    def test_factor_set_is_versioned(self):
        assert factors.FACTOR_SET_VERSION
