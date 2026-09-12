# GreenArc — Dashboard Formulas & Data Mapping

Every number on the dashboard comes from the engine (`engine/domain/`). The engine has **202 passing tests** and is already complete. This document maps every formula to the dashboard KPI it powers, and shows exactly which SQLite columns feed into it.

---

## The 9 Core Equations

### Equation 1: Energy Balance Closure

> *"How much energy is the plant paying for that no declared machine explains?"*

$$E_{attr} = \sum_{i} P_i \times h_i \times \lambda_i$$

$$D_{cl} = E_{billed} - E_{attr}$$

$$\rho = \frac{D_{cl}}{E_{billed}}$$

| Symbol | Meaning | SQLite Source |
|---|---|---|
| $P_i$ | Rated power of machine $i$ (kW) | `node.rated_kw` |
| $h_i$ | Annual running hours | `node.hours_per_year` |
| $\lambda_i$ | Load factor (0–1) | `node.load_factor` |
| $E_{billed}$ | Total billed electricity (kWh) | `SUM(billing_period.electricity_value)` |
| $E_{attr}$ | Attributable demand | Computed |
| $D_{cl}$ | Closure gap (unexplained energy) | Computed |
| $\rho$ | Gap as fraction of billed | Computed |

> [!IMPORTANT]
> If $\rho > 5\%$, the gap is "material" — worth investigating. The worked example gives **17.6%** (156,192 kWh unexplained out of 888,000 kWh billed).

**Dashboard KPI → "Closure Gap" tile** shows $\rho$ as a percentage + $D_{cl}$ in kWh.

---

### Equation 2: Emission Factors

> *"How much CO₂ does each unit of energy or material produce?"*

$$E_{CO2} = Q \times f$$

| Symbol | Meaning | SQLite Source |
|---|---|---|
| $Q$ | Quantity consumed (kWh, kg, m³) | From machines & bills |
| $f$ | Emission factor (kgCO₂e per unit) | `emission_factors.value` |

Each factor carries:
- **Authority** (e.g. "CEA India", "DEFRA 2024") → `emission_factors.authority`
- **Version** → `emission_factors.version`
- **Citation URL** → `emission_factors.url`

**Dashboard KPI → "Annual Emissions" tile** shows $\sum E_{CO2}$ in tCO₂e/yr.

The worked example:
| Source | tCO₂e | Share |
|---|---|---|
| Electricity (grid) | 646 | 8% |
| Embodied (materials) | 7,248 | 92% |
| **Total Baseline** | **7,894** | 100% |

---

### Equation 3: Specific Energy Consumption (SEC)

> *"How much energy does this plant use per tonne of product vs the industry benchmark?"*

$$SEC = \frac{E_{total}}{Q_{product}}$$

$$\gamma = \frac{SEC_{actual} - SEC_{bench}}{SEC_{bench}}$$

| Symbol | Meaning | SQLite Source |
|---|---|---|
| $E_{total}$ | Total billed energy (kWh) | `SUM(billing_period.electricity_value)` |
| $Q_{product}$ | Annual product output (tonnes) | `facility.product_value` |
| $SEC_{bench}$ | Published benchmark for sector | Hardcoded in `sec.py` |
| $\gamma$ | Percentage above benchmark | Computed |

**Dashboard Component → "SEC Gauge"** shows:
- Actual SEC: **1,480 kWh/t**
- Benchmark: **1,150 kWh/t**
- $\gamma$ = **28.7%** above benchmark
- Recoverable: $(1480 - 1150) \times 600 = 198{,}000$ kWh

---

### Equation 4: Loss Ranking (Composite Score)

> *"Which losses matter most? Rank them."*

$$S = w_1 \hat{E} + w_2 \hat{\gamma} + w_3 \hat{r} + w_4 \hat{a}$$

| Weight | Value | Term |
|---|---|---|
| $w_1$ (magnitude) | **0.50** | How big is the loss in tCO₂e? |
| $w_2$ (benchmark gap) | **0.20** | How far above good practice? |
| $w_3$ (recoverability) | **0.20** | How much is technically retrievable? |
| $w_4$ (actionability) | **0.10** | How cheaply can they start? |

**4 Loss Classes:**

| Class | What It Detects | Example |
|---|---|---|
| **L1 — Closure** | Energy the meter charges but no machine explains | Compressed air leaks, faulty wiring |
| **L2 — Efficiency** | SEC above benchmark | Oversized motors, poor insulation |
| **L3 — Direct Hotspot** | A single source >15% of total emissions | Aluminium ingot embodied carbon |
| **L4 — Circularity** | A waste hierarchy route exists | Switch to recycled feedstock |

**Dashboard → "Top Losses" chart** renders these ranked by score.

---

### Equation 5: VSD / Affinity Law Saving

> *"How much power does a Variable Speed Drive save on a pump or compressor?"*

$$\eta = 1 - \left(\frac{Q_2}{Q_1}\right)^3$$

If a compressor runs at 70% flow for 60% of its hours:

$$\text{saving} = \left(1 - 0.7^3\right) \times 0.6 = 0.657 \times 0.6 = 39.4\%$$

SQLite source: not stored — the affinity-law inputs are catalogue parameters in `interventions.py`, applied to `node.rated_kw` and `node.hours_per_year`

---

### Equation 6: Heat Recovery

> *"How much energy can a heat exchanger recover from a hot exhaust?"*

$$\dot{Q} = \dot{m} \times c_p \times \Delta T \times \varepsilon$$

| Symbol | Unit | Meaning |
|---|---|---|
| $\dot{m}$ | kg/s | Mass flow rate |
| $c_p$ | kJ/kg·K | Specific heat capacity |
| $\Delta T$ | K | Temperature difference |
| $\varepsilon$ | 0–1 | Heat exchanger effectiveness |

---

### Equation 7: Payback Period

$$\text{Payback (months)} = \frac{CAPEX}{\text{Annual Saving}} \times 12$$

**Dashboard KPI → "Free Abatement" tile** shows annual saving from all measures with negative MAC (they pay for themselves).

---

### Equation 8: Marginal Abatement Cost (MAC)

> *"What does it cost to abate one tonne of CO₂?"*

$$MAC = \frac{C_{cap} \times CRF(r, n) + \Delta C_{op}}{\Delta E}$$

Where the Capital Recovery Factor is:

$$CRF = \frac{r(1+r)^n}{(1+r)^n - 1}$$

| Symbol | Meaning | Default |
|---|---|---|
| $C_{cap}$ | Capital cost (₹) | From intervention catalogue |
| $r$ | Discount rate | 10% |
| $n$ | Equipment life (years) | Per intervention |
| $\Delta C_{op}$ | Change in operating cost (₹/yr) | Energy saving × tariff |
| $\Delta E$ | Abatement (tCO₂e/yr) | Computed |

> [!TIP]
> **MAC < 0** means the measure *saves* more money than it costs. These sit below the zero line on the MACC chart — **free money**.

**Dashboard → MACC Chart** orders all interventions left-to-right by MAC. Width = abatement volume, Height = cost per tonne.

---

### Equation 9: Bundle & Scheme Eligibility

The bundler selects interventions from cheapest MAC first until:

$$\frac{\text{Total Energy Saved}}{E_{billed}} \geq \text{Scheme Threshold (10\%)}$$

Then it checks subsidy eligibility:

$$\text{Support} = \min(CAPEX \times \text{support\_rate},\ \text{max\_support})$$

**Dashboard KPI → "Capital Required" tile** shows:
- Gross CAPEX: ₹14,85,000
- Net (after subsidy): reduced amount
- Scheme: ADEETIE — interest subvention (5% micro/small, 3% medium); ₹11,13,750 on the worked example, per `macc.py`

---

## Dashboard KPI → Formula → SQLite Mapping

| Dashboard Tile | Formula | Engine Module | Key SQLite Tables |
|---|---|---|---|
| **Annual Emissions** (7,894 tCO₂e) | Eq 2: $\sum Q \times f$ | `factors.py` | `billing_period`, `node` (factors are in `factors.py`, not a table) |
| **Capital Required** (₹14.85L) | Eq 9: Bundle CAPEX | `macc.py` | `assessment.document → bundle` |
| **Free Abatement** (₹24.35L/yr) | Eq 7+8: MAC < 0 measures | `macc.py`, `physics.py` | `assessment.document → macc` |
| **Closure Gap** (17.6%) | Eq 1: $\rho = D_{cl} / E_{billed}$ | `balance.py` | `billing_period`, `node` |
| **SEC Gauge** (1,480 vs 1,150) | Eq 3: $SEC = E/Q$ | `sec.py` | `billing_period`, `facility.product_value` |
| **Top Losses Chart** | Eq 4: Weighted score | `leaks.py` | `assessments` (report_json) |
| **MACC Chart** | Eq 8: MAC ordering | `macc.py` | `assessment.document → macc` |

---

## How It All Flows

```
┌─────────────────────┐
│  SQLite Tables       │
│  ─────────────────   │
│  facility            │
│  node                │
│  stream              │
│  billing_period      │
│  (factors.py)        │
└─────────┬───────────┘
          │ Read by FastAPI
          ▼
┌─────────────────────┐
│  Engine (Pure Math)  │
│  ─────────────────   │
│  balance.py  → Eq 1  │
│  factors.py  → Eq 2  │
│  sec.py      → Eq 3  │
│  leaks.py    → Eq 4  │
│  physics.py  → Eq 5,6│
│  macc.py     → Eq 8,9│
└─────────┬───────────┘
          │ Write back
          ▼
┌─────────────────────┐
│  assessment table    │
│  (document JSON +    │
│   summary columns)   │
└─────────┬───────────┘
          │ API response
          ▼
┌─────────────────────┐
│  React Dashboard     │
│  ─────────────────   │
│  KPI tiles           │
│  SEC Gauge           │
│  MACC Chart          │
│  Top Losses          │
│  Advisor Cards       │
└─────────────────────┘
```

> [!NOTE]
> Right now the dashboard reads from a static `assessment.json` file (generated by `tools/make_fixture.py`). The data shape of `GET /api/v1/facilities/{id}/assessment` is identical, plus `id` and `createdAt`. The swap is not one line, because every data module reads the JSON as a module-level constant — the mechanical recipe is [`FRONTEND-WIRING.md`](FRONTEND-WIRING.md) § 2.
