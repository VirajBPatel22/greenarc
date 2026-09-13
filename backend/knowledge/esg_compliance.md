# ESG Disclosure, Reporting, and Compliance for Indian Manufacturers

## 1. BRSR — Business Responsibility and Sustainability Report

**Mandated by**: SEBI (Securities and Exchange Board of India)  
**Applicability**: Mandatory for top 1,000 listed companies by market cap (FY 2022–23 onwards); voluntary for others  
**Structure**: 9 principles; most relevant to manufacturing:

**Principle 6 (Environment)**:
- Disclose total energy consumed and intensity (GJ per ₹ crore turnover / per tonne output)
- Disclose total Scope 1 and Scope 2 GHG emissions (metric tCO2e) and intensity
- Disclose water withdrawal, consumption, discharge by source
- Waste generated (hazardous / non-hazardous), disposed vs. recovered

**BRSR Core Indicators (FY 2024–25 onward, limited assurance required)**:
- GHG Scope 1: direct emissions from fuel combustion  
- GHG Scope 2: indirect emissions from purchased electricity  
- GHG intensity per rupee turnover  
- Water intensity per rupee turnover  
- Waste generated and recovery rate  
- Independent third-party limited assurance required for Core indicators  

**How to calculate for a casting facility**:
- Scope 1 = fuel consumption (L or m3) × IPCC emission factor (kgCO2e/unit)  
- Scope 2 = grid electricity (kWh) × CEA grid emission factor (currently 0.727 kgCO2e/kWh for India national grid)  
- Intensity = total Scope 1+2 (tCO2e) / revenue (₹ crore) OR / production (t)  

---

## 2. GRI Standards — Global Reporting Initiative

**Relevance**: Used alongside BRSR for global benchmark; voluntary but expected by institutional investors  
**Key disclosures for a casting manufacturer**:

**GRI 302 (Energy)**:
- 302-1: Energy consumption within the organisation (electricity + fuel, by source, in GJ)  
- 302-3: Energy intensity (GJ per unit of production or revenue)  
- 302-4: Reduction of energy consumption (compared to base year)  

**GRI 305 (Emissions)**:
- 305-1: Direct (Scope 1) GHG emissions (tCO2e)  
- 305-2: Energy indirect (Scope 2) GHG emissions (tCO2e)  
- 305-4: GHG emissions intensity (tCO2e per unit of production)  
- 305-5: Reduction of GHG emissions vs. base year  

**GRI 301 (Materials)**:
- 301-1: Materials used by weight (t) — primary ingot vs. secondary scrap  
- 301-2: Recycled input materials as % of total  
- 301-3: Reclaimed products and packaging — dross, swarf, sand reclamation  

**Mapping to GreenArc assessment**:
- `assessment.emissions.baselineT` → GRI 305-1 + 305-2 combined  
- `assessment.emissions.lines[electricity].t` → GRI 305-2 (market-based)  
- `assessment.sec.value` → GRI 302-3 (if normalised per tonne output)  

---

## 3. CBAM — EU Carbon Border Adjustment Mechanism

**What it is**: EU regulation requiring importers of steel, aluminium, cement, fertiliser, electricity, hydrogen to pay for embedded carbon above EU ETS price  
**Applicability to Indian exporters**: If your castings or semifinished aluminium are exported to EU buyers, the EU importer must declare and pay CBAM from 2026  
**Current phase**: Transitional (reporting-only) from Oct 2023 to Dec 2025; financial obligation from Jan 2026  

**CBAM calculation**:  
`CBAM liability = (embedded tCO2e/tonne × EU ETS price €/tCO2e) - carbon price already paid in country of origin`  
- EU ETS price: ~€50–80/tCO2e (varies)  
- India currently has no national carbon price → full CBAM applies  

**Embedded emissions for aluminium casting (Annex I method)**:
- Direct (Scope 1): fuel combustion in the casting process  
- Indirect (Scope 2): grid electricity × country emission factor (India: 0.727 kgCO2e/kWh)  
- Attribution: per tonne of finished product  

**Reducing CBAM exposure**:
1. Increase secondary aluminium charge (reduces process energy + upstream emissions)  
2. Shift to renewable electricity (reduces Scope 2)  
3. Improve SEC (reduces energy per tonne output = lower embedded emissions)  

**Documentation required** (from 2026):
- Bill of material for each shipment
- Energy consumption records by process step
- Emission factor documentation
- Third-party verification of declared embedded emissions  

---

## 4. CDP — Carbon Disclosure Project

**Relevance**: Institutional investors (BlackRock, Vanguard) require suppliers to disclose via CDP  
**Indian context**: Indian companies with revenues > $1B and/or listed on NSE/BSE increasingly required by global customers  
**Key modules**: Climate Change, Water Security, Forests  
**Score range**: A (highest) to D- (lowest)  
**Key metrics**: Absolute Scope 1+2 emissions, intensity, year-on-year change, reduction targets, TCFD alignment  

---

## 5. Science Based Targets (SBTi)

**What**: Company-level emission reduction targets validated as "1.5°C-aligned" by SBTi  
**Industry pathway for aluminium**: SECTORAL PATHWAY: Aluminium sector must reduce Scope 1+2 intensity (tCO2e/t output) by 77% by 2050 from 2020 baseline  
**Near-term target**: ~42% reduction by 2030  
**How to set**: Submit target to SBTi; validated against sector decarbonisation pathway  
**Benefit**: Used in customer ESG questionnaires, investor screens, and bond covenants  

---

## 6. ISO 14001 Environmental Management System

**What**: International standard for environmental management; required by many automotive OEM supply chains  
**Key requirements for a foundry**:
- Identification of environmental aspects and impacts (energy, water, waste, emissions)
- Legal compliance register (CPCB/SPCB norms, CGWA, etc.)
- Emergency preparedness for spills, furnace failures  
- Energy monitoring and reporting  
- Annual management review  
**Audit**: Third-party certification audit every 3 years; surveillance audits in between  

---

## 7. ISO 50001 Energy Management System

**What**: International standard specifically for energy management; can integrate with ISO 14001  
**Key tool**: Energy Review → Energy Baseline → Energy Performance Indicators (EnPIs) → Action plans  
**EnPI example**: kWh/tonne for casting operations  
**Benefit**: BEE recognises ISO 50001 as equivalent to a BEE energy audit for ADEETIE subsidy  

---

## 8. CPCB / SPCB Environmental Compliance

**Applicability**: All manufacturing units; specific limits depend on categorisation (Red, Orange, Green, White)  
**Typically applicable to casting**:
- Air: Particulate matter < 150 mg/Nm3 (stack emission); fugitive dust  
- Solid waste: Hazardous waste registration (HW) — used oil, dross, contaminated rags  
- Water: ETP if process water discharge  
- Energy: Not regulated by CPCB; regulated by BEE  

---

## Disclosure Alignment Summary

| Metric | BRSR Core | GRI 305 | CBAM | CDP |
|--------|-----------|---------|------|-----|
| Scope 1 tCO2e | ✓ | 305-1 | ✓ | ✓ |
| Scope 2 tCO2e | ✓ | 305-2 | ✓ | ✓ |
| GHG intensity | ✓ | 305-4 | — | ✓ |
| Energy GJ | ✓ | 302-1 | — | ✓ |
| Recycled % | — | 301-2 | — | Forest |
| Reduction target | — | 305-5 | — | ✓ |
| Third-party assurance | ✓ (Core) | optional | ✓ (2026) | optional |

---

## India CCTS — Carbon Credit Trading Scheme (Domestic)

**Authority**: Bureau of Energy Efficiency (BEE) + Ministry of Power, Government of India  
**Status**: Compliance obligations entered force FY 2025-26 for ~490 designated entities across 9 PAT sectors (cement, steel, aluminium, chemicals, petrochemicals, refining, textiles, pulp/paper, chlor-alkali)  
**First credit trading**: ~October 2026 — Carbon Credit Certificates (CCCs) tradeable on power exchanges  
**Sectors in scope**: Same as PAT (Perform, Achieve and Trade); SMEs below the PAT threshold can participate voluntarily via the voluntary carbon market or by becoming part of a cluster aggregation  
**Relevance for aluminium foundries**: Aluminium is a PAT sector (threshold 7,500 toe/yr); facilities above threshold are Designated Consumers. Facilities below threshold can sell verified emission reductions as CCCs under the voluntary window from 2026.  
**Gujarat exposure**: Gujarat-heavy industry base — Rajkot castings and aluminium MSMEs in the supply chain of PAT-designated units face indirect compliance pressure from buyers who must report embedded emissions.  
**Key implication**: Improving SEC (kWh/t) and switching to secondary aluminium directly reduces CCC liability or generates tradeable credits. **The GreenArc bundle's 1,393 tCO₂e/yr abatement can be monetised as CCCs at ₹350–800/tCO₂e on ICM (Indian Carbon Market) — potential additional revenue stream of ₹4.9–11.1 L/yr.**

---

## GEDA Walk-Through Energy Audit — Digitisation Context

**What GEDA does today**: Free Walk-Through Energy Audit scheme — visual inspection + 12-month bill table-top survey → SEC per product → recommend short/long-term measures  
**Capacity**: 200 audits/year capped; ₹7,500 paid to empanelled auditor per unit  
**GreenArc's positioning**: Digitises and scales this workflow — an MSME self-screens (inputs utility bills + process graph) before the auditor visits; the auditor's 3-day site visit focuses on validation, not discovery.  
**Impact metric for pitch**: One auditor with GreenArc pre-screening can cover 10× the units; or 2,000 units/year vs. today's 200 cap — within GEDA's existing budget.  
**GCAT alignment**: Facility-level SEC and tCO₂e avoided can roll up district-wise into the Gujarat Climate Action Tracker (GCAT), which is GEDA's flagship data product (district-level GHG + decarbonisation roadmaps).
