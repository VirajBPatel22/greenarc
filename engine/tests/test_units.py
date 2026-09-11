"""Unit registry tests.

A unit bug is the most likely way this system produces an absurd number on a
projector, so these are the first tests in the suite.
"""

import pytest

from domain.units import (
    Dimension, Q, UnitError, convert, dimension_of, energy_from_rating,
    from_si, to_si,
)


class TestConversion:
    def test_kwh_to_joule(self):
        assert to_si(1, "kWh") == pytest.approx(3.6e6)

    def test_round_trip_preserves_value(self):
        for unit in ("kWh", "MWh", "GJ", "toe", "t", "lakh", "tCO2e", "SCM"):
            assert from_si(to_si(1234.5, unit), unit) == pytest.approx(1234.5)

    @pytest.mark.parametrize(
        "value,src,dst,expected",
        [
            (1, "MWh", "kWh", 1_000),
            (1, "t", "kg", 1_000),
            (1, "tCO2e", "kgCO2e", 1_000),
            (1, "lakh", "INR", 100_000),
            (1, "crore", "lakh", 100),
            (1, "h", "s", 3_600),
            (1, "kW", "W", 1_000),
            (1, "L", "m3", 0.001),
        ],
    )
    def test_known_conversions(self, value, src, dst, expected):
        assert convert(value, src, dst) == pytest.approx(expected)

    def test_indian_scale_words_are_units(self):
        """`lakh` and `crore` are a real source of error, so they are modelled."""
        assert convert(25.24, "lakh", "INR") == pytest.approx(2_524_000)


class TestDimensionSafety:
    def test_cross_dimension_conversion_is_refused(self):
        with pytest.raises(UnitError, match="cannot convert"):
            convert(1, "kWh", "kg")

    def test_unknown_unit_is_refused(self):
        with pytest.raises(UnitError, match="unknown unit"):
            to_si(1, "furlongs")

    def test_adding_energy_to_mass_raises(self):
        with pytest.raises(UnitError, match="cannot add"):
            Q.of(1, "kWh") + Q.of(1, "kg")

    def test_expressing_energy_in_a_mass_unit_raises(self):
        with pytest.raises(UnitError):
            Q.of(1, "kWh").as_("t")

    def test_same_dimension_different_units_add_cleanly(self):
        total = Q.of(1, "MWh") + Q.of(500, "kWh")
        assert total.as_("kWh") == pytest.approx(1_500)

    def test_dimension_lookup(self):
        assert dimension_of("kWh") is Dimension.ENERGY
        assert dimension_of("SCM") is Dimension.VOLUME
        assert dimension_of("lakh") is Dimension.CURRENCY


class TestAssetEnergy:
    def test_matches_the_published_melting_furnace(self):
        """300 kW x 3,200 h x 0.55 = 528,000 kWh (Table 4 of the report)."""
        e = energy_from_rating(rated_kw=300, hours=3200, load_factor=0.55)
        assert e.as_("kWh") == pytest.approx(528_000)

    def test_zero_load_factor_yields_zero(self):
        assert energy_from_rating(300, 3200, 0.0).as_("kWh") == 0

    @pytest.mark.parametrize("bad", [-0.1, 1.1, 2.0])
    def test_load_factor_outside_unit_interval_raises(self, bad):
        with pytest.raises(ValueError, match="load factor"):
            energy_from_rating(300, 3200, bad)

    def test_negative_rating_raises(self):
        with pytest.raises(ValueError, match="non-negative"):
            energy_from_rating(-1, 3200, 0.5)

    def test_energy_scales_linearly_in_each_factor(self):
        base = energy_from_rating(100, 1000, 0.5).si
        assert energy_from_rating(200, 1000, 0.5).si == pytest.approx(2 * base)
        assert energy_from_rating(100, 2000, 0.5).si == pytest.approx(2 * base)
        assert energy_from_rating(100, 1000, 1.0).si == pytest.approx(2 * base)
