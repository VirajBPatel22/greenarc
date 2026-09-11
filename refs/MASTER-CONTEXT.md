# HackOut'26 — Master Context

> **Purpose:** the single reference file for this project. Everything decided, discovered, or
> flagged across the whole planning conversation. Paste this into a new session to restore full
> context. Last updated 2026-09-11.
>
> **Status legend:** ✅ decided · 🟡 proposed, needs team sign-off · ❌ rejected · ⏳ pending research

---

## 0. TL;DR — the thirty-second version

Build **a carbon MRI for the SME factory floor**: the business models its plant as a process
graph, uploads its utility bills, and the system finds where carbon and money are leaking, ranks
the leaks, and returns costed circular fixes plus the compliance paperwork.

The three things that make it *not* another carbon calculator:

1. **Energy-balance closure error** as the leak detector — computed demand vs. billed demand. The
   gap is a leak nothing else can see, and **it needs zero sensors**.
2. **Every recommendation is cited**, not generated — RAG retrieves the actual regulation clause
   and case evidence behind each suggestion.
3. **Money-first framing** — headline metric is *₹ at risk* and *₹ of free abatement*, not tonnes.

---

## 1. The hackathon

| | |
|---|---|
| Event | **HackOut'26**, Dhirubhai Ambani University (DAU, formerly DA-IICT), Gandhinagar |
| Format | 72-hour hackathon (based on HackOut'25 format) |
| Scale | HackOut'25 drew **3,500+ online entrants → 1,500 shortlisted**. Big, serious field. |
| Themes | Renewable Energy Intelligence · **Circular Carbon Ecosystem** · (+ a Digital Transformation in Lending track on p.18) |
| Sponsor | **GEDA** — Gujarat Energy Development Agency, under the Energy & Petrochemicals Dept, Govt of Gujarat ⏳ *research in progress* |
| Rules | One problem statement per team. One theme per team. Suggested tech is advisory, not mandatory. **Judged on how well the solution meets the stated user needs and impact goals.** |

### Chosen problem statement ✅

**Industrial Emission Leak-Point Detector & Circular Alternative Recommender** (Circular Carbon
Ecosystem theme)

> SMEs don't know where their carbon footprint originates or what circular alternatives exist.
> Build a tool where a business inputs process data (energy source, materials, waste streams); the
> system identifies top emission sources, then recommends specific circular interventions
> (alternative materials, recycling loops, process changes) with estimated cost and CO₂ savings.

- **Users:** SMEs, factory operators, sustainability consultants, industry regulators
- **Impact goals:** (a) make emissions visible and actionable for small businesses, (b) drive
  circular adoption through concrete costed recommendations, (c) support compliance with emerging
  carbon regulations
- **Suggested tech:** AI/ML recommendation models (Python), data-viz dashboards (React, D3.js),
  RESTful APIs, cloud storage

### The other 15 problem statements (for reference)

**Renewable Energy Intelligence (7):** generation forecasting · predictive maintenance for
solar/wind · demand-response & load shifting · microgrid energy-mix optimizer · P2P energy trading
· **REC fraud detection** · EV charging renewable-optimization

**Circular Carbon Ecosystem (8):** carbon capture-to-product matchmaking · verifiable carbon
credit tracking · **← ours** · waste-to-carbon-value chain · consumer carbon loop app · circular
packaging exchange · carbon-aware supply chain dashboard · algae sequestration monitoring

**Pick-rate estimates:** 🔴 very high — consumer carbon app, solar forecasting. 🟠 high —
predictive maintenance, EV charging. 🟡 medium — **ours**, capture-to-product. 🟢 low — REC fraud
(underrated, real ML), algae (low pick rate *because* there's no data and nothing to demo).

---

## 2. Team context & constraints

- Jurisdiction / market focus: **India, specifically Gujarat** ✅
- Prior work: team previously built `github.com/ishwargoswami/clouderror` ("EcoSattva"), being
  reused as the base
- Design: licensed **UI8 / dpopstudio "SmartyAir" Figma kit** ✅
- Time: 72 hours. **This is the binding constraint on every decision in this document.**
- Goal stated by the team: not generic, must be scalable/reliable/authentic, "everyone builds an
  untested prototype — we don't want that"

---

## 3. Base repo audit — `clouderror` / EcoSattva

Cloned to `hackout26/clouderror`. Single commit ("Updated OCR").

### What it gives you free ✅

| Area | Detail |
|---|---|
| Frontend | Vite + React 18 + TypeScript + Tailwind + **full shadcn/ui kit (~50 components vendored)** |
| Charts | Recharts, chart.js |
| Maps | Leaflet, react-leaflet, react-simple-maps |
| Motion | Framer Motion |
| Auth | Firebase + custom JWT + **OTP email flows, complete** |
| Backend | Express + Mongoose, clean routes/controllers/models structure |
| Python | `ocr_service.py` — **Flask + pytesseract**, parses usage from uploaded images ⟵ *high-value reuse* |
| ML | `llm_insights.py` — RandomForest + GridSearchCV pipeline (~700 lines) |
| Dashboards | Three personas: enterprise / professional / sustainable-travel |

### What it does NOT have — and this is the whole problem statement ❌

| PS requirement | Repo reality |
|---|---|
| "system **identifies** top emission sources" | `industry.model.js` stores `co2Emissions` as a **user-typed number**. No emission factors anywhere. |
| process-level decomposition | One flat monthly aggregate per company. A "leak point" isn't even expressible. |
| circular interventions | Doesn't exist. `EnterpriseGreenInitiatives.tsx` is a hardcoded array of two govt schemes. |
| cost / CO₂ savings | Nothing. No cost model, no payback. |

### Landmines 🔧

- **`industry.routes.js` and `wasteRoutes` are never mounted** in `backend/src/index.js` (only
  auth, users, travel, llm-usage, cloud-usage, aws are). The Industry page talks to a dead
  endpoint. **Fix on day 1.**
- `industry.model.js` must be replaced by `Facility` + `ProcessNode` + `Stream` + `Assessment`.
  The flat schema is the exact anti-pattern to fix.
- Off-theme modules to **park**: LLM-carbon tracking (1,525 lines), AWS cloud carbon, digital
  wellbeing, sustainable travel. They dilute the demo and risk mis-categorisation.

---

## 4. Competitive research — what already exists

**Carbon footprint calculators are the most saturated category in hackathon history.** Devpost has
hundreds ([AI-Powered Carbon Footprint Calculator](https://devpost.com/software/ai-powered-carbon-footprint-calculator),
[Carbon Footprint Tracker](https://devpost.com/software/carbon-footprint-tracker-fyw3so),
[Carbon Footprint Calculator](https://devpost.com/software/carbon-footprint-calculator-wi73uv)).
Devfolio has [EcoTrack](https://devfolio.co/projects/ecotrack-your-personal-carbon-footprint-tracker-d47f)
and [Carbon](https://devfolio.co/projects/carbon-a2e6). GitHub has
[tfobz/carbon-calculator](https://github.com/tfobz/carbon-calculator) (org-level, JSON factors per
country — essentially your Layer 1, already built).

**⚠️ The specific risk:** SIH 2024 ran a near-identical CMPDI problem — *quantify carbon footprint
of Indian coal mines + pathways to neutrality*. [Team DevDynamos' repo](https://github.com/Saksham-Bansal-3110/Carbon-Emission-Tracker)
does exactly what this PS asks: emissions from activities → simulate clean tech → offset → carbon
credits. **Dozens of Indian teams built variants in 2024–25. Some judges have seen this shape
three times.**

**The opening:** zero projects found doing benchmark-gap leak scoring, MACC curves, satellite
cross-verification, or 3D plant views. Three.js factory digital twins exist commercially
(HighTopo, Azure Digital Twins) but nobody has fused them with emissions accounting.

**Commercial market (for the validation slide):** Rheaply, Dsposal, SYNERGie, Materiom, Asuene —
industrial symbiosis and waste-to-value platforms are real and funded. Digital matchmaking is the
fastest-growing segment; critical mass is the known failure mode.

---

## 4b. ⭐ India market research — the gap is real, narrow, and documented

### 📊 The problem slide — use these numbers, they are primary-survey evidence

**CEEW surveyed 429 enterprises across 11 clusters in 8 states:**

| Finding | Number |
|---|---|
| MSMEs that **monitor or record energy use at all** | **56%** |
| MSMEs that did an **energy audit in the past 3 years** | **35%** |
| MSMEs **aware of efficient technologies** for their sector | **45%** |

Structural barriers CEEW identifies: no performance data on EE technologies · peer-led (often
wrong) purchase decisions · no formal information channel in unorganised clusters · lenders
unwilling to do cash-flow-based EE finance without asset-performance data.
[CEEW](https://www.ceew.in/publications/factors-influencing-uptake-energy-efficiency-initiatives-indian-msmes)
· [TERI](https://www.teriin.org/sites/default/files/files/Financing-Low-Carbon-Tranistion-for-India-MSME-Sector.pdf)
· [IEEFA on steel MSMEs](https://ieefa.org/resources/lessons-two-decades-energy-efficiency-programmes-indias-steel-msmes)

> **⚠️ "Only 56% of Indian MSMEs record their energy use at all" is third-party proof that a
> sensor-dependent design fails.** This independently validates the three-tier confidence model in
> §7. Put the CEEW citation on the slide where you explain why you don't assume meters.

### 💸 The pricing wedge

| Segment | Price | Who serves it |
|---|---|---|
| One-off **human** energy audit | **₹50k – ₹2 lakh** (~₹7,500–15,000/man-day; Haryana reimburses 75% up to ₹2L — useful ceiling proxy) | 127–141 BEE-empanelled ESCOs |
| Enterprise **ESG SaaS** | **₹3 lakh+/yr** ("a few lakh for a single-entity GHG inventory") | Updapt, StepChange, Sprih, Newtral, Breathe ESG |
| **← your slot** | **sub-₹50k** | **nobody** |

India's energy-efficiency market is estimated at **₹1,50,000 Cr with only ~5% tapped by ESCOs**
([BEE](https://beeindia.gov.in/escos.php),
[World Bank](https://blogs.worldbank.org/en/ppps/transforming-indias-energy-efficiency-market-unlocking-potential-private-escos)).

### 🎯 The wedge is buyer pressure, not regulation

**CCTS covers only ~490 obligated entities** across 7–9 sectors, thresholded around 1 MW connected
load / 30,000 MTOE — **MSMEs sit outside the compliance net, so there is no regulatory pull.**
Pressure arrives *indirectly*:
- **CBAM payment phase began 1 Jan 2026** — small steel exporters reporting **shipment seizures
  and cancelled orders** for missing emissions data, most unable to get data from dozens of small
  vendors ([Business Standard](https://www.business-standard.com/industry/news/indian-msme-exporters-hit-by-seizures-as-cbam-payment-phase-begins-126012801235_1.html))
- **Scope-3 cascade** from BRSR-reporting parents down to tier-2/3 SMEs who *"have no vocabulary
  for"* the audit requests

**→ This is idea ② made rigorous.** Sell revenue-at-risk, not compliance. Your user is not legally
obligated and never will be — their *customer* is.

### 💡 New idea ⑩ — your interventions may mint sellable offsets

BEE's **Detailed Procedure for Compliance Mechanism under CCTS (July 2024)** approves **8 offset
methodologies — including industrial energy efficiency.** Offsets are barred *inside* the
compliance mechanism, but the methodology exists. If an MSME (outside the net) implements an
efficiency measure, there is a plausible path to generating tradeable credits sold to the ~490
obligated entities. **First trading ~Oct 2026.** GEI targets notified for all 9 sectors; Form A due
31 July 2026. [ICAP](https://icapcarbonaction.com/en/ets/indian-carbon-credit-trading-scheme)

**→ The tool could pay for itself.** ⚠️ *Verify the offset pathway before claiming it on stage —
treat as "plausible route," not fact.*

### Competitive map (all enterprise-first)

**ESG/carbon SaaS:** Updapt (Tata Power, Cipla, Apollo) · StepChange ($4M seed; ICICI, ITC, SBI) ·
Climes (~$2.36M) · **Breathe ESG** ($315K pre-seed — the only explicitly *mid-market* player, the
closest thing to a competitor) · Sprih, Newtral, The Sustainability Cloud (CBAM-only) ·
CarbonSettle (done-for-you CBAM service, not SaaS)

**Industrial energy management:** **Ecolibrium/SmartSense — Ahmedabad, ~$18M, IoT digital twin for
decarbonisation** ⟵ *closest Gujarat-local player, know this name* · Smart Joules ($20.7M, ESCO
pay-from-savings) · Zenatix (→ Schneider) · Zodhya (~$193K, AI HVAC, closest to SME price point)

**Waste marketplaces (adjacent):** Recykal ($45M, Asia's largest circular marketplace) · EcoEx ($4M)

**White space:** *"True industrial symbiosis — by-product matching between factories — is
essentially unbuilt in India."* Only GIZ Sustainable Industrial Areas pilots and academic work
(Mysuru/Nanjangud). Genuine gap, but mostly belongs to a different PS.

### ❌ False leads — corrections to earlier assumptions

- **Zerocircle** = seaweed packaging, not carbon software
- **Grexa** = AI WhatsApp marketing, not energy
- **EnCarbonSys** and an Indian **"Sustainabuild"** — **no verifiable company found.** I cited
  EnCarbonSys earlier from a search snippet; disregard it.
- **Blue Sky Analytics / Ambee** sell environmental-data APIs, not plant-level tools
- **Carbonmint** is agri dMRV, not industrial

### ⚠️ Unverified in this section

Updapt/Apex acquisition · per-man-day audit rates (forum-sourced) · dMRV cost-reduction figures ·
compressed-air 25–30% loss benchmark (vendor marketing — **do not quote as fact on stage**).

### Strategic read

> No funded Indian player sells a **low-cost, plant-floor, leak/waste-point diagnostic to MSMEs.**
> Your wedge is **CBAM/Scope-3 buyer pressure** (not regulation), **sub-₹50k pricing**, and working
> **without sub-metering** — since only ~56% of MSMEs record energy use at all, any design assuming
> meters will fail.

---

## 5. Strategic verdict ✅

**Keep the problem statement. Kill the default interpretation of it.**

Switching costs the repo (~35% of build) and buys nothing — every PS has a generic default
reading. This PS's wording gives huge latitude: it says the system *"identifies top emission
sources"* and never says how.

**The live hook (use this to open the pitch):** the EU's CBAM entered its **payment phase on
1 January 2026**. Indian steel MSMEs are *currently* reporting shipment seizures and cancelled
orders ([ORF](https://www.orfonline.org/expert-speak/the-cbam-challenge-for-india-s-steel-msmes),
[KNN India](https://knnindia.co.in/news/newsdetails/msme/indian-steel-msme-exporters-hit-as-eus-cbam-payment-phase-begins)).
There is no size exemption, and Tier-2/3 MSMEs get squeezed through their buyers. **Nine months
old and actively hurting the exact user in the PS.** No other problem statement on the list has a
hook this current. ⏳ *Being verified/expanded by research.*

---

## 5b. ⭐ GEDA — the sponsor already runs a manual version of our product

**This is the most important finding in this document. It should drive the entire pitch.**

### Correction: GEDA's parent is the **Climate Change Department**, not Energy & Petrochemicals

GEDA's minister is Shri Arjunbhai Modhvadiya, Cabinet Minister, **Climate Change Dept**; CCD
confirms GEDA operates under its oversight. E&PD owns *power/RE policy* and GUVNL/DISCOMs.
**Pitch to CCD framing.** Founded 1979. Dual statutory role: **MNRE State Nodal Agency** and
**BEE State Designated Agency** under the Energy Conservation Act. Udhyog Bhavan, Sector-11,
Gandhinagar. [geda.gujarat.gov.in](https://geda.gujarat.gov.in/) ·
[climatetracker.gujarat.gov.in](https://climatetracker.gujarat.gov.in/en/about-us)

### 🎯 GEDA's Walk-Through Energy Audit scheme — this *is* our product, done by hand

From GEDA's FY2024-25 scheme document
([PDF](https://geda.gujarat.gov.in/Gallery/Media_Gallery/2Scheme_for_Walk_Through_Energy_Audit_2024-25.pdf)):

| | |
|---|---|
| Volume | **200 audits/year**, capped |
| Cost | **Free to the MSME**; GEDA pays the consultant **₹7,500/unit** |
| Eligibility | MSMEs with **contract demand 75 kW – 199 kVA** |
| Target clusters | **foundry, ceramic, pharmaceuticals, chemicals, forging** |
| **Method today** | **visual walkthrough + table-top survey of 12 months of energy bills → derive Specific Energy Consumption (SEC) per product → recommend short/long-term measures + 4–5 site photos** |
| Turnaround | 90 days · contact `ec@geda.org.in` |
| Who does it | "GEDA Authorized/Empanelled Energy Audit Consultants (EACs)" |

**Read that method row again.** *Table-top survey of 12 months of energy bills → SEC per product →
recommended measures.* That is, line for line, the pipeline in §6 — including the
balance-closure idea (§8 ①), which is what an auditor does mentally when reconciling bills against
equipment.

**→ Reposition the project as: "digitising and scaling the GEDA Walk-Through Energy Audit."**
Not a science project — a **budget-line argument**. One EAC covers 10× the units; or the MSME
self-screens before an EAC visit, so the ₹7,500 is spent on the units that need it. 200/year is a
cap you can break.

### 💰 The subsidy that makes our recommender concrete

**Aatmanirbhar Gujarat Scheme for MSMEs** (Industries & Mines Dept, 5 Oct 2022 – 4 Oct 2027) —
*"Assistance for Saving in Consumption of Energy and Water"*:
- **75% of audit cost, up to ₹50,000**
- **25% of recommended equipment cost, up to ₹20 lakh** — **conditional on ≥10% consumption
  reduction**

[egovtschemes](https://www.egovtschemes.com/gujarat-msme-energy-water-saving-subsidy/) ·
[msmec.gujarat.gov.in](https://msmec.gujarat.gov.in/posts?id=76)

**→ The recommender must output, per intervention: "does this qualify for the ₹20 lakh / 25%
subsidy?"** and whether the bundle clears the **≥10% threshold**. That turns idea ⑥ (RFQ +
pre-filled subsidy form) from a nice concept into a real, named, dated scheme. Enormous.

### Gujarat precedents that legitimise the whole idea

- **Surat ETS (2019)** — world's **first particulate-matter cap-and-trade**, run by GPCB with
  EPIC/J-PAL. Independent evaluation: **PM emissions down 20–30%**, compliance up to **99%**,
  abatement costs down >10%. Gujarat has already proven market-based emission control on exactly
  this user base.
  [EPIC/UChicago](https://climate.uchicago.edu/news/worlds-first-particulate-matter-trading-scheme-in-gujarat-cut-pollution-by-up-to-30-finds-study/)
- **Climate Change Department** formed 17 Sept 2009 — **first in India, first in Asia, 4th
  globally.** [ccd.gujarat.gov.in](https://ccd.gujarat.gov.in/)
- **India CCTS** compliance live from FY2025-26 for **~490 entities across 9 PAT sectors** (cement,
  steel, chemicals, petrochem, refining, textiles, pulp/paper, aluminium, chlor-alkali) —
  Gujarat-heavy. **First credit trading ~Oct 2026, i.e. weeks after the hackathon.**
  [ICAP](https://icapcarbonaction.com/en/news/compliance-obligations-under-indias-carbon-credit-trading-scheme-enter-force-seven-sectors)

### GEDA's own digital product — study it

**Gujarat Climate Action Tracker (GCAT)** — GEDA + CCD + Vasudha Foundation + Vistaar Digital.
District-level GHG emissions, vulnerability, decarbonisation roadmaps.
**This is GEDA's flagship data product — copy its vocabulary, and make our output roll up
district-wise so it could feed GCAT.** [climatetracker.gujarat.gov.in](https://climatetracker.gujarat.gov.in/en/about-us)

### Recent GEDA activity (2024–26)

- **Climate Change Fund of Gujarat (CCFG)** — **₹25 crore** seed, **administered by GEDA**, with
  **open calls for proposals** (FY2025-26, FY2026-27) to govt, universities **and private
  entities** for green tech / R&D / blended finance. **This is a literal post-hackathon funding
  path — mention it in the closing slide.**
  [thesecretariat.in](https://thesecretariat.in/article/climate-a-sunrise-sector-gujarat-sets-up-fund-to-boost-green-tech)
- **June 2026** — statewide energy-conservation drive; departments must file Office Energy
  Efficiency Action Plans **to GEDA** in 45 days, quarterly reports, **mandatory annual third-party
  energy audits**.
  [Hans India](https://www.thehansindia.com/amp/news/national/gujarat-intensifies-statewide-energy-saving-drive-across-govt-offices-mandates-acs-at-24-degrees-1090713)
- **Gujarat Integrated Renewable Energy Policy 2025** (25 Dec 2025): >100 GW RE by 2030, ₹5.75 lakh
  crore. Solar Policy 2021 legacy: DISCOMs buy MSME captive surplus at **₹2.25/kWh**.
- Gujarat Budget: **₹165 cr** for climate change (₹25 cr CCFG, ₹33 cr district mitigation + Mission
  LiFE). Gujarat claims **49.79 Mt CO₂ avoided in FY26**.
- Gujarat is India's **#1 rooftop solar state** — ~6.03 lakh households, 1,603 MW under PM Surya Ghar.

### 🗣️ Vocabulary that lands with GEDA — use these exact words

**Specific Energy Consumption (SEC)** · walk-through energy audit · **EAC empanelment** · contract
demand (kVA) · cluster · **SDA/BEE** · PAT/CCTS · RPO · Mission LiFE · **tCO₂e avoided** · SAPCC /
NDC · **Climate Change Fund of Gujarat**

### 📊 Metrics to headline (not generic ones)

- **tCO₂e avoided** per unit per year
- **₹ saved per MSME per year** and **simple payback in months**
- **kWh/tonne of product (SEC)** before/after ⟵ *their* metric, not ours
- **units screened per auditor-day** · **% of the 200-audit target the tool could absorb**
- **district-wise rollup** (GCAT is district-structured)

### ❌ Framings to avoid

Generic "AI for sustainability" · anything requiring the MSME to buy hardware first · anything that
doesn't produce an artefact **an EAC could attach to a GEDA-format audit report**.

### ⚠️ Unverified — do not assert on stage

Whether the WTEA scheme was reissued for FY2025-26/26-27 (only FY2024-25 is indexed) · GEDA's
HackOut'26 sponsorship is **not confirmed by any indexed source** — treat the sponsorship as the
team's own information · whether IRE Policy 2025 retains the ₹2.25/kWh MSME rate · GEDA's
energy-conservation landing page 404s.

---

## 5c. ⭐ Gujarat clusters — pick your demo persona here

> **The thesis sentence, straight from the primary sources:** *every source names **measurement
> absence**, not capital, as the proximate gap.* Morbi: *"no practice to measure the excess air."*
> Surat: excess air unmonitored even where VFDs exist; steam traps *"leaking or bypass valves
> opened."* Rajkot: compressed-air leakage **>20% is common** vs a **<5% norm**, and only **10–30%
> of compressor input energy reaches end use.**
>
> **Your leak-point detector targets a documented blind spot. Put this on slide 2.**

### 🚨 CBAM correction — this would have been caught by a judge

**CBAM's definitive regime (1 Jan 2026) covers only: iron & steel, aluminium, cement, fertilisers,
electricity, hydrogen. Ceramics and chemicals are NOT in scope.**

**→ Morbi, Surat and Ankleshwar face NO direct CBAM liability today.** Correct exposure map:

| Cluster | CBAM status |
|---|---|
| **Rajkot castings, Alang-derived steel, aluminium MSMEs** | **Directly exposed NOW** ✅ |
| Rajkot-type downstream components | **2028 risk** (proposed extension to ~180 downstream products) |
| **Morbi ceramics** | **~2030 risk** (EU ETS expansion to glass & ceramics) |
| Surat textiles, Ankleshwar chemicals | Not in scope; Scope-3 buyer pressure only |

Context: CBAM goods ≈**10% of India's exports to the EU**; India estimates ~**25%** average burden;
Indian iron/steel exports to the EU already down ~⅓.

> ❌ **DELETE from any deck: the widely-quoted "₹2,250 crore of Morbi exports hit by CBAM in 2026."**
> It contradicts ceramics being outside current scope. A judge who knows the regulation will catch
> it. Defensible framing is **2028/2030 forward exposure**.

### 🏆 Recommended demo persona: **Rajkot foundry** ✅

| Why | Detail |
|---|---|
| A **literal, quantified leak** | compressed-air leakage **>20% common vs <5% norm**; **1 bar pressure reduction = 6% saving** |
| A **benchmark gap ready to use** | induction SEC **1,000–1,200 kWh/t good castings** (650–850 kWh/t melt) vs best practice **550 kWh/t** |
| **Directly CBAM-exposed today** | iron & steel castings |
| **GEDA names it** | foundry is a target cluster of the Walk-Through scheme |
| **Materials circularity is native** | rejections 3–10%, yield 50–80% — massive inter-unit spread; rejected castings → remelt |
| **Documented interventions w/ payback** | divided blast cupola (TERI, 2002, payback **<1 yr**) · efficient induction 750→550 kWh/t · compressor VFD **₹2–3 lakh, ~2 yr** |
| Proven programme result | **757 ECMs, 1,409 toe/yr, >12,700 t CO₂** (TERI-SDC) |

Cluster: ~14,000 MSME units, ~5,500 engineering, **~700 grey-iron foundries**, 0.46 Mt castings/yr,
~₹4,000 cr turnover. Energy **45,660 toe**, bill **₹3,325 mn/yr** (electricity 297 M kWh, coke
31,500 t). **Melting = 70–80% of unit energy.**

**Second choice: Surat textiles** — BEE explicitly scoped **online flue-gas O₂ monitoring for ~300
boilers** in the cluster. That is a named, counted addressable base. ~400 processing units, energy
**12–15% of manufacturing cost**, typical unit burns **25–40 t coal/day (~0.5–0.6 kg per metre of
fabric)**. Named defects: no excess-air control, poor condensate recovery, faulty/bypassed steam
traps, bad insulation.

**Morbi is the better *story*** (NGT 2019 gasifier ban, 450–500 units affected, PNG at **₹46.05/SCM**
vs ₹14–17 in 2010) **but its lever is combustion air-ratio tuning, not leaks.**

### 🔥 Free intervention nobody will think of: excess-air re-tuning after fuel switching

Recommended excess air is **5–7% for natural gas** vs **35–40% for lignite** and **30–40% for coal**.
**Units that switch fuel without re-tuning the air ratio silently destroy the saving.** Post-NGT,
hundreds of Morbi units switched gasifier→PNG. This is a zero-capex, high-impact, cluster-specific
recommendation — and it is exactly the kind of thing a generic carbon calculator cannot produce.

### Benchmark seed data (hardcode this — it's your SEC database)

| Cluster | Metric |
|---|---|
| Morbi vitrified | 3.71–5.01 kWh/m² + 1.51–2.11 SCM/m² |
| Morbi wall/floor | 1.51–1.92 kWh/m² + 1.28–1.8 SCM/m² |
| Morbi sanitaryware | 57–128 kWh/MT + 81–110 SCM/MT |
| Morbi cluster energy | 52.47 M GJ/yr — gas 46.3%, lignite 36.8%, charcoal 8.6%, electricity 8.2% |
| Morbi energy cost | **25–30% of production cost** (BEE 2010) |
| Surat | 0.5–0.6 kg coal per metre of fabric; electricity ₹5.60/kWh; lignite ₹2,500–2,800/t |
| **Ankleshwar boiler efficiency** | **measured at just 55–62%** ⟵ enormous headroom |
| Ankleshwar | ~1,200 MSME units; **38% of all industrial gas consumed in Gujarat**; energy 7–15% of mfg cost (12–15% for dyes & pigments) |
| Jamnagar brass | ~3,500 units; ~50,770 MTOE; GEF-UNIDO-BEE DPR paybacks **0.3–2.2 years** |

### Financing to name in the recommender

**SIDBI 4E / PRSF**: **₹10 lakh – ₹5 cr at 6.4–7.5%, up to 90% of project cost**; PRSF
risk-sharing since 2015. Stack this with the Gujarat 25%/₹20 lakh equipment subsidy (§5b).

### Adoption barriers — your problem slide, part 2

- **Awareness ≠ adoption:** 65% of MSMEs aware of EE measures, only **48% adopt** (CEEW)
- **Absence of performance data** on EE technologies — cited by both adopters *and* lenders as
  *the* blocker. **This is the trust gap a measurement device closes.**
- **No bankable projects** — awareness and training alone *"did not produce investment-ready
  projects"*; units need vendor selection, DPRs, non-disruptive installation → **validates idea ⑥
  (RFQ + DPR generation)**
- **Unorganised clusters have no channel** — units don't know GEDA/SIDBI schemes exist →
  **validates the subsidy-eligibility engine**

### ⚠️ Unverified — do not assert

Morbi factory counts vary 459 vs 800–1,200 (depends on ancillaries/Thangadh) · Surat's 2.30 Mt
imported-coal cluster total looks implausible against ~400 units · GEF-UNIDO-BEE CO₂ figures
reported inconsistently (62,868 t cumulative vs 145,935 t/yr) · SIDBI's 0% NPA on 4E is
self-reported · the "40% of production cost is gas" Morbi press figure is post-2021 prices, not a
like-for-like restatement of the BEE 25–30%.

**Key sources:** [SAMEEEKSHA Morbi](https://www.sameeeksha.org/pdf/clusterprofile/Morbi_Ceramic_Cluster.pdf)
· [BEE Surat Textile](https://www.sameeeksha.org/pdf/dpr/Surat_Textile.pdf)
· [SIDBI Ankleshwar](https://www.sidbi.in/uploads/posts/Cluster-Profile-Report---Ankleshwar-(Chemical)-Cluster.pdf)
· [TERI Rajkot Foundries](https://sameeeksha.org/pdf/clusterprofile/Rajkot_Foundries_Gujarat.pdf)
· [UNIDO Morbi compendium](https://decarbonization.unido.org/wp-content/uploads/Technology-Compendium-Ceramic-Morbi-Cluster_resized.pdf)
· [CEEW MSME EE uptake](https://www.ceew.in/publications/factors-influencing-uptake-energy-efficiency-initiatives-indian-msmes)
· [SIDBI PRSF](https://www.sidbi.in/prsf-project)

---

## 5d. ⭐ India policy — status as of 11 Sept 2026

### 🥇 ADEETIE — the scheme that should anchor the business case

**Ministry of Power / BEE, launched 2025. This is a better fit than anything else found.**

| | |
|---|---|
| Outlay | **₹1,000 cr** — ₹875 cr interest subvention · **₹50 cr for energy audits** · ₹75 cr implementation |
| Period | **FY2025-26 → FY2027-28** (live now) |
| Subvention | **5% for micro & small, 3% for medium**; loans ₹10 lakh–₹15 cr, up to 75% of project cost |
| **Requirement** | **≥10% sustained energy savings** |
| **The hook** | **Investment-Grade Energy Audit-based DPR reimbursed up to ₹1 lakh if a lender approves the project** |
| Eligibility | **Udyam-registered MSMEs in 60 notified clusters across 14 energy-intensive sectors** — foundry, forging, steel re-rolling, textiles, paper, glass, ceramics, bricks, chemicals, food processing, leather, pharma. Phase II: 100 more clusters. |

[PIB launch](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2144822) ·
[Operational guidelines (PDF)](https://leatherindia.org/wp-content/uploads/2025/07/Guidelines-ADEETIE.pdf)

> **→ Your tool's output IS the artefact ADEETIE reimburses.** An IGEA-based DPR that a lender will
> approve, hitting a **≥10% savings** threshold. Same ≥10% threshold as the Gujarat equipment
> subsidy (§5b). **Make "≥10% savings achieved?" a first-class output of the recommender — it
> unlocks two schemes at once.**

### 🚨 Correction — BRSR value chain is VOLUNTARY, and small suppliers are deliberately excluded

I overstated the Scope-3 regulatory cascade. Per **SEBI Circular 2025/42 (28 Mar 2025)**:

- BRSR: top **1,000** listed entities (mandatory since FY2022-23)
- BRSR Core glide path: FY2025-26 top 500 · FY2026-27 top 1,000
- It is **"assessment *or* assurance"** (entity's choice) from FY2024-25 — **not** reasonable assurance
- **Value chain: top 250 entities, VOLUNTARY from FY2025-26.** Assessment of it voluntary from
  FY2026-27. **No date announced for making it mandatory.**
- **Value chain partner = individually ≥2% of purchases/sales.** SEBI's board memo states
  explicitly that the 2% floor exists **so small suppliers are NOT covered** — ~50 VCPs vs >1,000
  previously.

**→ The Scope-3 pressure on MSMEs is commercial, not regulatory. Say "buyers are asking," never
"you are required to."**

### 🚨 Correction — CBAM charges nothing in 2026

- Definitive phase started 1 Jan 2026, but **no certificate sales or surrender in 2026.** Sales open
  **Feb 2027**; the 2026 declaration is due **30 Sep 2027**. **Cost accrues now, is paid later.**
- **De minimis: single 50 t/yr cumulative threshold** — exempts ~90% of importers, retains ~99% of
  emissions. All-or-nothing: breaching mid-year triggers retroactive full obligation.
- Certificate price €75.36/t (Q1 2026), €75.28/t (Q2 2026)
- **In force:** cement, iron & steel, aluminium, fertilisers, electricity, hydrogen.
  **Proposed, NOT law:** ~180 downstream products from 1 Jan 2028 (trilogue unconcluded).
- **India–EU FTA signed 27 Jan 2026 — no CBAM exemption.**
- ⚠️ Whether **CCTS counts as "carbon price effectively paid"** under CBAM Art. 9 is **unresolved**
  — the **UK has already listed CCTS as qualifying** under its own CBAM. EU silent.

### 💰 The best single number in the whole research

**Defaults vs verified actuals:** default values carry a mark-up of **10% (2026) → 20% (2027) →
30% (2028)**. Reported gap: **€250–270/t on defaults vs €65–170/t on verified actuals.**

> **→ Measuring your actual emissions is worth roughly €100–200 per tonne of product.** That is a
> direct, citable ₹ answer to "why should I bother measuring?" — and it's the entire value
> proposition of your tool in one line.

Impact so far: ~€8–9bn/yr of Indian covered exports · GTRI estimates **15–22% price cuts** may be
needed (⚠️ *the widely-quoted "20–35% effective tariff" could not be verified — use 15–22%*) ·
**unwrought aluminium exports to the EU fell 41.7%** YTD Jan 2025→Jan 2026 · iron & steel down ~13%.

**Exposed MSME clusters:** **Jamnagar brass (~3,500 units)**, **Rajkot aluminium foundries**,
Ludhiana engineering.

### CCTS — obligation live, trading hasn't started

- Legal basis EC (Amendment) Act 2022 s.14AA; CCTS notified 28 Jun 2023
- FY2025-26 was the first compliance year; **Form A was due 31 Jul 2026 (passed)**
- **No trades yet.** CERC regulations gazetted 3 Mar 2026 — IEX/PXIL/HPX, monthly sessions, T+1,
  registry at Grid-India. **First trades expected ~Oct 2026.**
- ⚠️ **Floor/forbearance price band still unpublished.** Analyst range ₹250–1,500/tCO₂e.
  **This is the single biggest modelling gap — if you price CCTS credits, show a range, not a point.**
- 9 sectors, ~490 entities notified (full coverage ≈740, >700 MtCO₂e). GEI in tCO₂e/tonne product,
  baseline FY2023-24. Penalty = **2× average CCC price**. Unlimited banking, no borrowing.
  **Offsets cannot be used for compliance.**
- ⚠️ **Iron & steel GEI targets are still a DRAFT** (26 Jun 2026, 255 units). Don't state as final.
- **Offset mechanism = the MSME entry point.** Voluntary, project-based, for non-obligated
  entities. BEE Detailed Procedure v1 Mar 2025; **8–9 approved methodologies including industrial
  energy efficiency.** **Project start date must be on/after 1 Jan 2025.** Indian Carbon Market
  Portal live since Mar 2026; 40+ projects registered.

### Other schemes worth naming

- **MSME Sustainable (ZED) 2.0** — certification subsidy **80% micro / 60% small / 50% medium**,
  +10% women/SC-ST-owned, up to ₹5 lakh handholding. **7,03,585 certified as of 31 Jul 2026.**
  ⚠️ **ZED is a management-system rating, not a measured decarbonisation standard** — no mandated
  kWh/tCO₂ reduction. Don't overclaim it.
- **SIDBI**: 4E ₹10 lakh–₹5 cr ~7–8% (includes walk-through + detailed audit + bankable DPR) ·
  Green Finance up to ₹20 cr · **MSE-GIFT ₹478 cr, 2% p.a. subvention for 5 yrs on green loans up
  to ₹2 cr** (⚠️ extension beyond FY2025-26 unverified). **PRSF closed ~Jun 2025.**
- **Mandatory audits:** designated consumers above sector TOE thresholds must have a BEE-accredited
  audit **every 3 years** (S.O. 1378(E), 27 May 2014). **MSMEs below threshold have no obligation
  — their audits are voluntary and subsidised.** That's your market.
- Revised MSME definition effective 1 Apr 2025 (micro ₹2.5cr/₹10cr · small ₹25cr/₹100cr · medium
  ₹125cr/₹500cr). CGTMSE ceiling ₹5cr→₹10cr. Udyam registrations **7.83 crore**.
- PAT winding into CCTS: 9 GHG-intensive sectors transition by FY2026-27; 4 remain (thermal power,
  DISCOMs, railways, commercial buildings). ESCerts convert to CCCs.

### 🎯 The three monetisable hooks — rank them this way

1. **ADEETIE** — ≥10% savings, DPR reimbursed ₹1 lakh, 5%/3% subvention. *Live, national, funded.*
2. **CBAM verified actuals** — defaults cost **2–4×** actuals. *Only for Rajkot/Jamnagar/aluminium.*
3. **CCTS offset mechanism** — industrial energy efficiency is an approved methodology.
   ⚠️ *Frame as "plausible route," price as a range.*

Plus **Gujarat Aatmanirbhar** 25%/₹20 lakh equipment subsidy (§5b), same ≥10% threshold as ADEETIE.

### ⚠️ Unverified in this section — do not assert

CCC floor/forbearance price band · iron & steel GEI final notification · whether CCTS qualifies
under CBAM Art. 9 · MSE-GIFT extension beyond FY2025-26 · ZED 2.0 revised fee table · the "20–35%
CBAM effective tariff" figure (use **15–22%**).

---

## 5e. ⭐⭐ THE INTENDED USER FLOW — team-defined, LOCKED

> **This is the canonical flow.** Defined by the team, refined against research, agreed 2026-09-11.
> Build against this. If anything below conflicts with an earlier section, **this wins.**

```
M1   Onboard ─────── sector, location, size                    → Facility
M2   Inventory ───── equipment + MATERIALS + WASTE             → Nodes + Streams
                     three ways in: type it · talk to AI · UPLOAD BILL
M3   Asset Register ─ specs + confidence badges; AI fills gaps  → Node specs
M4   Flow Builder ── draw or AI-generate; EDGES CARRY QUANTITY  → Stream graph
M5   Dashboard ───── leaks, emissions, SEC, closure gap, confidence %
M6   Compliance ──── standing + subsidies, cited
M7   Insights ────── material swaps, equipment upgrades, process changes
M8   Recommendations RAG-cited, costed, ≥10% bundler → accept
M9   Report ──────── ESG / audit PDF + assumptions register
M10  Alerts ──────── carbon · cost · compliance events
M11  ↻ Next bill ─── predicted vs actual
```

### The six corrections folded in (all accepted by the team)

| # | Was | Now |
|---|---|---|
| 1 | Intake = type or talk to AI | **+ upload bill.** The bill is the only *auditable* number and the only route to balance closure. |
| 2 | Assets = machines only | **+ material inputs + waste streams.** Without materials the "Circular Alternative Recommender" half of the title has no input. |
| 3 | No trust signal | **Provenance badge on every value** + facility **Data Confidence %** |
| 4 | Alerts = machine underperforming / maintenance due | **Alerts = carbon, cost, compliance.** Maintenance may be a *consequence*, never the framing. |
| 5 | Flow ended at "implement" | **M11 loop** — next bill, predicted vs actual |
| 6 | Flow-builder edges decorative | **Edges carry `{kind, quantity, unit}`** — enables Sankey + branch-level closure |

### Two renames (free credibility)

- **M3 is "Asset Register" / "Machines", NOT "Real Time Data."** At that point the user is entering
  nameplate specs; nothing is live. The old name invites the one question you least want.
- **M5 says "Updated from your July bill", NOT "live" / "real-time."** It is *computed*, not
  observed. Say so.

### Genericity rule ✅

**The product is multi-sector; the demo is one story.** Engine keys on a `sector` field with a
benchmark table seeded for 5–6 sectors. Do **not** hardcode one cluster. Pick a single walkthrough
persona for the stage only.

---

## 5f. ⭐ The recommendation engine — how materials & waste actually work

### The universal pipeline (same 8 steps for every recommendation type)

```
1 FILTER    applicability predicates → is this route even possible here?
2 QUANTIFY  physics/empirical formula → tCO₂e and ₹
3 CONSTRAIN technical ceiling → max substitution %, max recovery %
4 COST      CAPEX (six-tenths scaling) + OPEX delta → simple payback
5 RANK      MACC position → confidence → payback
6 BUNDLE    greedy select until ≥10% total savings (unlocks ADEETIE + Gujarat)
7 CITE      RAG retrieves the standard / clause / case study
8 NARRATE   LLM writes the sentence AROUND the retrieved facts
```

**Step 3 is what separates this from a chatbot.** Never say *"use recycled aluminium."* Say
*"up to 60% recycled content is achievable for non-structural castings; above that, alloy impurity
limits bind."* That is what an actual consultant says, and RAG fetches the spec that defines the
tolerance.

### A · MATERIALS

**Intake shape:**
```json
{ "name": "...", "class": "steel|aluminium|PET|paper|cement|dye|solvent|packaging",
  "qty_per_year": 0, "unit": "t", "source": "virgin|recycled|bio",
  "spec_requirement": "...", "supplier_distance_km": 0 }
```

**Each material class carries substitution routes:**
```json
{ "from": "virgin_aluminium", "to": "recycled_aluminium",
  "ef_from": 11.5, "ef_to": 0.6,          // tCO₂e per tonne
  "max_substitution_pct": 0.60,            // technical ceiling
  "cost_delta_per_t": -12000,              // NEGATIVE = cheaper
  "constraints": ["alloy spec tolerance", "impurity limit", "surface finish"],
  "evidence_refs": ["BIS ...", "case study ..."] }
```

**Maths:**
```
CO₂ saved  = qty × substitution_pct × (EF_from − EF_to)
₹ delta    = qty × substitution_pct × (price_to − price_from)
```

⭐ **Many material swaps have NEGATIVE cost** — recycled input is often cheaper than virgin. Those
land below the MACC zero line and become the *"free money"* headline.

**Three recommendation families:**
1. **Substitute** — virgin → recycled / bio / lower-EF alternative
2. **Reduce** — yield improvement, less scrap, lighter design (same function, less material)
3. **Re-source** — same material, closer supplier (transport EF) or lower-EF producer
   (e.g. EAF steel vs BF-BOF)

### B · WASTE

**Intake shape — properties are everything:**
```json
{ "stream": "...", "type": "heat|solid|liquid|gas",
  "qty_per_year": 0, "unit": "t|GJ|kL",
  "current_destination": "landfill|flare|drain|sold|reused",
  "properties": { "temperature_C": 0, "moisture_pct": 0,
                  "contamination": "low|med|high", "COD": 0 } }
```

**Route selection = the waste hierarchy (the real circular-economy framework):**
```
1 PREVENT   don't generate it
2 REUSE     same process, direct
3 RECYCLE   back into own process  ← the closed loop
4 RECOVER   energy/material recovery
5 TREAT     reduce harm
6 DISPOSE   landfill ← the baseline you're displacing
```

**Property bands drive eligibility:**

| Stream | Band | Eligible routes |
|---|---|---|
| Waste heat | 150–400 °C | economizer · air preheater · absorption chiller · ORC |
| Waste heat | < 150 °C | feedwater preheat · process/space water heating |
| Metal scrap | low contamination | **in-house remelt (closed loop)** |
| Organic waste | high moisture | biogas |
| Rejects / fines | — | reprocess into own feedstock |

**Maths — two parts, and the second is usually much bigger:**
```
CO₂ saved = avoided_disposal_emissions
          + DISPLACED_VIRGIN_INPUT        ← the big one
```
Recovering heat displaces fuel. Remelting scrap displaces virgin metal.

### ⭐ C · The elegant bit — waste recovery closes back into materials

**A waste stream recovered becomes a material input avoided.** That is literally the "recycling
loop" the PS asks for, and it makes the two modules one system:

```
Waste[metal scrap] ──RECYCLE──► Material[virgin metal] avoided
                                 → EF delta → tCO₂e + ₹ saved
```

**→ The visual payoff:** when the user accepts that intervention, the **flow builder draws the new
edge** — an arrow from the waste node back to the material input, closing the circle. The
before/after toggle on the plant map shows the loop appearing. **That is the money shot of the
demo**, and it's a direct render of the data model, not an animation.

### D · The trust system — spec

Every field carries `confidence`:

| Value | Means | Badge |
|---|---|---|
| `documented` | from a bill, invoice, or nameplate photo | 🟢 ±5% |
| `derived` | calculated from documented inputs | 🟡 ±15% |
| `assumed` | sector-template default or AI guess | 🟠 wide |
| `measured` | live meter | ⚪ *not connected* |

**Rules:**
- **Facility Data Confidence %** = weighted by each field's *contribution to total emissions*
  (a wrong load factor on the furnace matters; on the office AC it doesn't)
- **An intervention inherits the confidence of the worst input it depends on.** If a recommendation
  rests on an assumed load factor, the card says so.
- **The badge sits on the number, never in a footnote.**
- Every `assumed` value appears in the **Assumptions Register** in the report.

---

## 5g. ⭐ Tech stack — DECIDED

**Team: 3 people. Guiding principle: architectural discipline is free and visible; infrastructure
is expensive and invisible.** A judge can see a clean domain layer with a green test suite. No judge
will ever see a Redis cache.

| Layer | Decision | Why |
|---|---|---|
| Frontend | **React + Vite** (not Next.js) ✅ | repo already has Vite + shadcn + extracted tokens; Next buys unneeded SSR and costs a migration |
| Engine | **FastAPI + Pydantic** ✅ | physics + ML + OCR are Python; **Pydantic is the unit-discipline enforcer** |
| Auth/CRUD | **keep the existing Express backend** ✅ | auth + OTP already works; Express = gateway, FastAPI = compute |
| DB | **MongoDB Atlas, single store** ✅ | the process graph genuinely *is* a document; Atlas gives **BM25 + vector + `$rankFusion` RRF natively**, so RAG needs no second DB |
| Redis | ❌ **skip** | 3 users, 72 hrs. `lru_cache` covers it. *"We measured; nothing was slow enough"* beats having it. |
| Load balancer | ❌ skip — **but draw it in the HLD** | free answer to the scale question |
| Rust | ❌ **no** | no performance problem exists; clearest no on the list |
| Hosting | **Vercel/Netlify (FE) + Render/Railway (BE)**; save the AWS $100 | **deploy on day 1, not day 3** — "works on my machine" at hour 70 is the #1 killer |
| cPanel | static files only | shared hosting won't hold a long-running FastAPI process |

**LLMs:** **Gemini primary** (250K TPM — only one with RAG headroom) · **Groq secondary** (fast small
calls) · **Sarvam** for a Gujarati/Hindi mode — Indian, sponsor-friendly, real differentiator, ~2 hrs
if core is done · **Ollama + Qwen 7B on the M4 as offline safety net only** (Metal + unified memory;
the old Mac won't run it; never primary — it thermally throttles mid-demo).

### Clean Architecture layout

```
engine/
├── domain/              # PURE PYTHON — no FastAPI, no DB, no HTTP, no LLM
│   ├── units.py         #   the unit registry ← prevents the #1 demo killer
│   ├── factors.py       │   balance.py   (closure)
│   ├── leaks.py         │   interventions.py │ macc.py
├── application/         # use cases — assess_facility.py
├── ports/               # interfaces (ABC) — repository.py, llm.py
└── adapters/            # http_fastapi.py, db_mongo.py, llm_gemini.py, ocr_tesseract.py
```

`domain/` imports nothing from the other layers → engine unit-tests in milliseconds with no
network · **demoable from a CLI if the UI dies** · Gemini→Groq→Qwen is a one-file swap.

**TDD the physics, not the CRUD.** ~40 tests on formulas. Running `pytest` green on stage beats any
architecture diagram, and it catches the unit bugs.

### Repo rules that make AI coding agents effective

1. **Types are the spec** — Pydantic + TypeScript
2. **Tests are the contract** — an agent iterates to green unsupervised
3. Small single-purpose files, honest names (`balance.py`, never `utils.py`)
4. **One schema file as source of truth** — the process-graph JSON
5. A root **`CLAUDE.md`**: architecture, conventions, how to test, what not to touch
6. No magic — explicit imports, no metaprogramming, no implicit globals
7. Pure functions wherever possible

> Clean Architecture and agent-friendliness turn out to be the same property.

### Integration discipline

**The process-graph JSON schema is the contract. Write it in hour one, freeze it, all three code
against it.** Branch per person, **integrate every 4 hours**, never let a branch live overnight.

---

## 5h. ⭐ The RAG pipeline — claim-to-evidence binding, not Q&A

### The inversion that makes this different

**This is NOT question-answering.** The query is never something a user types — it is a
**structured claim the engine already computed**, looking for its justification.

```
Normal RAG:  user question → retrieve → generate answer
Ours:        engine emits structured claim → retrieve evidence
             → VERIFY the claim is supported → attach citation → narrate
```

Because the query is machine-generated, it's far richer than anything a human would type:

```json
{ "intervention": "recycled_aluminium_substitution",
  "sector": "foundry", "process": "melting", "jurisdiction": "IN-GJ",
  "claim_type": "technical_ceiling", "value": 0.60 }
```

→ **Metadata-filtered retrieval**: filter by sector / jurisdiction / doc_type **before** the vector
search. Vastly more precise than semantic search over an undifferentiated blob.

### Chunk by clause, not by token window

Regulation PDFs have structure — article numbers, clause numbers, table rows. A 512-token sliding
window destroys exactly what makes a citation useful. **Every chunk must be a citable unit:**
`CBAM Regulation Art. 9(1)` · `BEE PAT Cycle VII, Table 3, Foundry`. Store the citation label and
page as metadata so the UI can render the chip and deep-link.

### Corpus: small, curated, hand-labelled

**~15–20 documents, 200–400 pages.** At that size you can hand-label every document:
`{jurisdiction, sector, doc_type, authority_level, year}`.

**Authority level is a real ranking signal** — BIS/regulation > BEE/government report > peer-reviewed
case study > vendor whitepaper. Use it as the tiebreak. That's what an auditor actually does.

### ⭐ The verification step — a RAG system that admits when it found nothing

After retrieval, one cheap structured LLM call per candidate:

```
SUPPORTS | CONTRADICTS | NOT_ADDRESSED
```

If `NOT_ADDRESSED` → the recommendation still ships, but flagged
**"uncited — engineering estimate."**

> Most teams will let the LLM hallucinate a plausible-looking citation. **Showing an explicit
> "no supporting source found" badge is the single most trust-building thing in the whole product.**

### ⭐ Precompute — the decision that makes the demo bulletproof

~60 interventions × ~6 sectors ≈ **360 claim combinations. Precompute every citation offline and
cache it in Mongo.**

At demo time, retrieval is an **O(1) dictionary lookup** — zero latency, zero API dependency,
**zero wifi risk**. The live path exists for cache misses and uses the same code.

This directly solves the "venue wifi kills the demo" risk, and almost nobody does it.

### The pipeline

```
INGEST  (offline, once)
  PDFs → pymupdf4llm → clause-aware chunking → hand-labelled metadata
       → Gemini embeddings → Mongo Atlas (vector index + text index)

BIND    (offline, precompute all 360)
  for each (intervention × sector):
       build structured claim
       → filtered hybrid retrieval ($vectorSearch + $search → $rankFusion RRF)
       → rerank by authority_level
       → VERIFY (SUPPORTS / CONTRADICTS / NOT_ADDRESSED)
       → store citation bundle

SERVE   (runtime)
  engine emits recommendation → O(1) lookup of citation bundle
       → LLM narrates AROUND the retrieved facts (never invents them)
       → UI renders claim + citation chip + confidence badge
       (cache miss → live path, identical code)
```

### Evaluation — a real number for the slide

Build a **20-claim eval set** with known-correct source documents. Measure **hit-rate@3**.
30 minutes of work, and it gives you: *"citation retrieval finds the correct source 85% of the
time on a held-out set."* **No hackathon team brings a retrieval metric.**

---

## 5i. ⭐ UI MAPPING — every kit screen → what we build

**Local assets (scraped 2026-09-11):**

```
design/
├── INDEX.html            ← open this first: browsable contact sheet of everything
├── screens/              41 desktop screens @1440px, PNG
├── assets/               71 image assets — 29 are MACHINE RENDERS (the sprites)
├── assets-manifest.json  file · dimensions · kind · size
├── tokens.css  tailwind.tokens.js  tokens.json
```

### Global changes — apply to EVERY screen

| # | Change | Rule |
|---|---|---|
| G1 | **Every metric re-based** | Only three units may appear as headline numbers: **tCO₂e · ₹ · % vs benchmark**. No bar, °C, m³/h survives as a primary metric. This is the single biggest anti-drift rule. |
| G2 | **Provenance badge on every value** | 🟢 documented · 🟡 derived · 🟠 assumed · ⚪ not connected |
| G3 | **"Updated from your July bill"** | never "live" / "real-time" / "12s ago" unless something genuinely is |
| G4 | **Sidebar relabel** | see nav map below |
| G5 | **Machine → Process Unit** | vocabulary: unit, stream, SEC, leak — not device, compressor, alarm |
| G6 | **`Optimize` → `Fix this`** | and `Health` → `Leak Score` everywhere |
| G7 | **Status pills re-mapped** | Running/Warning/Offline → **OK / Leaking / Unmeasured** |

### Nav — the sidebar is a 1:1 relabel, no restructure

```
Overview            → Facility Overview        (M5)
Real Time Data      → Asset Register           (M3)   ← RENAME, not real-time
Historical Data     → Trend & Benchmark        (M5b)
Compressor          → Plant Flow               (M4)
AI Recommendations  → Circular Advisor         (M7/M8)
Maintenance Schedule→ Action Plan              (M10)
Generate Report     → Compliance & Report      (M6/M9)
Setting             → Settings
```

### Screen-by-screen map

| Kit screen (`design/screens/`) | Module | Becomes | Key changes | Pri |
|---|---|---|---|---|
| `on-boarding` | M1 | **Onboarding** | sector · district · size · contract demand (kVA) | MUST |
| `sign-*` (10 screens) | M1 | **Auth** | **zero build** — repo has Firebase+JWT+OTP. Reskin only. | FREE |
| `compressor-add-new-device` | M2 | **⭐ Add Source** | *"Input Device Code"* → **3-tab intake: Type it · Talk to AI · Upload bill.** Tabs for **Equipment / Material / Waste** | MUST |
| `compressor-add-device-qr-code` | M2 | Scan nameplate | QR → **photo of the nameplate plate** → OCR | COULD |
| `real-time-data` | M3 | **Asset Register** | machine cards → **unit cards**; Temp/Pressure → **tCO₂e/yr · SEC · Leak Score**; use the 29 machine renders as unit art | MUST |
| `real-time-data-machines-status` | M3 | Unit status grid | pills → OK / Leaking / Unmeasured | MUST |
| `compressor-machines-machine-details` | M3 | **Unit Detail** | Name/Type/Location stay; add **nameplate kW · hours · load factor · fuel**; each with badge | MUST |
| `compressor-machine-…-performance-analyze` | M5 | **Leak breakdown** | Runtime/Cycle/Oil/Motor rings → **4 leak types**: direct · efficiency · circularity · **closure** | MUST |
| `compressor-grid` ⭐ | M4 | **⭐⭐ Plant Flow** | pipes+chevrons = **energy/material streams** (width=qty, colour=leak); becomes **React Flow** canvas; **accepted intervention draws the new loop edge** | MUST |
| `compressor-list` | M4 | Flow as list | table fallback of the graph | SHOULD |
| `dashboard` | M5 | **Facility Overview** | 4 KPIs → **tCO₂e/yr · ₹ at risk · ₹ free abatement · Data Confidence %**; Pressure Gauge → **SEC vs benchmark**; **Alert Information → Top Leaks**; Energy bar → **carbon budget / zone**; Health donut → **Leak Score**; AI Suggestion → top circular fix | MUST |
| `dashboard-performance-optimize` ⭐ | M8 | **⭐⭐ Intervention card** | 73%→81% becomes **Leak 42→78**; 3 bullets → **3 circular actions**; Expected Impact → **−62 tCO₂e/yr · ₹4.2L/yr · 14-mo payback**; **+ citation chip + ≥10% bundle indicator** | MUST |
| `dashboard-cycle-count` | M5 | Load heatmap | hour×day → **carbon intensity by shift** (time-of-use) | COULD |
| `dashboard-runtime-hours` | M3 | Operating hours | feeds the derived-tier calc | SHOULD |
| `historical-data` | M5b | **Trend** | pressure → **tCO₂e & SEC over time**; the "25% Increasing" delta chip is perfect for **closure gap trend** | SHOULD |
| `historical-data-select-device-comparasion` | M5b | **⭐ Benchmark** | COMP-01 vs COMP-02 → **your SEC vs cluster best-practice**. Two pickers already built. | SHOULD |
| `ai-recommendation` | M7 | **Circular Advisor hub** | 4 chips → **Top Leaks · Circular Alternatives · Cost & Payback · What-If** | MUST |
| `ai-recommendation-chat-room` | M7 | Advisor detail | bullets + embedded chart = **exactly** the narrator output shape; **add citation chips under each claim** | SHOULD |
| `compressor-machines-documents-list` | M9 | **⭐ Compliance vault** | 4 categories → **ADEETIE · Gujarat subsidy · CBAM/ESG · Assumptions Register**; Export All → **report bundle** | MUST |
| `compressor-machines-documents-grid` | M9 | Same, grid | — | SHOULD |
| `general-report` | M9 | **Report builder** | Daily/Weekly/Monthly + range + series picker + Export; table's **Efficiency %** → **SEC vs benchmark** | MUST |
| `general-report-view-detail` | M9 | **⭐ Report preview** | **every number hyperlinked to its source** (bill page / clause / formula) — P3's signature | MUST |
| `maintenance-schedule` | M10 | **Action Plan** | Critical/Overdue/In Progress → **Quick wins (<12mo) · Needs finance · Done**; cards carry ₹ + tCO₂ + subsidy status | SHOULD |
| `maintenance-schedule-add-schedule` | M10 | Add action | owner + due date | SHOULD |
| `real-time-data-event` | M10 | **Audit trail** | Fault/Maintenance → **data-change log** (provenance history) | SHOULD |
| `setting-notification` | M10 | **Alert rules** | toggles → **SEC drift · closure gap · zone change · subsidy deadline** — never "machine fault" | COULD |
| `setting-employees` | — | Team / **consultant mode** | multi-facility list for EAC use case | COULD |
| `setting-profile` | — | Facility profile | — | SHOULD |

### Screens we must BUILD (not in the kit)

| Screen | Why | Build in |
|---|---|---|
| **MACC curve** | the costed-recommendation payoff; PS asks for it explicitly | kit card style, Recharts |
| **Sankey** | energy/material → emissions | kit card style |
| **"How we calculate"** | P1's Physics Notebook — every formula + citation + test | plain page |
| **`/debug`** | assessment JSON + retrieval traces + timings | plain page |

### Asset usage

- **29 machine renders** → process-unit art on the Asset Register cards **and** as sprites on the
  Plant Flow map. Isometric, consistent lighting, transparent — ideal as 2.5D sprites.
- **Recolour by leak severity** via CSS `filter: hue-rotate()` / overlay tint using the `leak`
  palette, so one sprite serves all five states.
- Avatars/icons → reuse as-is for team + consultant mode.

### The three demo-critical screens

If time collapses, these three carry the entire pitch:
1. **`compressor-grid` → Plant Flow** (the wow)
2. **`dashboard-performance-optimize` → Intervention card** (the money)
3. **`general-report-view-detail` → Report with receipts** (the credibility)


---

## 5j. ⭐ IDEATION REPORT — submitted artefact

**File:** `report/greenarc.tex` → `report/greenarc.pdf` (39 pages). Build with
`tectonic greenarc.tex`. Figures in `report/figs/`.

**Identity (locked):** Project **GreenArc** · Team **Foxbat** · Virajkumar Patel,
Krushna Parmar, Neel Prajapati · Dhirubhai Ambani University, Gandhinagar.
Logo = SmartyAir mark exported from Figma (`figs/logo-icon.png`).

### Coverage against the submission form

| Form requirement | Section |
|---|---|
| Problem statement | §1 The factory that cannot see itself · §5 Problem definition |
| Proposed solution | §2 GreenArc at a glance · §7 System design |
| Approach | §4 Worked example · §8 Methodology |
| **Key features** | **§3 Key features (F1–F14)** |
| Technology plan | §10.4 Technology selection |
| Implementation plan | §15 Plan |

Also included beyond the minimum: gap analysis, FR1–13 / NFR1–6, traceability
matrix, evaluation criteria, risk register.

### ⭐ F1–F14 — the canonical feature list (build against this)

| ID | Feature | Priority |
|---|---|---|
| F1 | Three-path intake: document upload · conversation · direct entry | MUST |
| F2 | Process graph with **quantified edges** | MUST |
| **F3** | **Energy balance closure detection** ⟵ primary diagnostic | MUST |
| F4 | SEC vs sector benchmark | MUST |
| F5 | Four-class loss taxonomy + composite ranking | MUST |
| **F6** | **Circular intervention engine** — material · waste · equipment | MUST |
| F7 | Technical ceilings and applicability constraints | MUST |
| F8 | MACC with payback | MUST |
| **F9** | **Threshold bundling against named schemes** (≥10%) | MUST |
| F10 | Provenance tiers + uncertainty bands | MUST |
| F11 | Sensitivity ranking of assumptions | SHOULD |
| **F12** | **Source-bound recommendations + explicit unreferenced flag** | MUST |
| F13 | Audit-grade report + assumption register | MUST |
| F14 | Measurement and verification loop | COULD |

**Bold = the five differentiators.** If scope has to be cut, cut around these.

### Numbers locked by the report — the engine must reproduce them

The worked example is now a **published commitment**, so the engine's test suite
should reproduce it exactly.

| Quantity | Value |
|---|---|
| Castings despatched | 600 t/yr |
| Purchased primary ingot | 480 t/yr |
| Electricity billed | 888,000 kWh/yr @ Rs. 7.50/kWh |
| Attributable demand | 731,808 kWh |
| **Closure gap** | **156,192 kWh (17.6%)** |
| SEC / benchmark / γ | 1,480 vs 1,150 kWh/t → **28.7%** |
| Scope 2 emissions | 646 tCO₂e (grid EF **0.727** tCO₂e/MWh, CEA) |
| Embodied emissions | 7,248 tCO₂e (primary Al **15.1**, secondary **0.52** t/t) |
| Total baseline | **7,894 tCO₂e** (8% electricity / 92% material) |
| Bundle abatement | 1,452 tCO₂e/yr · Rs. 25.24 lakh/yr · Rs. 14.85 lakh capex |
| Energy measures | 110,900 kWh = **12.5%** of bill → clears the 10% threshold |

Asset list: melting furnace 300 kW × 3,200 h × 0.55 · holding furnaces 60 × 6,000
× 0.30 · compressor 37 × 5,200 × 0.42 · lighting/aux 15,000 kWh.

### ⚠️ Outstanding

- Architecture poster (`figs/arch-poster.png`) has four typos: **Engige→Engine,
  Aecess→Access, supplor→support, contraticts→contradicts**. Regenerate.
- Poster renders small on a portrait page; consider a landscape full page.
- Drive link must be set to **Anyone with the link → Viewer**.


---

## 5k. 🔨 BUILD STATUS

### Done — the contract and the primary diagnostic

```
engine/
├── CLAUDE.md              rules for anyone (or anything) writing code here
├── pytest.ini  requirements.txt
├── domain/                PURE. no HTTP, no DB, no model provider.
│   ├── units.py           unit registry — NFR2 enforcer
│   ├── schema.py          ⭐ THE CONTRACT: Facility / Node / Stream /
│   │                      BillingPeriod / Measured / Tier
│   └── balance.py         ⭐ F3 energy balance closure
└── tests/
    ├── fixtures.py        the published worked example, as data
    ├── test_units.py      conversion, dimension safety, asset energy
    └── test_balance.py    closure identity, materiality, provenance, determinism
```

**53 tests passing in 0.08 s.** The engine reproduces the published figures
exactly: attributable 731,808 kWh · billed 888,000 · gap 156,192 (17.6%).

Design decisions worth remembering:

- `Q` is a dimension-safe quantity. `Q.of(1,"kWh") + Q.of(1,"kg")` raises. Indian
  scale words (`lakh`, `crore`) are units, because that is a real error source.
- `Tier` + `weakest()` implement F10. A result inherits the weakest tier it rests
  on, which is why the worked example closes at **T3** (the assumed auxiliary load).
- A process node must declare **either** a complete nameplate rating **or** a
  measured quantity, never both and never a partial rating. A silently defaulted
  load factor is how wrong numbers get published.
- `is_material` gates on rho > 5%, the combined tolerance of nameplate ratings and
  load-factor estimates.

### Next, in order

1. `domain/factors.py` — versioned, cited emission-factor set (F4 groundwork)
2. `domain/sec.py` — specific energy consumption and benchmark gap (F4)
3. `domain/leaks.py` — four-class taxonomy and composite score (F5)
4. `domain/interventions.py` — catalogue, physics, ceilings (F6, F7)
5. `domain/macc.py` — abatement cost and threshold bundling (F8, F9)
6. `adapters/http_fastapi.py` — `POST /assess`
7. Frontend: React Flow graph editor against `schema.py`

**Run:** `cd engine && ../.venv/bin/python -m pytest`

---

## 6. The product

**Working name:** LeakLens 🟡 *(alternatives: CarbonTrace, CircuLoop, Loopr)*

**Positioning line (revised after GEDA research):** *GEDA funds 200 walk-through energy audits a
year, by hand, at ₹7,500 each. We make one auditor cover ten times the units — and give the MSME
the subsidy paperwork that pays for the fix.*

**Backup line:** *Not another carbon calculator. A diagnostic instrument that finds where carbon
leaks, corroborates the claim, and hands you a costed repair plan — and the paperwork.*

### Core flow

```
Upload bills ──OCR──> process graph JSON ──auto-layout──> plant map
                              │
                   factor engine + benchmarks + BALANCE CLOSURE
                              │
                   Leak Scores per unit ──> red glow on the map
                              │
                   intervention catalog + cost model + RAG citations
                              │
                   MACC + payback ──> before/after toggle
                              │
                       Compliance report (PDF)
```

### The leak taxonomy — the intellectual core ✅

1. **Direct leak** — node emits disproportionately to its output (absolute tCO₂ hotspot)
2. **Efficiency leak** — gap between actual specific energy consumption (kWh/ton) and a **sector
   benchmark** (BEE PAT / best practice). *"Compressed air at 0.14 kWh/Nm³ vs 0.09 best-practice
   → 36% leaking."*
3. **Circularity leak** — a mass/energy stream going to landfill or flare that has a known
   valorization route (waste heat → ORC/absorption chiller; scrap → remelt; organics → biogas)
4. **Closure leak** ⭐ — see §8. Unaccounted energy between computed demand and the bill.

**Leak Score** = f(absolute tCO₂, benchmark gap, recoverability, actionability) — ranked and
**explainable**, so you can always show *why* a node scored.

### The 4-layer recommender ✅ (honest, defensible, not hand-wavy)

| Layer | What | Why it's defensible |
|---|---|---|
| **L1 Rules** | Intervention catalog (~60–100 entries) with applicability predicates (process type, fuel, temp band, scale, sector) | Deterministic, fast, correct |
| **L2 Physics** | Real formulas. VFD on centrifugal fan: power ∝ speed³ → savings = 1 − (Q₂/Q₁)³. Heat recovery: Q = ṁ·cp·ΔT·ε. Material swap: Δ = (EF_virgin − EF_recycled) × tonnage. CAPEX via six-tenths scaling rule → payback, NPV | It's engineering, not guessing |
| **L3 ML ranking** | k-NN / gradient-boosted ranker over plant-profile vectors: *"facilities like yours that did X achieved Y%"*; embedding match of waste-stream text → circular routes | Genuine ML that improves as Mongo accrues assessments |
| **L4 LLM narrator** | Turns computed numbers into plain language + the report, **with RAG citations** | **The LLM explains; it never invents the numbers.** Say this on stage. |

### Emission factors (seed values — cite every one)

Grid (CEA India) ~0.71–0.82 tCO₂/MWh · diesel 2.68 kg/L · LPG 2.98 kg/kg · coal ~2.42 kg/kg.
Embodied: virgin steel 1.85 vs recycled 0.68 t/t · virgin Al ~11.5 vs recycled ~0.6 · cement
clinker ~0.87 · virgin PET 2.7 vs rPET ~1.1. **Version the factor DB and cite IPCC/DEFRA/CEA per
factor — citations are what make judges believe the numbers.**

---

## 7. The sensor credibility problem ✅ — most important section

### The reframe

The PS says *"a business **inputs process data**."* It never says sensors. Its user is an SME that
doesn't know where its carbon comes from **precisely because it has no instrumentation.** A plant
with a full IIoT mesh already has the answer.

**Real-time sensor analytics is self-added scope, it's the one part that can't be defended, and it
drags you toward "Predictive Maintenance for Solar & Wind Assets" — a different PS on the same
list.** Being mistaken for the wrong problem statement costs more than looking less flashy.

**Don't delete sensors. Demote them to a tier.**

### Three-Tier Confidence Model ✅ — build this

| Tier | Source | Confidence | UI treatment |
|---|---|---|---|
| **1 · Documented** | Utility bills, invoices, nameplate ratings (OCR'd) | **±5%** | 🟢 "From bill · Jul 2026" |
| **2 · Derived** | Engineering calc: 110 kW × 6,000 hrs × 0.72 load factor | **±15%** | 🟡 "Estimated · tap to refine" |
| **3 · Measured** | Live meter / sensor | **±2%** | ⚪ **"Not connected"** |

**The winning move: show Tier 3 as a visible empty state.**

> ⚪ *Compressor C-01 — currently estimated from nameplate (±15%). **Connect a meter** to raise
> confidence to ±2%.*

You are not hiding the missing sensors — you are **designing for their absence**, which is what a
real product for this user must do. This mirrors how GHG Protocol and CBAM actually work (CBAM
makes you declare whether a value is *actual* or *default*). Bills are also the **auditable**
source: an ESG auditor wants the invoice, not your sensor log.

### Five proofs — "you can't prove the data is accurate, you prove the model is real"

1. **Let the judge break it.** Editable assumption panel on screen. Judge changes load factor
   0.72 → 0.85; **every downstream number moves correctly** — emissions, leak ranking, MACC order,
   payback. A hardcoded demo physically cannot do this. Thirty seconds and the question is dead.
2. **One genuinely real channel, zero hardware.** Stream your own laptop's power draw
   (`powermetrics` on macOS, `/sys/class/power_supply` on Linux) as a live sensor. *"That gauge is
   this laptop's actual draw — watch it spike when I run the model."* ~30 min, completely honest.
3. **Make the pipe real.** Ship `POST /api/telemetry`. Hand a judge your phone, let them post a
   reading, watch the dashboard update. *"One live channel today; identical architecture for 200."*
4. **Physics-based simulation, not `Math.random()`.** Drive the simulator from the **same formulas
   as the leak engine**, seeded and deterministic. Label it `SIMULATED — demo mode` with a toggle.
   Volunteering it is a credibility signal; being caught hiding it ends the run.
5. **Assumptions Register** — one screen listing every assumption, value, source, citation. The
   kit's Documents screen is the shell. Real consultants ship this; almost no hackathon team does.

### The one-sentence defence

> *"We don't assume sensors — our users don't have them, that's why they're blind. We compute from
> documents an auditor would accept, we show a confidence band on every number, and we show exactly
> where a meter would tighten it. Here — change any assumption and watch the model move."*

---

## 8. The nine ideas, ranked

### ① Energy-balance closure error as the leak detector ⭐⭐ *the spine*

Sum every known asset: nameplate kW × hours × load factor. Compare to the **bill**.

> Computed demand **61,000 kWh** · Billed **74,000 kWh** · **Unaccounted 13,000 kWh (18%)**

That gap is a leak **findable no other way** — phantom loads, idle-running machines, equipment
degraded far below rated efficiency. This is literally how professional energy auditors work, and
it needs **zero sensors**: a bill and an equipment list. It solves the sensor constraint and makes
"leak-point detection" rigorous. Almost nobody will think of this.

### ② Stop selling tonnes. Sell revenue at risk. ⭐

No SME wakes up wanting carbon data; they wake up worried about losing a customer. First screen
should read **"₹2.4 Cr of your export orders are exposed under CBAM"** — not *"You emit 1,240
tCO₂."* Same engine, entirely different product.

### ③ Frame abatement as found money ⭐

A large share of industrial abatement has **negative cost**. Headline KPI:
**"₹18.4 lakh of free abatement you're leaving on the table."** The MACC's below-zero bars *are*
the pitch.

### ④ The ranking-robustness defence ⭐ *(unattackable)*

> *"We don't claim ±2% absolute. If every factor is off 20% in the same direction, the **ranking is
> unchanged** — and ranking decides what you fix first. We optimise for correct ordering and show
> our confidence band on every number."*

### ⑤ Time-of-use carbon — the zero-CAPEX intervention

Grid intensity swings hourly; the same kWh at 2pm (solar) vs 8pm (coal peaking) carries very
different CO₂. One recommendation costs **₹0**: *"Shift batch dyeing three hours earlier — 31
tCO₂/yr, no capex, starts Monday."* Free via Electricity Maps. Invisible to every other team.

### ⑥ Close the loop to action — generate the RFQ

The distance between *"install a VFD"* and an installed VFD is: who sells it, what it costs, who
finances it. Each accepted intervention emits a **procurement packet** — spec, RFQ text, vendor
categories, and the **matching subsidy application pre-filled**. The PS asks for "concrete."

### ⑦ Did it work? — the M&V loop

Next month's bill arrives. Predicted 62 tCO₂ saved; meter says 54. Show **predicted vs actual**
and let the error retrain your factors. Turns a calculator into a system that earns trust.

### ⑧ The real customer isn't the SME

SMEs won't pay. The OEM needing Scope 3 from 200 suppliers will; so will the bank doing green
lending. **Free for the SME, paid portfolio view for the buyer/lender.** One extra screen, and you
have an answer when a judge asks "who pays?"

### ⑨ Satellite corroboration

[Copernicus Sentinel-5P / TROPOMI](https://documentation.dataspace.copernicus.eu/Data/SentinelMissions/Sentinel5P.html)
— free, open, daily, global CH₄ and NO₂ at 7×7 km, built to spot hotspots from industry, mining
and waste. Pitch line: *"Every other carbon tool believes what the factory types in. Ours checks
it against the sky."*

**⚠️ State the limitation before a judge does:** 7 km can't isolate one SME. Frame it as (a) an
**industrial-cluster** anomaly signal — Morbi, Surat, Ankleshwar, Vapi are dense enough — and (b)
a data-quality flag, not per-plant attribution. Pair with **OpenAQ** ground stations for two
*independent* corroborations.

---

## 9. Gaps in the problem statement itself

The white space the PS leaves open — each is unclaimed territory:

1. **"Top emission sources" — relative to what?** No baseline concept. Whoever brings a real
   benchmark owns the word "top."
2. **"Estimated cost" — but never who pays.** Financing/subsidy eligibility is wide open.
3. **Time doesn't exist in the PS.** No hour, season, or tariff window. → idea ⑤
4. **No verification.** It says "recommends" and stops. Nobody asks *"did it work?"* → idea ⑦
5. **"Industry regulators" listed as a user, then ignored.** One read-only shared link serves a
   user nobody else serves.
6. **"Circular" will be read as "efficient" by 90% of teams.** Material loops are the actual ask.
7. **No uncertainty concept.** The confidence tiering fills a hole the PS didn't know it had.

### Gaps in *our own plan* — flagged, must fix

| PS requirement | Plan status | Action |
|---|---|---|
| **materials** | ❌ missing | Virgin vs recycled feedstock is where the biggest circular wins live. **Must add.** |
| **waste streams** | ⚠️ vague | Make it a first-class stream with a destination (landfill / flare / recycle / valorize) |
| **"circular interventions"** | ❌ | *"Do general maintenance"* is maintenance advice, **not circularity**. PS names three kinds: alternative materials, recycling loops, process changes. |
| regulator user | ❌ | Cheap: read-only shared report link |
| **drift risk** | ⚠️ | "Failure prediction," "health scores," "maintenance" → sliding into predictive maintenance. **Every metric on screen must read in tCO₂e, ₹, or % above benchmark.** |

---

## 10. Design system — extracted from Figma ✅

**Source:** UI8 / dpopstudio "SmartyAir — AI-Powered Industrial Monitoring Dashboard UI KIT",
file key `sDDy6UhcW11s91pxJQo9r8`. Extracted 2026-09-11 via Figma REST API.

⚠️ **Rotate the Figma PAT after the hackathon** — it was pasted in chat.
⚠️ **Credit dpopstudio/UI8** in the README and on a final slide.

### Inventory

**363 frames · 36 unique desktop screens @1440×1024**, in four complete parallel sets: Image/
Non-Image × Light/Dark — plus a **full mobile set @390px**. "Non-Image" is not a partial; it's the
same 36 screens without product photography. Also: a Component page (Form Input, Avatar, Buttons,
Sidebar/Navbar/Cards, Logo, Labels) and **71 extractable image assets** including the isometric
machine renders.

### Tokens — written to `design/`

- `design/tokens.css` — **shadcn CSS variables in HSL, light + dark.** The repo's shadcn
  components already read `--primary`, `--card`, `--border`, so dropping this in restyles the
  entire existing app. Includes `--chart-1..5` so Recharts inherits.
- `design/tailwind.tokens.js` — merge the `extend` block for named utilities
- `design/tokens.json` — machine-readable; the plant map reads severity colours from it

**Palette:** brand blue `#2D71F7` (50→600) · neutral 12 steps `#F8FAFB`→`#0D0D12` · success
`#40C4AA` · error `#DF1C41` · warning `#FFBE4C` · info `#33CFFF` (each 6 shades)

**Type:** Plus Jakarta Sans (UI) · Manrope (body) · Poppins (display) · Inter. Base PJS 500
16/20.2. **Add all four from Google Fonts or nothing matches.**

**Geometry:** spacing 4→256 · radii 4/8/12/16/20/**24 (cards)**/999 (pills) · Untitled-UI shadow
ladder xs→3xl at exact alphas

**Added semantic layer:** a `leak` colour scale (`none`/`low`/`moderate`/`high`/`critical`) mapped
from the kit's status ramp — one vocabulary shared by the plant map, alert rows and MACC bars.

---

## 11. Screen map — kit screen → our feature

| # | Kit screen | Becomes | Priority |
|---|---|---|---|
| 1 | `Add New Device` modal | **Bill upload + OCR** (swap code field → dropzone) | MUST |
| 2 | `Compressor - Grid` (plant layout) | **Plant Flow Builder / Carbon Map** | MUST |
| 3 | `Machine Details` | **Unit Detail** — capacity, load, hours, fuel + Leak Score rings | MUST |
| 4 | `Dashboard` | **Facility Overview** — tCO₂e, ₹ wasted, leak count, zone status | MUST |
| 5 | **`Dashboard - Performance Optimize` modal** | **Intervention card** — Leak 42→78, 3 circular actions, Expected Impact tiles | MUST |
| 6 | *(new — build in kit style)* | **MACC curve** | MUST |
| 7 | `General Report` + `Documents` | **Compliance pack** + Assumptions Register + subsidies | MUST |
| 8 | `Historical` + `Select Device Comparison` | Trend + peer benchmark | SHOULD |
| 9 | `Real Time Data` | Live tier — 1 real channel + labelled sim | SHOULD |
| 10 | `Maintenance Schedule` kanban | **Action Plan** — who implements what, by when | SHOULD |
| 11 | `Settings - Notification` | Threshold alerts / green-amber-red bands | COULD |
| 12 | `AI Recommendation` + `Chat Room` | Advisor hub + narrator | COULD |
| — | **16 auth screens** | **Zero build** — repo already has Firebase+JWT+OTP. Pure reskin. | FREE |

### Why the kit fits so well

- **`Compressor Plant Layout`** already has machines on a floor plan **with piped routes and
  directional chevrons** — that's your mass/energy flow, already designed
- **`Compressor Health` multi-ring donut (73%)** → **Leak Score**, three rings = energy/material/waste
- **`Baseline Output Rate (m³/h)`** → a literal *baseline* field for benchmark gap
- **`Alert Information`** (*"High Pressure Detected → Recommended 6.21–8.27 bar → reduce load"*) →
  diagnosis → target → prescribed fix. Exactly your intervention card shape.
- **`Optimize Result` modal** (73%→81%, three actions, "Expected Impact" tiles) → remap verbatim to
  Leak 42→78, three circular actions, **−62 tCO₂e/yr · ₹4.2L/yr · 14-month payback**
- **`Pressure Comparison` with two device pickers** → peer benchmarking, free

### Nav — 1:1 swap of the kit's sidebar

```
Overview           → Facility Dashboard
Real Time Data     → Emission Sources
Historical Data    → Trend & Benchmark
Compressor         → Plant Carbon Map
AI Recommendations → Circular Advisor
Maintenance Sched  → Action Plan
Generate Report    → Compliance Reports
```

### What the kit does NOT give you

MACC · Sankey · map/geo view · file-upload screen · true 3D. **Only the MACC is on the critical
path** — build it in the kit's card style.

---

## 12. The 3D / plant view

| Route | Effort | What |
|---|---|---|
| **A · 2.5D isometric** ✅ *build this* | 3–4 hrs | Kit's machine PNGs as sprites positioned from the process graph on SVG; pipe paths with CSS `stroke-dashoffset` chevrons, width = flow, colour = leak severity. **Looks exactly like the kit.** |
| **A′ · sprite billboards in r3f** 🟡 stretch | ~6 hrs | Same sprites inside three.js — real orbit, depth, emissive glow. Zero modelling. |
| **B · true low-poly geometry** ❌ | 1.5 days | Only if everything else is done. |

**All three read the same JSON**, so upgrading is a renderer swap, not a rewrite. Never put 3D on
the critical path — ship 2D (map + MACC) working first.

**Flow builder:** use **`@xyflow/react` (React Flow)** — drag-drop nodes, typed edges, and it
serialises to exactly the graph JSON the engine needs. ~4 hrs instead of ~2 days.

**Three intake paths, in build priority:** (1) **sector template** — "Textile dyeing, 200 workers"
→ pre-built graph, 90-second onboarding, *this is the demo path*; (2) **AI generate** — one
sentence → LLM emits graph JSON → React Flow renders; (3) **manual draw** — build last.

**Node library:** Grid Intake · DG Set · Boiler · Furnace · Compressor · Chiller · Dryer ·
Motor/Pump · Process Vessel · **Material Input** ⟵ *don't forget* · Product Output · Waste Stream ·
Waste Heat · Effluent. Use the 71 exported PNGs as node icons.

---

## 13. Architecture

```
React/Vite (reuse repo)  →  Express API (reuse, auth)  →  NEW Python FastAPI engine  →  MongoDB
                                                          (factors, balance closure,
                                                           leak scoring, recommender, MACC)
```

**Keep the engine stateless and pure** so the math is unit-testable and curl-demoable if the UI
breaks at 4am.

### RAG — for citations, not chat ✅

Every team that touches RAG builds a chatbot. A chatbot is a toy and judges know it.

**When the engine says *"switch to rPET feedstock,"* the RAG layer attaches:** the CPCB/BIS clause
permitting recycled content · the CBAM article rewarding lower embedded emissions · the BEE PAT
benchmark proving the gap · two case studies with measured savings.

> **On stage:** *"The LLM never invents a number or a claim. It retrieves the clause and writes the
> sentence around it."*

**Corpus (~200 pages of public PDFs is enough):** BEE PAT documents · CPCB norms · CBAM regulation
text · IPCC/DEFRA factor docs · MSME ZED + SIDBI scheme rules · energy-audit case studies.

### Reference pipeline, slimmed for 72h

Based on a production RAG architecture (Airflow → Docling → Jina → Postgres+OpenSearch → hybrid
RRF → agentic → Ollama → FastAPI → Gradio/Telegram, Langfuse observability):

| In the reference | Our version | Why |
|---|---|---|
| Airflow daily sync | one `ingest.py`, run once | corpus is static |
| Docling | `pymupdf4llm` | lighter |
| Postgres **+** OpenSearch | **MongoDB Atlas alone** | already on Mongo; Atlas runs BM25 (`$search`) **and** kNN (`$vectorSearch`) on one collection, and **`$rankFusion` gives RRF natively** |
| Ollama (local) | **hosted API** | local inference mid-pitch is how demos die |
| Redis | in-memory dict | 72 hours |
| Telegram/Gradio | the React app | — |
| **hybrid retrieval + RRF** | **KEEP** | the actually valuable idea |
| **answer + sources/metadata** | **KEEP — the whole thesis** | — |
| Langfuse | keep (free cloud) | "we traced every LLM call" is a good judge answer |

### ❌ Do NOT fine-tune

In 72 hours fine-tuning is a trap: you need data, time, eval, and it will be *worse* than a good
prompt + RAG. The value here lives in the **numbers** (deterministic physics) and the
**citations** (retrieval) — not in model weights.

**The legitimate ML story for judges:** (a) k-NN/GBM similarity ranker over plant profiles, (b)
OCR/document extraction, (c) a small forecaster, (d) embedding retrieval + reranking. That is
plenty of real ML, and all of it is defensible.

---

## 14. Free APIs

### LLMs
| | Free tier | Use for |
|---|---|---|
| **Groq** | 30 RPM · 14,400 req/day · **but only ~6–12K TPM** | fast *small* calls — classification, extraction, routing |
| **Google Gemini** | Flash-Lite 15 RPM/1,000 RPD · Flash 10 RPM/250 RPD · **250K TPM** · 1M context | **the RAG generator** |

⚠️ **Trap:** Groq's free tokens-per-minute is tiny — 8 retrieved chunks in a prompt blows it
instantly. Gemini's 250K TPM is ~20–40× more headroom. **Gemini for RAG, Groq for speed.** Google
cut free quotas 50–80% in Dec 2025, so test real volume early. Backups: Cerebras, Mistral,
OpenRouter free variants.

**Note:** **Groq** ≠ **Grok**. Groq = LPU inference company, free tier, no card. Grok = xAI's
model, paid. You want Groq.

### Embeddings & rerank
**Gemini Embedding** (1,500 req/day, no card) ⟵ default · **Jina v4** (1M free tokens/mo, 32K
context) · **Cohere embed-v4 / Rerank** (free trial). A cheap embedder **+ reranker** beats an
expensive embedder alone.

### Domain data — where you actually differentiate
| API | Free | Why |
|---|---|---|
| **Climatiq** | ✅ 80+ factor datasets | don't hand-curate factors |
| **Electricity Maps** | ✅ limited zone | hourly grid carbon intensity → idea ⑤ |
| **Copernicus Sentinel-5P** | ✅ fully open | satellite CH₄/NO₂ over clusters |
| **OpenAQ** | ✅ | ground-station AQ — *independent* second corroboration |
| **data.gov.in / CEA** | ✅ | official India grid emission factor |

---

## 15. Scope — 72 hours, ruthless

**MUST** — flow builder (React Flow) + template + AI-generate · unit detail + OCR bill upload ·
emission engine with factors + **balance closure** + benchmarks · circular recommender with CO₂ +
cost + payback · MACC · compliance report + subsidy eligibility · **three-tier confidence system**

**SHOULD** — dashboard with physics-sim telemetry + 1 real channel · trend/benchmark · action-plan
kanban · simple forecast · green-amber-red banding

**COULD** — satellite overlay · regulator share link · RFQ generator · M&V loop · symbiosis

**WON'T** — real IIoT mesh · trained deep model · blockchain · manual draw editor if time is short

---

## 16. Demo script (3 min)

> *"Sharma Textiles, Surat, 180 workers."* Upload two bills → graph self-assembles in 20s.
> *"Your worst leak isn't the boiler — it's compressed air, 31% above benchmark, ₹4.2L/yr."*
> Plant map, red glow. **Balance closure: 18% of your electricity is unaccounted for.**
> MACC: three fixes below the zero line — free money. Click one: 14-month payback, 62 tCO₂/yr,
> **with the CPCB clause and two case studies attached.** Download the CBAM declaration.
> *"Shoebox of bills → costed decarbonisation plan, under two minutes."*

**Closing beat:** hand the judges a printed copy of the generated report. Nobody does that.

---

## 17. Judge Q&A prep

| Question | Answer |
|---|---|
| "Where does this data come from?" | §7 — three-tier confidence, bills are auditable |
| "Isn't this just ChatGPT?" | §13 — LLM explains, never invents; every claim is cited |
| "How accurate are your factors?" | Idea ④ — ranking robustness + cited, versioned factor DB |
| "You have no sensors." | §7 — the absence of sensors *is* the problem; here's the empty state |
| "Who pays?" | Idea ⑧ — free for SME, portfolio view for OEM/bank |
| "What's your ML?" | §13 — ranker, OCR, forecaster, embeddings. Not fine-tuning, and here's why. |
| "Hasn't this been done?" | §4 — yes, calculators have. Closure detection + MACC + citations haven't. |

---

## 18. Risks

1. **Mis-categorisation as predictive maintenance** — biggest scoring risk. Relabel every metric.
2. **Scope explosion** — flow builder + AI gen + OCR + engine + recommender + MACC + forecasting +
   alerts + reports + subsidies is three products. Use §15.
3. **Emission-factor credibility** — cite, version, show uncertainty bands.
4. **Data-entry friction** — the #1 reason this class of tool fails in reality. Say you designed
   the OCR/template path *because* of that.
5. **Saturation** — §4. If a judge can summarise you as *"a carbon footprint calculator with
   tips,"* you've lost.
6. **Figma PAT in chat history** — rotate after the event.

---

## 19. File inventory

```
hackout26/
├── MASTER-CONTEXT.md          ← this file
├── .env                       ← FIGMA_TOKEN, FIGMA_FILE_KEY (gitignored, chmod 600)
├── .gitignore
├── clouderror/                ← cloned base repo
└── design/
    ├── tokens.css             ← shadcn HSL vars, light + dark  ⟵ drop into repo first
    ├── tailwind.tokens.js     ← merge `extend` into tailwind.config.js
    └── tokens.json            ← machine-readable
```

**Figma REST recipe** (token in `.env`):
```bash
curl -s -H "X-Figma-Token: $FIGMA_TOKEN" \
  "https://api.figma.com/v1/files/$FIGMA_FILE_KEY/nodes?ids=20134:1503&depth=3"
curl -s -H "X-Figma-Token: $FIGMA_TOKEN" \
  "https://api.figma.com/v1/images/$FIGMA_FILE_KEY?ids=20134:1503&format=png&scale=1"
```

**Useful node IDs:** Design Guide `1:2` · Components `1:4` · UI Preview Image `1:3` · UI Preview
Non-Image `4184:20104` · Plant Layout `20134:1503` · Optimize modal `20275:16377` · Dashboard
`20165:34889`

---

## 20. Open items

⏳ **Research in flight:** GEDA mandate & what resonates with them · Gujarat cluster energy
profiles (Morbi/Surat/Ankleshwar/Rajkot) · India carbon policy status (CCTS, PAT, BRSR, CBAM) ·
Indian SME carbon-tool competitive landscape.

🟡 **Needs team decision:** product name · which "wow" (⑥ RFQ vs ⑦ M&V — pick one) · whether to
attempt the satellite spike · mobile or desktop-only.
