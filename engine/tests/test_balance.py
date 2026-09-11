"""Energy balance closure tests (feature F3).

The worked example in Section 4 of the ideation report is a published
commitment. These tests hold the engine to it.
"""

import pytest
from pydantic import ValidationError

from domain.balance import attributable_demand, close
from domain.schema import (
    BillingPeriod, Facility, Measured, Node, NodeClass, Role, Tier, weakest,
)
from domain.units import Q

from .fixtures import TARIFF_INR_PER_KWH, casting_unit


class TestPublishedWorkedExample:
    """Section 4 of the report. If these fail, the report is wrong."""

    def test_attributable_demand(self):
        assert close(casting_unit()).attributable_kwh == pytest.approx(731_808)

    def test_billed_demand(self):
        assert close(casting_unit()).billed_kwh == pytest.approx(888_000)

    def test_closure_gap(self):
        assert close(casting_unit()).gap_kwh == pytest.approx(156_192)

    def test_closure_fraction(self):
        assert close(casting_unit()).rho == pytest.approx(0.176, abs=5e-4)

    def test_gap_cost_in_rupees(self):
        cost = close(casting_unit()).gap_cost(TARIFF_INR_PER_KWH)
        assert cost == pytest.approx(1_171_440)
        assert 11.0 < cost / 1e5 < 12.0      # "some Rs. 11.7 lakh"

    def test_gap_is_reported_as_material(self):
        assert close(casting_unit()).is_material

    def test_per_asset_breakdown_sums_to_the_total(self):
        c = close(casting_unit())
        assert sum(d.kwh for d in c.per_asset) == pytest.approx(c.attributable_kwh)

    def test_melting_furnace_dominates(self):
        c = close(casting_unit())
        biggest = max(c.per_asset, key=lambda d: d.kwh)
        assert biggest.name == "Melting furnace"
        assert biggest.kwh / c.attributable_kwh > 0.70


class TestClosureIdentity:
    """The balance must hold exactly, not approximately."""

    def test_attributable_plus_gap_equals_billed(self):
        c = close(casting_unit())
        assert (c.attributable + c.gap).si == pytest.approx(c.billed.si)

    def test_rho_is_the_gap_over_the_bill(self):
        c = close(casting_unit())
        assert c.rho == pytest.approx(c.gap_kwh / c.billed_kwh)

    def test_a_fully_explained_plant_has_no_gap(self):
        f = _facility(nodes=[_unit("u", 100, 1000, 1.0)], billed_kwh=100_000)
        c = close(f)
        assert c.gap_kwh == pytest.approx(0.0)
        assert c.rho == pytest.approx(0.0)
        assert not c.is_material

    def test_over_declared_assets_give_a_negative_gap(self):
        """More declared than billed is a data error, and must surface as one."""
        f = _facility(nodes=[_unit("u", 100, 1000, 1.0)], billed_kwh=50_000)
        c = close(f)
        assert c.gap_kwh < 0
        assert not c.is_material

    def test_gap_scales_with_an_undeclared_load(self):
        base = close(_facility([_unit("a", 100, 1000, 1.0)], 150_000)).gap_kwh
        more = close(_facility([_unit("a", 100, 1000, 1.0)], 200_000)).gap_kwh
        assert more - base == pytest.approx(50_000)


class TestMateriality:
    @pytest.mark.parametrize("billed,expected", [
        (100_000, False),    # rho = 0
        (104_000, False),    # rho = 3.8%, inside nameplate tolerance
        (106_000, True),     # rho = 5.7%
        (200_000, True),     # rho = 50%
    ])
    def test_five_percent_threshold(self, billed, expected):
        f = _facility([_unit("u", 100, 1000, 1.0)], billed)
        assert close(f).is_material is expected


class TestProvenance:
    def test_closure_inherits_the_weakest_tier(self):
        """An assumed auxiliary load drags the whole result to T3."""
        assert close(casting_unit()).tier is Tier.ASSUMED

    def test_all_documented_inputs_give_a_documented_result(self):
        f = _facility([_unit("u", 100, 1000, 1.0, tier=Tier.DOCUMENTED)],
                      150_000, tier=Tier.DOCUMENTED)
        assert close(f).tier is Tier.DOCUMENTED

    def test_weakest_ordering(self):
        assert weakest(Tier.MEASURED, Tier.DOCUMENTED) is Tier.DOCUMENTED
        assert weakest(Tier.DOCUMENTED, Tier.ASSUMED) is Tier.ASSUMED
        assert weakest(Tier.DERIVED, Tier.ASSUMED, Tier.MEASURED) is Tier.ASSUMED


class TestSchemaGuards:
    def test_partial_rating_is_refused(self):
        with pytest.raises(ValidationError, match="partial rating"):
            Node(id="u", name="u", role=Role.PROCESS,
                 node_class=NodeClass.MOTOR, rated_kw=100)

    def test_process_unit_with_no_basis_is_refused(self):
        with pytest.raises(ValidationError, match="neither a nameplate rating"):
            Node(id="u", name="u", role=Role.PROCESS, node_class=NodeClass.MOTOR)

    def test_rating_and_quantity_together_are_refused(self):
        with pytest.raises(ValidationError, match="both a rating and a"):
            Node(id="u", name="u", role=Role.PROCESS, node_class=NodeClass.MOTOR,
                 rated_kw=100, hours_per_year=1000, load_factor=0.5,
                 quantity=Measured(value=1, unit="kWh"))

    def test_load_factor_above_one_is_refused(self):
        with pytest.raises(ValidationError):
            Node(id="u", name="u", role=Role.PROCESS, node_class=NodeClass.MOTOR,
                 rated_kw=100, hours_per_year=1000, load_factor=1.5)

    def test_unknown_unit_is_refused(self):
        with pytest.raises(ValidationError):
            Measured(value=1, unit="furlongs")

    def test_facility_with_no_bill_cannot_be_closed(self):
        f = Facility(id="f", name="f", sector="s",
                     nodes=[_unit("u", 100, 1000, 1.0)], billing=[])
        with pytest.raises(ValueError, match="no billing period"):
            close(f)

    def test_zero_billed_electricity_is_refused(self):
        with pytest.raises(ValueError, match="must be positive"):
            close(_facility([_unit("u", 100, 1000, 1.0)], 0))


class TestDeterminism:
    def test_repeated_assessment_is_identical(self):
        a, b = close(casting_unit()), close(casting_unit())
        assert (a.attributable_kwh, a.billed_kwh, a.gap_kwh, a.rho) == \
               (b.attributable_kwh, b.billed_kwh, b.gap_kwh, b.rho)

    def test_node_order_does_not_change_the_total(self):
        f = casting_unit()
        shuffled = f.model_copy(update={"nodes": list(reversed(f.nodes))})
        assert attributable_demand(shuffled)[0].si == \
               pytest.approx(attributable_demand(f)[0].si)


# ---------------------------------------------------------------- helpers

def _unit(node_id, kw, hours, lf, tier=Tier.DERIVED) -> Node:
    return Node(id=node_id, name=node_id, role=Role.PROCESS,
                node_class=NodeClass.MOTOR, rated_kw=kw,
                hours_per_year=hours, load_factor=lf, tier=tier)


def _facility(nodes, billed_kwh, tier=Tier.DOCUMENTED) -> Facility:
    return Facility(
        id="f", name="test", sector="test", nodes=nodes,
        billing=[BillingPeriod(
            label="test",
            electricity=Measured(value=billed_kwh, unit="kWh", tier=tier),
        )],
    )
