"""Engineering relations used to quantify a saving.

Separated from the catalogue so the relations can be tested against their
closed-form values without any facility data present. These are the formulas
named in Section 8.4 of the report; none of them is a tabulated rule of thumb.
"""

from __future__ import annotations

import math

#: Cost-capacity exponent for the six-tenths rule. Standard in process
#: engineering cost estimation.
SIX_TENTHS = 0.6


def vsd_saving_fraction(flow_ratio: float) -> float:
    """Fractional power saving from throttling a centrifugal machine by speed.

    The affinity laws give power as proportional to the cube of flow, so
    reducing flow from Q1 to Q2 leaves (Q2/Q1)^3 of the power::

        eta = 1 - (Q2/Q1)^3

    Equation (5) of the report. `flow_ratio` is Q2/Q1.
    """
    if not 0.0 < flow_ratio <= 1.0:
        raise ValueError(f"flow ratio must lie in (0, 1], got {flow_ratio}")
    return 1.0 - flow_ratio ** 3


def part_load_saving(flow_ratio: float, part_load_hours_fraction: float) -> float:
    """Speed-control saving averaged over a duty cycle.

    A drive only saves while the machine is actually throttled, so the affinity
    saving applies to the share of running hours spent at part load.
    """
    if not 0.0 <= part_load_hours_fraction <= 1.0:
        raise ValueError("part-load hours fraction must lie in [0, 1]")
    return vsd_saving_fraction(flow_ratio) * part_load_hours_fraction


def sensible_heat_kw(mass_flow_kg_s: float, cp_kj_kg_k: float,
                     delta_t_k: float, effectiveness: float) -> float:
    """Duty recovered by a heat exchanger on a sensible stream::

        Q = m_dot * cp * dT * epsilon

    Returned in kilowatts, since cp is given in kJ/kg/K.
    """
    if mass_flow_kg_s < 0 or cp_kj_kg_k <= 0:
        raise ValueError("mass flow must be non-negative and cp positive")
    if not 0.0 <= effectiveness <= 1.0:
        raise ValueError(f"effectiveness must lie in [0, 1], got {effectiveness}")
    if delta_t_k < 0:
        raise ValueError("temperature difference must be non-negative")
    return mass_flow_kg_s * cp_kj_kg_k * delta_t_k * effectiveness


def annual_energy_kwh(duty_kw: float, hours: float) -> float:
    if duty_kw < 0 or hours < 0:
        raise ValueError("duty and hours must be non-negative")
    return duty_kw * hours


def scale_capex(base_cost: float, base_capacity: float, capacity: float,
                exponent: float = SIX_TENTHS) -> float:
    """Cost of equipment at a different size, by the six-tenths rule::

        C2 = C1 * (S2 / S1) ** n

    Capital cost rises more slowly than capacity, so a quote for one size is
    a poor estimate for another without this correction.
    """
    if base_cost < 0:
        raise ValueError("base cost must be non-negative")
    if base_capacity <= 0 or capacity <= 0:
        raise ValueError("capacities must be positive")
    return base_cost * (capacity / base_capacity) ** exponent


def payback_months(capex: float, annual_saving: float) -> float:
    """Simple payback. Infinite where a measure does not repay."""
    if capex < 0:
        raise ValueError("capital cost must be non-negative")
    if annual_saving <= 0:
        return math.inf
    return capex / annual_saving * 12.0


def capital_recovery_factor(rate: float, years: int) -> float:
    """Annualises a capital sum::

        CRF = r(1+r)^n / ((1+r)^n - 1)

    Used by the abatement cost of Equation (8). A zero rate degenerates to
    straight-line recovery.
    """
    if years <= 0:
        raise ValueError("life must be a positive number of years")
    if rate < 0:
        raise ValueError("discount rate must be non-negative")
    if rate == 0:
        return 1.0 / years
    g = (1.0 + rate) ** years
    return rate * g / (g - 1.0)
