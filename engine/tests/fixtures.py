"""The worked example from Section 4 of the report, as data.

These figures are published, so the engine is expected to reproduce them
exactly. If a test here fails, either the engine is wrong or the report is.
"""
from domain.schema import (
    BillingPeriod, Destination, Facility, Measured, Node, NodeClass, Role, Tier,
)


def casting_unit() -> Facility:
    doc = Tier.DOCUMENTED
    der = Tier.DERIVED
    return Facility(
        id="fac-001",
        name="Illustrative casting unit",
        sector="non_ferrous_casting",
        district="Rajkot",
        contract_demand_kva=150,
        product_unit="t",
        product_output=Measured(value=600, unit="t", tier=doc,
                                source="despatch register"),
        nodes=[
            Node(id="in-grid", name="Grid supply", role=Role.INPUT,
                 node_class=NodeClass.GRID_SUPPLY, tier=doc),
            Node(id="in-ingot", name="Primary aluminium ingot", role=Role.INPUT,
                 node_class=NodeClass.MATERIAL, tier=doc,
                 factor_key="aluminium_primary",
                 quantity=Measured(value=480, unit="t", tier=doc,
                                   source="purchase invoices")),
            Node(id="u-melt", name="Melting furnace", role=Role.PROCESS,
                 node_class=NodeClass.FURNACE,
                 rated_kw=300, hours_per_year=3200, load_factor=0.55, tier=der),
            Node(id="u-hold", name="Holding furnaces", role=Role.PROCESS,
                 node_class=NodeClass.HOLDING_FURNACE,
                 rated_kw=60, hours_per_year=6000, load_factor=0.30, tier=der),
            Node(id="u-comp", name="Air compressor", role=Role.PROCESS,
                 node_class=NodeClass.COMPRESSOR,
                 rated_kw=37, hours_per_year=5200, load_factor=0.42, tier=der),
            Node(id="u-aux", name="Lighting and auxiliaries", role=Role.PROCESS,
                 node_class=NodeClass.AUXILIARY,
                 quantity=Measured(value=15000, unit="kWh", tier=Tier.ASSUMED),
                 tier=Tier.ASSUMED),
            Node(id="out-cast", name="Castings", role=Role.OUTPUT,
                 node_class=NodeClass.PRODUCT, tier=doc,
                 destination=Destination.PRODUCT),
            Node(id="out-dross", name="Dross and returns", role=Role.OUTPUT,
                 node_class=NodeClass.SOLID_WASTE, tier=Tier.ASSUMED,
                 destination=Destination.SOLD, contamination="low"),
        ],
        billing=[BillingPeriod(
            label="2025-26",
            electricity=Measured(value=888000, unit="kWh", tier=doc,
                                 source="12 monthly bills"),
        )],
    )


TARIFF_INR_PER_KWH = 7.50
MELTED_TOTAL_T = 780.0
