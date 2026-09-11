"""Waste routing: eligibility is decided on properties, never on names."""
import pytest

from domain import routes
from domain.routes import Tier as RTier
from domain.schema import Destination, Node, NodeClass, Role


def heat(temp=None, dest=Destination.VENTED):
    return Node(id="h", name="Waste heat", role=Role.OUTPUT,
                node_class=NodeClass.WASTE_HEAT, temperature_c=temp, destination=dest)


def scrap(contam=None, dest=Destination.LANDFILL):
    return Node(id="s", name="Scrap", role=Role.OUTPUT,
                node_class=NodeClass.SOLID_WASTE, contamination=contam, destination=dest)


class TestTemperatureBands:
    def test_high_grade_heat_reaches_recovery_routes(self):
        keys = {r.key for r in routes.eligible(heat(300))}
        assert {"economiser", "air_preheater", "absorption_chiller", "orc"} <= keys

    def test_low_grade_heat_only_preheats(self):
        keys = {r.key for r in routes.eligible(heat(90))}
        assert keys == {"water_preheat"}

    def test_orc_needs_more_than_the_economiser(self):
        assert "orc" not in {r.key for r in routes.eligible(heat(160))}
        assert "economiser" in {r.key for r in routes.eligible(heat(160))}

    def test_undeclared_temperature_yields_nothing(self):
        """We cannot claim a route we cannot justify."""
        assert routes.eligible(heat(None)) == ()

    @pytest.mark.parametrize("t", [149.9, 400.1])
    def test_band_edges_exclude(self, t):
        assert "economiser" not in {r.key for r in routes.eligible(heat(t))}

    @pytest.mark.parametrize("t", [150.0, 400.0])
    def test_band_edges_are_inclusive(self, t):
        assert "economiser" in {r.key for r in routes.eligible(heat(t))}


class TestContamination:
    def test_clean_scrap_can_be_remelted_in_house(self):
        assert "inhouse_remelt" in {r.key for r in routes.eligible(scrap("low"))}

    def test_dirty_scrap_cannot(self):
        keys = {r.key for r in routes.eligible(scrap("high"))}
        assert "inhouse_remelt" not in keys
        assert "external_secondary" in keys

    def test_unknown_contamination_fails_a_limit(self):
        assert "inhouse_remelt" not in {r.key for r in routes.eligible(scrap(None))}


class TestPreference:
    def test_best_route_is_highest_in_the_hierarchy(self):
        best = routes.best(scrap("low"))
        assert best.key == "reprocess_feedstock"
        assert best.tier is RTier.REUSE

    def test_ties_break_on_recovery_fraction(self):
        elig = routes.eligible(heat(300))
        recovery = [r.tier for r in elig]
        assert recovery == sorted(recovery)

    def test_no_route_for_an_unroutable_stream(self):
        n = Node(id="p", name="Product", role=Role.OUTPUT,
                 node_class=NodeClass.PRODUCT, destination=Destination.PRODUCT)
        assert routes.best(n) is None


class TestDiscard:
    @pytest.mark.parametrize("d,expected", [
        (Destination.LANDFILL, True), (Destination.DRAIN, True),
        (Destination.FLARE, True), (Destination.VENTED, True),
        (Destination.SOLD, False), (Destination.REUSED_INTERNALLY, False),
        (Destination.PRODUCT, False),
    ])
    def test_discarded_destinations(self, d, expected):
        assert routes.is_discarded(scrap("low", d)) is expected


class TestLoopClosure:
    def test_a_route_that_displaces_an_input_closes_a_loop(self):
        remelt = next(r for r in routes.ROUTES if r.key == "inhouse_remelt")
        assert routes.closes_a_loop(remelt)
        assert remelt.displaces == "aluminium_primary"

    def test_external_recovery_does_not_close_the_loop(self):
        ext = next(r for r in routes.ROUTES if r.key == "external_secondary")
        assert not routes.closes_a_loop(ext)

    def test_every_route_has_a_sane_recovery_fraction(self):
        for r in routes.ROUTES:
            assert 0.0 < r.recovery_fraction <= 1.0, r.key
