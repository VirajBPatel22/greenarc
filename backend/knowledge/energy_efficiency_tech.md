# Energy Efficiency Technologies for Industrial Casting Facilities

## 1. Variable Frequency Drives (VFDs)

**Application**: Motors driving fans, pumps, compressors, conveyors  
**Principle**: Match motor speed to actual load instead of throttle/valve control  
**Saving**: Pump/fan power ∝ speed³ → 30% speed reduction = 66% power reduction (affinity law)  
**Typical savings**: 20–40% of motor energy consumption  
**Best targets in a foundry**: Cooling tower fans, hydraulic pump drives, shot-blast conveyor, HVAC  
**Cost**: ₹15,000–80,000 per VFD (0.75–37 kW range)  
**Payback**: 6–24 months depending on duty cycle and existing control method  
**BEE star rating**: Star-rated VFDs eligible for ADEETIE priority  

---

## 2. Power Factor Correction (APFC)

**Application**: Reactive power compensation for induction furnaces, motors, and lighting  
**Problem**: Induction melting furnaces draw significant reactive (kVAr) load; utility charges on kVA or penalises PF < 0.85  
**Solution**: Automatic Power Factor Correction (APFC) panel with capacitor banks  
**Saving**: Eliminate PF penalty (typically 0.5–2% of monthly bill); reduce distribution losses (I²R)  
**Typical for induction furnace**: PF improves from 0.75 to 0.95–0.98 with capacitors  
**Cost**: ₹3–15 lakh for APFC panel (100–1000 kVAr range)  
**Payback**: 6–18 months  
**Note**: Modern medium-frequency induction furnaces have built-in capacitor banks; retrofit applies to older coreless induction furnaces  

---

## 3. High-Efficiency Electric Induction Furnace Optimisation

**Application**: Core/coreless induction furnaces for aluminium melting  
**Key optimisation parameters**:
1. **Charge sequencing**: Dense charge first (ingots/returns) → looser scrap after bath formed → reduces bridging and cold spots  
2. **Tap-to-tap time reduction**: Reduces standing losses; target 45–60 min for small furnaces  
3. **Frequency optimisation**: Higher frequency (250 Hz+) for aluminium = better stirring, lower skull loss  
4. **Lining maintenance**: Damaged lining increases thermal loss by 10–30%; monitor lining resistance  
5. **Lid insulation**: Ceramic fibre lid on induction furnace: saves 5–15% of heat loss  
6. **Bath temperature control**: Use PLC thermocouple control to ± 5°C; avoid overheating (each 100°C excess = ~2% energy waste + increased dross)  
**Total optimisation potential**: 8–20% reduction in kWh/t melted  

---

## 4. Compressed Air System Optimisation

**Application**: Pneumatic tools, die-release, automation, cleaning in die-casting  
**Leak detection**: Ultrasonic leak detector (₹30,000–80,000); typical foundry has 20–40% air wasted as leaks  
**Pressure optimisation**: Each 1 bar pressure reduction saves ~7% compressor energy  
**Demand-side**: Separate high-pressure (8 bar) and low-pressure (4 bar) rings; use dedicated compressor per ring  
**Compressor controls**: Variable-speed compressors vs. fixed-speed with inlet throttling; 15–30% energy saving  
**End-of-shift protocol**: Auto-shutoff compressor on shift end  
**ISO 11011 compressed air audit**: Standard methodology; required for detailed compressed air energy assessment  

---

## 5. LED Industrial Lighting

**Application**: Shop floor, inspection bays, yard  
**Saving**: Replace metal halide (400W) → LED high-bay (150W) = 62% saving  
**Additional saving with sensors**: Motion sensors + daylight dimming in high-bay areas → further 20–40%  
**Typical foundry lighting**: 5–15% of total electricity bill  
**Cost**: ₹800–2,500 per fitting (high-bay)  
**Payback**: 12–24 months without subsidy; 8–14 months with ADEETIE BEE subsidy  
**BEE star rating**: 4-star or 5-star LED fittings qualify for ADEETIE  

---

## 6. Heat Treatment Furnace Efficiency

**Application**: Solution treatment (T6), stress relief, annealing of aluminium castings  
**Key losses**: 
- Radiation from open door: 30–60 kW for a medium batch furnace at 500°C
- Thermal mass of fixtures: Minimise fixture weight/material
- Flue losses: Excess O2 in flue → heat escaping with exhaust

**Improvement actions**:
1. **Door seals and interlocks**: Keep door closed when not loading/unloading
2. **Atmosphere control**: O2 trim on combustion for gas furnaces  
3. **Batch scheduling**: Full furnace loads vs. small batches
4. **Insulation audit**: Refractory inspection; upgrade to ceramic fibre blanket (λ = 0.1 vs. firebrick 0.8 W/m·K)
5. **Recuperative burners**: Preheat combustion air to 300–500°C with flue gas heat exchanger

---

## 7. ISO 50001 Energy Performance Indicators (EnPIs) for Casting

**Primary EnPI**: Specific Energy Consumption = kWh / tonne of good castings (not gross melt weight)  
**Secondary EnPIs**:
- kWh per kg of aluminium melted  
- kWh per shot (die-casting)  
- Compressed air L/min per machine  
- Lighting W/m²  

**Monitoring frequency**: Daily for furnace kWh/t; monthly for compressed air and lighting  
**Baseline period**: 12 months minimum for seasonally-adjusted baseline  
**Target setting**: Align with PAT norms for sector (if DC) or BRSR intensity target  

---

## 8. Demand Response and Time-of-Use Tariff Management

**Relevance**: Many Indian industrial tariffs have ToD (Time-of-Day) or PH (Peak Hour) surcharges  
**Typical peak surcharge**: +15–30% on energy charges during 6–10am and 5–9pm  
**Load-shifting opportunities in a foundry**:
- Pre-heat ladles/furnace during off-peak, melt and pour during peak
- Schedule shot-blast, conveyor, machining off-peak
- Charge battery storage (if installed) during off-peak
**Demand limit management**: Exceed contracted demand → MD (Maximum Demand) surcharge; use demand controller or SCADA to shed non-critical loads  
**Typical saving**: 5–10% of monthly electricity bill from ToD optimisation alone  

---

## 9. Solar Rooftop (On-Site Renewable)

**Applicability**: Factory rooftop with good solar irradiation (Gujarat: 5.5 kWh/m²/day average)  
**System sizing**: Rule of thumb: 1 kWp requires ~10 m² roof area; generates ~1,400–1,600 kWh/kWp/year  
**Subsidy**: PM-KUSUM and state schemes offer 20–40% capital subsidy on rooftop solar for commercial/industrial  
**Net metering**: Export surplus power to grid at DISCOM purchase tariff (typically ₹2–4/kWh)  
**Benefit**: Reduces Scope 2 emissions (on-site renewable = location-based Scope 2 reduction); improves BRSR energy profile  
**Payback**: 4–6 years without subsidy; 2.5–4 years with subsidy (at ₹7/kWh tariff)  

---

## Technology Stack Priorities for a Non-Ferrous Casting Facility

| Priority | Technology | Typical Saving (% of bill) | Payback (months) |
|----------|-----------|---------------------------|-----------------|
| 1 | Leak detection (compressed air) | 3–8% | 3–9 |
| 2 | VFDs on pumps/fans | 4–10% | 12–24 |
| 3 | Induction furnace optimisation | 5–15% | 6–18 |
| 4 | APFC / PF correction | 1–3% | 6–18 |
| 5 | Charge pre-heating (waste heat) | 5–10% | 18–36 |
| 6 | LED lighting upgrade | 2–5% | 12–24 |
| 7 | Solar rooftop | 10–30% | 30–72 |
| 8 | Battery storage + ToD | 3–8% | 48–84 |
