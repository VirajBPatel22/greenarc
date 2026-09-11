"""Loss detection and ranking (F5)."""
import pytest

from domain import leaks
from domain.balance import billed_electricity, close
from domain.factors import line
from domain.leaks import Weights, assemble, rank
from domain.schema import Destination, LossClass, Node, NodeClass, Measured, Role, Tier
from domain.sec import facility_sec
from domain.units import Q

from .fixtures import casting_unit


def _detect(f=None):
    f = f or casting_unit()
    c = close(f)
    billed, tier = billed_electricity(f.billing)
    s = facility_sec(f, billed, tier)
    ingot = next(n for n in f.nodes if n.id == "in-ingot")
    lines = [
        line("Purchased electricity", f.billing[0].electricity, "grid_electricity_in"),
        line("Primary ingot", ingot.quantity, "aluminium_primary"),
    ]
    found = [x for x in (leaks.detect_closure(c), leaks.detect_efficiency(s)) if x]
    return found + leaks.detect_direct(lines) + leaks.detect_circularity(f)


class TestDetection:
    def test_all_expected_classes_are_found(self):
        classes = {l.loss_class for l in _detect()}
        assert LossClass.CLOSURE in classes
        assert LossClass.EFFICIENCY in classes
        assert LossClass.DIRECT in classes

    def test_closure_magnitude_is_the_gap_at_grid_intensity(self):
        l = leaks.detect_closure(close(casting_unit()))
        assert l.t == pytest.approx(156_192 / 1000 * 0.727, rel=1e-6)

    def test_closure_is_silent_when_the_balance_nearly_holds(self):
        f = casting_unit()
        tight = f.model_copy(update={"billing": [f.billing[0].model_copy(
            update={"electricity": Measured(value=750_000, unit="kWh",
                                            tier=Tier.DOCUMENTED)})]})
        assert leaks.detect_closure(close(tight)) is None

    def test_efficiency_carries_the_benchmark_citation(self):
        f = casting_unit()
        billed, tier = billed_electricity(f.billing)
        l = leaks.detect_efficiency(facility_sec(f, billed, tier))
        assert l.benchmark_gap == pytest.approx(0.287, abs=5e-4)
        assert l.evidence["citation"]

    def test_efficiency_is_silent_at_good_practice(self):
        f = casting_unit()
        good = f.model_copy(update={"billing": [f.billing[0].model_copy(
            update={"electricity": Measured(value=1150 * 600, unit="kWh",
                                            tier=Tier.DOCUMENTED)})]})
        billed, tier = billed_electricity(good.billing)
        assert leaks.detect_efficiency(facility_sec(good, billed, tier)) is None

    def test_direct_flags_the_ingot_at_ninety_two_percent(self):
        f = casting_unit()
        ingot = next(n for n in f.nodes if n.id == "in-ingot")
        lines = [
            line("Purchased electricity", f.billing[0].electricity, "grid_electricity_in"),
            line("Primary ingot", ingot.quantity, "aluminium_primary"),
        ]
        found = leaks.detect_direct(lines)
        assert len(found) == 1                      # electricity at 8% is below threshold
        assert found[0].t == pytest.approx(7_248)
        assert found[0].evidence["share"] == pytest.approx(0.92, abs=0.01)

    def test_circularity_ignores_a_stream_that_is_already_sold(self):
        assert not any(l.loss_class is LossClass.CIRCULARITY for l in _detect())

    def test_circularity_fires_on_a_landfilled_recoverable_stream(self):
        f = casting_unit()
        dross = next(n for n in f.nodes if n.id == "out-dross")
        fixed = dross.model_copy(update={
            "destination": Destination.LANDFILL,
            "quantity": Measured(value=60, unit="t", tier=Tier.ASSUMED),
        })
        f2 = f.model_copy(update={
            "nodes": [fixed if n.id == "out-dross" else n for n in f.nodes]})
        found = leaks.detect_circularity(f2)
        assert len(found) == 1
        l = found[0]
        assert l.evidence["route"] == "reprocess_feedstock"
        assert l.evidence["displaces"] == "aluminium_primary"
        # 60 t x 0.90 recovered, displacing primary at 15.1 tCO2e/t
        assert l.t == pytest.approx(60 * 0.90 * 15.1)


class TestRankingRegression:
    """An early version put a 144 t efficiency gap above a 7,248 t hotspot."""

    def test_the_dominant_source_ranks_first(self):
        top = assemble(_detect()).top
        assert top.loss.loss_class is LossClass.DIRECT
        assert top.t == pytest.approx(7_248)

    def test_ranking_is_ordered_by_score(self):
        scores = [s.score for s in assemble(_detect()).losses]
        assert scores == sorted(scores, reverse=True)

    def test_recoverability_is_not_renormalised_away(self):
        """Using the raw fraction keeps the lowest loss off exactly zero."""
        for s in assemble(_detect()).losses:
            assert s.components["recoverability"] == s.loss.recoverability
            assert s.components["actionability"] == s.loss.actionability


class TestScoring:
    def test_components_reconstruct_the_score(self):
        w = Weights()
        for s in assemble(_detect(), w).losses:
            expected = (w.magnitude * s.components["magnitude"]
                        + w.benchmark * s.components["benchmark"]
                        + w.recoverability * s.components["recoverability"]
                        + w.actionability * s.components["actionability"])
            assert s.score == pytest.approx(expected)

    def test_weights_must_sum_to_one(self):
        with pytest.raises(ValueError, match="sum to 1"):
            Weights(magnitude=0.9, benchmark=0.9,
                    recoverability=0.0, actionability=0.0)

    def test_weights_are_honoured(self):
        """All weight on actionability reorders the result."""
        w = Weights(magnitude=0.0, benchmark=0.0,
                    recoverability=0.0, actionability=1.0)
        top = assemble(_detect(), w).top
        assert top.loss.loss_class is LossClass.CLOSURE   # actionability 0.90

    def test_empty_input_is_handled(self):
        r = assemble([])
        assert r.losses == () and r.top is None and r.total_t == 0

    def test_ranking_is_deterministic(self):
        a = [s.loss.id for s in assemble(_detect()).losses]
        b = [s.loss.id for s in assemble(_detect()).losses]
        assert a == b

    def test_flat_series_normalises_to_one_not_zero(self):
        assert leaks._normalise([5.0, 5.0, 5.0]) == [1.0, 1.0, 1.0]

    def test_report_groups_by_class(self):
        r = assemble(_detect())
        assert len(r.of_class(LossClass.DIRECT)) == 1
        assert r.tier is Tier.ASSUMED          # weakest, via the closure loss
