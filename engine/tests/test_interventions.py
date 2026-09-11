"""Intervention catalogue and generation (F6, F7)."""
import pytest

from domain import interventions as iv
from domain.interventions import Family, generate, substitution_for
from domain.schema import Destination, Measured, Node, NodeClass, Role, Tier

from .fixtures import MELTED_TOTAL_T, TARIFF_INR_PER_KWH, casting_unit


def _opps(f=None):
    return generate(f or casting_unit(), TARIFF_INR_PER_KWH, MELTED_TOTAL_T)


def _by_key(k, f=None):
    return next(o for o in _opps(f) if o.key == k)


class TestApplicability:
    """Stage 1. A measure must not fire on equipment it does not suit."""

    def test_exactly_the_expected_measures_are_offered(self):
        assert {o.key for o in _opps()} == {
            "air_leak_repair", "compressor_vsd",
            "holding_insulation", "charge_preheat", "secondary_aluminium",
        }

    def test_holding_furnace_measure_does_not_fire_on_the_melting_furnace(self):
        """Standing-loss insulation is specific to a furnace held through idle."""
        hosts = [o.node_id for o in _opps() if o.key == "holding_insulation"]
        assert hosts == ["u-hold"]

    def test_steel_and_pet_substitutions_do_not_fire_on_aluminium(self):
        """Both are a mass; dimension alone would let them match."""
        keys = {o.key for o in _opps()}
        assert "secondary_steel" not in keys and "recycled_pet" not in keys

    def test_a_material_without_a_declared_factor_gets_no_substitution(self):
        f = casting_unit()
        anon = next(n for n in f.nodes if n.id == "in-ingot").model_copy(
            update={"factor_key": None})
        f2 = f.model_copy(update={
            "nodes": [anon if n.id == "in-ingot" else n for n in f.nodes]})
        assert not [o for o in _opps(f2) if o.family is Family.MATERIAL]


class TestQuantification:
    """Stage 2, against the published bundle."""

    def test_air_leak_repair(self):
        o = _by_key("air_leak_repair")
        assert o.energy_saved_kwh == pytest.approx(80_808 * 0.22)
        assert o.t == pytest.approx(12.9, abs=0.1)
        assert o.annual_saving == pytest.approx(1.33e5, rel=0.01)

    def test_compressor_drive_uses_the_affinity_law(self):
        o = _by_key("compressor_vsd")
        assert o.energy_saved_kwh == pytest.approx(80_808 * 0.5 * (1 - 0.8 ** 3))
        assert o.t == pytest.approx(14.3, abs=0.1)

    def test_holding_insulation(self):
        o = _by_key("holding_insulation")
        assert o.energy_saved_kwh == pytest.approx(108_000 * 0.30)
        assert o.t == pytest.approx(23.6, abs=0.1)

    def test_charge_preheat(self):
        assert _by_key("charge_preheat").t == pytest.approx(29.8, abs=0.2)

    def test_energy_measures_clear_the_ten_percent_threshold(self):
        kwh = sum(o.energy_saved_kwh for o in _opps())
        assert kwh == pytest.approx(110_900, rel=0.01)
        assert kwh / 888_000 > 0.10

    def test_total_capital_matches_the_published_bundle(self):
        assert sum(o.capex for o in _opps()) == pytest.approx(14.85e5, rel=0.01)


class TestCeilings:
    """Stage 3. Every measure states its limit and what sets it."""

    def test_every_catalogue_entry_declares_a_ceiling_and_constraints(self):
        for m in iv.CATALOGUE:
            assert m.ceiling and m.constraints, m.key
        for s in iv.SUBSTITUTIONS:
            assert s.ceiling and s.constraints, s.key

    def test_substitution_is_capped_by_the_technical_ceiling(self):
        """A 95% target cannot exceed the 60% impurity limit."""
        f = casting_unit()
        node = next(n for n in f.nodes if n.id == "in-ingot")
        sub = next(s for s in iv.SUBSTITUTIONS if s.key == "secondary_aluminium")
        o = substitution_for(node, sub, MELTED_TOTAL_T, target_share=0.95)
        assert o.evidence["target_share"] == sub.max_share == 0.60

    def test_no_substitution_when_already_above_target(self):
        f = casting_unit()
        node = next(n for n in f.nodes if n.id == "in-ingot")
        sub = next(s for s in iv.SUBSTITUTIONS if s.key == "secondary_aluminium")
        assert substitution_for(node, sub, MELTED_TOTAL_T, target_share=0.30) is None

    def test_switched_tonnage_never_exceeds_what_is_purchased(self):
        o = _by_key("secondary_aluminium")
        assert o.evidence["switched_t"] <= 480


class TestMaterialSubstitution:
    def test_uses_the_difference_between_the_two_factors(self):
        o = _by_key("secondary_aluminium")
        switched = o.evidence["switched_t"]
        assert o.t == pytest.approx(switched * (15.1 - 0.52))

    def test_secondary_metal_is_cheaper_so_the_saving_is_positive(self):
        o = _by_key("secondary_aluminium")
        assert o.annual_saving > 0
        assert o.payback_months < 6

    def test_it_dominates_every_energy_measure_combined(self):
        """The reason the brief asks for circular alternatives, not efficiency."""
        opps = _opps()
        material = sum(o.t for o in opps if o.family is Family.MATERIAL)
        energy = sum(o.t for o in opps if o.family is Family.EQUIPMENT)
        assert material > 15 * energy


class TestCosting:
    """Stage 4."""

    def test_payback_is_capital_over_annual_saving(self):
        for o in _opps():
            assert o.payback_months == pytest.approx(o.capex / o.annual_saving * 12)

    def test_opex_is_netted_off_the_saving(self):
        o = _by_key("charge_preheat")
        gross = o.energy_saved_kwh * TARIFF_INR_PER_KWH
        assert o.annual_saving == pytest.approx(gross - o.opex_delta)
        assert o.opex_delta > 0

    def test_capital_scales_with_equipment_size(self):
        """A drive on a 74 kW machine costs more than on 37 kW, but not double."""
        small = _by_key("compressor_vsd").capex
        f = casting_unit()
        big = next(n for n in f.nodes if n.id == "u-comp").model_copy(
            update={"rated_kw": 74.0})
        f2 = f.model_copy(update={
            "nodes": [big if n.id == "u-comp" else n for n in f.nodes]})
        scaled = _by_key("compressor_vsd", f2).capex
        assert small < scaled < 2 * small

    def test_every_measure_repays_within_its_life(self):
        for o in _opps():
            assert o.repays_within, o.key


class TestWasteValorisation:
    def test_a_landfilled_recoverable_stream_yields_a_measure(self):
        f = casting_unit()
        dross = next(n for n in f.nodes if n.id == "out-dross").model_copy(update={
            "destination": Destination.LANDFILL,
            "quantity": Measured(value=60, unit="t", tier=Tier.ASSUMED),
        })
        f2 = f.model_copy(update={
            "nodes": [dross if n.id == "out-dross" else n for n in f.nodes]})
        waste = [o for o in _opps(f2) if o.family is Family.WASTE]
        assert len(waste) == 1
        assert waste[0].t == pytest.approx(60 * 0.90 * 15.1)

    def test_a_stream_already_sold_yields_nothing(self):
        assert not [o for o in _opps() if o.family is Family.WASTE]


class TestDeterminism:
    def test_repeated_generation_is_identical(self):
        a = [(o.key, o.node_id, round(o.t, 9)) for o in _opps()]
        b = [(o.key, o.node_id, round(o.t, 9)) for o in _opps()]
        assert a == b
