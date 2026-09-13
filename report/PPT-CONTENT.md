---
title: "GreenArc × Grapho deck — page-by-page replacement map"
subtitle: "Which page, which text block, what to put instead, and where the screenshots go"
date: "13 Sep 2026"
geometry: margin=18mm
fontsize: 10pt
mainfont: "Helvetica Neue"
colorlinks: true
---

**How to read this.** Page numbers = pages of the Grapho PDF (= slide numbers in the PPTX). "OLD" is the text currently on the page (first words), "NEW" is what to type instead. Screenshots are in `report/figs/screenshots/` — the `*_c.png` versions are cropped (left nav rail removed) and are the ones to use. All figures are the published engine numbers, do not round them differently.

**Global edits on every page:** header "Pitch Deck Template" -> **GreenArc · HackOut'26**; "Grapho" wordmark -> **GreenArc** (use `design/brand/` SVG, brand blue #2D71F7); keep the "Page NN" counters.

# Screenshot index (use these files)

| File | Shows | Goes on page |
|---|---|---|
| `dashboard_c.png` | Facility Overview, top: 4 KPI cards + SEC gauge | 1 (cover), 8 |
| `dashboard_lower_c.png` | Overview lower half: loss profile, gap history, consumption log | 8 (optional) |
| `asset_register_c.png` | Asset Register machines list | 10 |
| `asset_events_c.png` | Events feed (sensor / edit events) | 10 (small) |
| `asset_billing_c.png` | Billing & Streams tab | 10 (small) |
| `trend_c.png` | Trend & Benchmark: SEC history, demand comparison, performance report | 11 |
| `plant_flow_intake_left.png` | Plant Flow canvas + "AI Architect (Voice / Document)" panel | 13 |
| `plant_flow_c.png` | Plant Flow full canvas | 14 |
| `advisor_c.png` | Circular Advisor with cited answer + 6 modules | 15 |
| `action_plan_c.png` | Action Plan kanban (Critical / Overdue / In progress) | 16 |
| `reports_c.png` | Compliance Report: Trend & MACC tab | 17 |
| `reports_esg_c.png` | ESG Audit checklist | 17 |
| `reports_esg_form.png` / `reports_esg_result_c.png` | ESG AI analysis questionnaire -> scores + best scheme | 18 |
| `settings_developer_c.png` | Settings -> Developer (live Gemini key) | 19 |
| `settings_factors_c.png` | Settings -> Emission Factors | 19 (small) |

# Page 1 — Cover

- OLD "By John Doe" -> NEW **HackOut'26 · Circular Carbon Ecosystem**
- OLD "Blockchain & Cryptocurrency" -> NEW **Carbon MRI for the SME factory floor**
- OLD "The Future of Decentralized Finance" (big title) -> NEW **GreenArc**
- OLD "2024" -> NEW **2026**
- **Screenshot:** replace the right-hand phone/graphic (the 3 stacked images on the right 44 %) with `dashboard_c.png` in a laptop/browser frame.

# Page 2 — Table of Content

- OLD "Introduction … 01" -> NEW **The Problem … 03**
- OLD "Market Overview … 05" -> NEW **Market & Why Now … 06**
- OLD "Challanges in Blockchain & Cryptocurrency … 18" -> NEW **The Product (9 screens) … 08**
- OLD "Key Takeaways … 21" -> NEW **Engine, AI & the Ask … 20**
- **Screenshot:** left image (48 % of the page) -> `plant_flow_c.png`.

# Page 3 — "Our Identity, Expertise…" (About)

- OLD title "Our Identity, Expertise, and Core Values in Blockchain Technology" -> NEW **Indian MSMEs are flying blind on carbon**
- OLD para 1 "We are a blockchain pioneer…" -> NEW **CEEW surveyed 429 enterprises across 11 clusters in 8 states: 56 % record energy use at all, 35 % had an audit in the past 3 years, 45 % are aware of efficient technologies.**
- OLD para 2 "Established with the goal…" -> NEW **Only 56 % of Indian MSMEs record their energy use at all. A human energy audit costs ₹50K–2L and takes weeks. GreenArc turns 12 months of utility bills into a costed emission leak-point map with no meters, in minutes.**

# Page 4 — "The Future of Blockchain…"

- OLD title -> NEW **Happening now, not later**
- OLD "Our company is at the forefront…" -> NEW **EU CBAM entered its payment phase in Jan 2026. Indian steel exporters are already reporting shipment seizures and cancelled orders for missing emissions data. No size exemption: Tier-2/3 SMEs are squeezed through their buyers.**
- OLD "We focus on enhancing security…" -> NEW **Scope-3 cascade: BRSR-reporting parents push carbon audits down to Tier-2/3 SMEs who "have no vocabulary for the request". Customer-driven mandate, not regulatory.**
- OLD "Our solutions empower individuals…" -> NEW **India EE market: ₹1,50,000 Cr. Only ~5 % tapped via ESCOs (BEE / World Bank).**
- **Screenshot:** right-bottom image (49 % × 61 %) -> `reports_c.png`.

# Page 5 — Mission & Vision

- OLD "Mission: To revolutionize digital finance…" -> NEW **Mission: turn a factory's utility bills into a costed carbon-and-energy action plan, no meters, no consultant.**
- OLD "Vision: To create a decentralized financial world…" -> NEW **Vision: every SME in Gujarat's industrial clusters audit-ready for CBAM, CCTS and GEDA before their buyer asks.**
- OLD "Core Values: Decentralization, security…" -> NEW **Core values: deterministic, cited, SI units. No AI ever originates a number.**

# Page 6 — Industry Trends (4 cards)

- OLD title "Industry Trends in Blockchain & Cryptocurrency" -> NEW **Three live triggers, not future plans**
- OLD body "The blockchain industry is undergoing…" -> NEW **Three regulations land on Indian MSMEs inside 12 months. Each one needs the same thing GreenArc produces: an attributable emissions figure per product, per unit, with provenance.**
- Card 1 OLD "The rise of DeFi…" -> NEW **CBAM · live Jan 2026.** EU Carbon Border Adjustment. Iron & steel, aluminium, cement, fertilisers, electricity, hydrogen. GreenArc generates the embedded-emissions data CBAM requires.
- Card 2 OLD "Smart Contracts…" -> NEW **India CCTS · Oct 2026.** Carbon Credit Trading Scheme, 9 PAT sectors; first credit trading Oct 2026. Bundle statement -> Carbon Credit Certificates (CCC) at ₹350–800/t additional revenue.
- Card 3 OLD "NFTs…" -> NEW **Aatmanirbhar Gujarat · 2022–27.** 25 % of equipment capex up to ₹20 lakh, conditional on ≥10 % reduction in billed kWh. GreenArc auto-verifies the threshold and pre-fills the DIC application.
- Card 4 OLD "CBDCs…" -> NEW **GEDA audit · today.** Gujarat Energy Development Agency: 200 audits/year, ₹7,500 per unit, 12 months of energy bills -> SEC. GreenArc is the same pipeline, automated.

# Page 7 — Market Overview (table + 75/25 pie)

- Keep title **Market Overview**. OLD body "The crypto market has surged…" -> NEW **Human audits are expensive, enterprise ESG SaaS is priced for corporates, and nobody serves the sub-₹50K MSME who only has a utility bill.**
- Table header OLD "Cryptocurrency / Market Cap (USD) / 24h Trading Volume / Circulating Supply" -> NEW **Segment / Price / Who / Needs**
- Row 1 OLD "Bitcoin (BTC) $850 Billion $32 Billion 19.4M BTC" -> NEW **Human audit · ₹50K–2L · 127 BEE-empanelled ESCOs · site visit, weeks**
- Row 2 OLD "Ethereum…" -> NEW **Enterprise ESG SaaS · ₹3L+/yr · Updapt, Sprih · IoT + consultants**
- Row 3 OLD "Binance Coin…" -> NEW **GEDA subsidised audit · ₹7,500/unit · 200/yr cap · 12 months of bills**
- Row 4 OLD "Solana…" -> NEW **GreenArc · sub-₹50K · nobody today · utility bill only**
- Row 5 (Cardano) -> **delete the row**.
- Pie OLD "Market Capitalization 75 % / While the remaining 25 % Altcoins…" -> NEW **56 % of the market addressable with a utility bill alone / 44 % needs IoT sub-metering (Ecolibrium / SmartSense, ~$18M raised) — excluded by design.**

# Page 8 — Financial Inclusion (4 big stats on the right)

- OLD title "Financial Inclusion Through Blockchain" -> NEW **Facility Overview: the whole plant on one screen**
- OLD body "Many in developing regions…" -> NEW **Four headline KPIs, a SEC gauge against the clustered average, gap history over 62 assessments, a loss profile per node and the raw consumption log — every card carries its provenance tier (T1–T4).**
- OLD caption "Financial Inclusion Impact – Banked vs Unbanked…" -> NEW **Demo unit: Gujarat foundry, 12 months of bills, no meters**
- Stat 1 OLD "South America 96 % / Before … 92 %" -> NEW **Annual emissions · 7,894 tCO₂e · 8 % electricity / 92 % material**
- Stat 2 OLD "Europe 92 % / Before … 89 %" -> NEW **Specific energy · 1,480 kWh/t · cluster benchmark 1,150 -> 28.7 % above**
- Stat 3 OLD "Asian 96 % / Before … 65 %" -> NEW **Closure gap · 17.6 % · 156,192 kWh billed but not attributable to any node**
- Stat 4 OLD "Africa 60 % / Before … 35 %" -> NEW **Identified savings · ₹24.35 L/yr · 5 measures, 7-month payback**
- **Screenshot:** put `dashboard_c.png` under the body text on the left (below the caption), ~30 % width; or full-bleed behind the stats at 40 % opacity.

# Page 9 — Timeline (5 dates)

- OLD title "Timeline of Major Cryptocurrency Regulations Worldwide" -> NEW **From utility bills to a costed MACC — no meters, five steps**
- OLD "2013: ICO boom…" -> NEW **01 Model plant** · process nodes + streams, by hand, voice, chat or a map upload
- OLD "2017: China bans banks…" -> NEW **02 Upload bills** · 12 months of utility bills, T1–T4 confidence per figure
- OLD "2021: China imposes a total ban…" -> NEW **03 Closure engine** · energy-balance closure -> the gap you cannot explain
- OLD "2022: EU passes MiCA…" -> NEW **04 MACC bundle** · ranked measures, ₹/tCO₂e, capex, payback
- OLD "2023: Brazil implements…" -> NEW **05 Advisor + report** · cited answers, GEDA / CBAM / ESG-ready PDF

# Page 10 — DAO Growth (text left, pie right)

- OLD title "DAO Growth Across Industries" -> NEW **Asset Register: machines, events, billing & streams**
- OLD para 1 "DAOs represent a new model…" -> NEW **Add the company's own devices — name, type, location, rated kW, hours, load factor. Each card shows demand, share of the bill, last edit and a Warning / Unmeasured status. Every edit re-runs the assessment.**
- OLD para 2 "DAOs are rapidly expanding…" -> NEW **Events: everything that happened — sensor readings, node edits, billing uploads, threshold breaches — streamed live over SSE. Billing & Streams: every period (kWh, ₹, fuel) and every material stream between nodes, with its provenance tier.**
- **Screenshot:** delete the pie + legend (DeFi / Gaming / Social / Others / 45-25-20-10) and place `asset_register_c.png` there; optionally `asset_events_c.png` and `asset_billing_c.png` as two small thumbnails underneath.

# Page 11 — Institutional Investments (5 bars)

- OLD title "Institutional Crypto Investments by Sector" -> NEW **Trend & Benchmark: is the gap actually closing?**
- OLD body "Institutions are investing…" -> NEW **One point per assessment, 62 on record. SEC history: 1,695 -> 1,480 kWh/t over 11 months, still 28.7 % above the 1,150 cluster line. Demand comparison per unit (MELT-01 vs HOLD-01). Performance report per unit: demand, share, kWh, ₹ at stake. GreenArc tracks whether interventions close the gap, not just whether they were planned.**
- **Screenshot:** delete the 5 bars and sector labels; place `trend_c.png` on the right 60 %.

# Page 12 — Comparison table (6 rows, 2 columns)

- OLD title "Comparison: Traditional Systems vs. Blockchain & Cryptocurrency" -> NEW **GreenArc vs. a human audit / enterprise SaaS**
- Column headers OLD "Traditional Systems / Blockchain & Cryptocurrency" -> NEW **Human audit / ESCO** · **GreenArc**
- Row OLD "Fast & Efficient Transactions" -> NEW **Cost per unit** · ₹50K–2L · sub-₹50K
- Row OLD "High-Level Security" -> NEW **Turnaround** · weeks + site visit · minutes, from bills
- Row OLD "Full Transparency & Trust" -> NEW **Meters needed** · sub-metering / IoT · none, utility bill only
- Row OLD "No Third-Party Intermediaries" -> NEW **Deterministic + provenance** · consultant judgement · identical input = identical output, T1–T4 on every figure
- Row OLD "Seamless Cross-Border Payments" -> NEW **AI advice** · none · cited RAG answers from BEE / GEDA / CCTS docs, never a made-up number
- Row OLD "Clear Regulatory Compliance" -> NEW **Scheme eligibility** · manual · automatic; best scheme picked with rules (demo: Aatmanirbhar Gujarat, ₹4,21,250)
- Tick/cross icons: left column all X, right column all OK.

# Page 13 — Bitcoin price trend (line chart)

- OLD title "Bitcoin Price Trends from 2015 to 2024" -> NEW **Plant Flow: build the plant digitally — the core feature**
- OLD body "The price of Bitcoin…" -> NEW **A digital twin of the process graph. Every unit carries its derived demand and share of the bill, so the attribution behind the closure gap is inspectable, not asserted. Build it four ways: drag units and draw pipes by hand; describe the plant by voice (Sarvam speech-to-text); type it in chat; or Upload Map (PDF / image) and let the AI Architect propose the layout.**
- **Screenshot:** delete the whole line chart (years 2022–2024, $367…$75.000) and place `plant_flow_intake_left.png` over that area (right 60 %).

# Page 14 — Scalability & Layer 2 (3 icons left, table middle, stat right)

- OLD title "Scalability & Layer 2 Solutions" -> NEW **Plant Flow: four ways to build it, one engine behind all of them**
- OLD body (right top) "Layer 2 solutions are designed…" -> NEW **The AI only proposes structure — which units, how they connect. Ratings, hours and every kWh still come from the operator or the bill. The engine never accepts a number the model invented.**
- Left icon labels: OLD "Decentralization Security" -> NEW **Manual: drag, draw pipes**; OLD "Scalability / Security Inherited / Smart Contracts" -> NEW **Voice: Sarvam STT -> layout**; OLD "High Speed / Low Fees" -> NEW **Upload Map: PDF / image -> layout**
- Table header OLD "Blockchain Network / Transactions Per Second (TPS)" -> NEW **Intake mode / What you give it**
- Rows OLD "Ethereum (Layer 1) 30" -> NEW **Manual · drag units, draw pipes, edit callouts**; "Bitcoin (Layer 1) 7" -> **Voice · press Start, describe the plant**; "Polygon 7000" -> **Chat · type 'two compressors feed a gas furnace…'**; "Arbitrum 4500" -> **Upload Map · PDF or image of the plant layout**; "Optimism 2000" -> **Grid / list view · same graph, two views**; "Lightning 10.000" -> **Reset / Clear pipes · undo in one click**
- Right stat OLD "Transaction Speed / Improvements in Layer 2 / Layer 2 boosts 46,864 %…" -> NEW **Re-assessment · Every edit on the canvas fires a re-assessment: dashboard, Trend and Compliance Report update over Server-Sent Events.**
- **Screenshot:** `plant_flow_c.png` as background strip at the bottom or behind the table at low opacity.

# Page 15 — AI in Security (5-step flow)

- OLD title "The Role of AI in Blockchain Security" -> NEW **Circular Advisor: RAG, not a bare LLM**
- OLD body "AI is transforming blockchain security…" -> NEW **Every answer is retrieved from the uploaded knowledge base (BEE, GEDA, Aatmanirbhar, India CCTS, foundry guides) and the latest engine output, then cited. Where nothing is found, the reply says "unreferenced". Six modules: Machine Analysis, Maintenance Priorities, Operational Optimisation, Circular Interventions, Compliance & Subsidies, Add to Action Plan. Gemini Flash or NVIDIA NIM backend, optional web search.**
- Steps OLD "Data Collection / Pattern Recognition / Anomaly Detection / Risk Scoring / Automated Response" -> NEW **1 Ask · 2 Retrieve (KB + assessment) · 3 Cite the source · 4 Compose (Gemini / NIM) · 5 Add to action plan**
- **Screenshot:** `advisor_c.png` small, bottom-right corner (or replace the flow if you prefer the screenshot).

# Page 16 — Digital Identity (bar chart 2018–2024)

- OLD title "Digital Identity & Blockchain" -> NEW **Action Plan: from finding to work order**
- OLD body "Blockchain-based digital identity…" -> NEW **MACC measures and ranked findings arrive as cards; the operator moves them, the engine never invents work. Columns: Critical today · Overdue · In progress. Each card: unit, ₹ saving, capex, payback, assignee, due date. Cards also arrive from the Advisor's "Add to action plan". Due-date reminders through the notification rules in Settings.**
- **Screenshot:** delete the bar chart (0–100 Million, 2018–2024) and place `action_plan_c.png` in its place (full width below the title).

# Page 17 — CBDC pie (21 / 21 / 58)

- OLD title "The Future of Central Bank Digital Currencies (CBDCs)" -> NEW **Compliance Report: performance and ESG audit in one place**
- OLD body "Many central banks are actively researching…" -> NEW **Trend & MACC tab: SEC / emissions / ₹ at stake per unit, MACC on any node, CSV and audit-pack export. ESG Audit tab: checklist across Scope 1/2/3, energy intensity, GHG, conservation target, GRI 302 / GRI 305; all 5 schemes (ADEETIE, SIDBI Green, GEDA, CLCSS, PAT, ICM, Ecomark) evaluated. The period record is the auditor's record: every line traces to an assessment id.**
- Pie OLD "Researching 58 % / Pilot Phase 21 % / Launched & Not Interested 21 %" -> replace the pie with `reports_esg_c.png`; if you keep a pie, label it **Scope 2 electricity 8 % / Scope 3 material 92 %** (2 slices only).
- **Screenshot:** `reports_c.png` left-bottom, `reports_esg_c.png` right.

# Page 18 — Challenges (5 cards)

- OLD title "Challenges in Blockchain Adoption" -> NEW **ESG AI analysis: which scheme is right for this unit?**
- OLD body "The blockchain industry is undergoing…" -> NEW **Seven questions the assessment cannot answer on its own (what you make, state, enterprise size, audits done, ISO status, Udyam / SEBI listing). Rules score four pillars; Gemini writes only the sentences. Demo result: best scheme Aatmanirbhar Gujarat, ₹4,21,250.**
- Card OLD "Scalability…" -> NEW **Aatmanirbhar Gujarat · best fit.** 25 % capex up to ₹20L + 75 % audit cost up to ₹50K; needs ≥10 % saving. Demo: ₹4,21,250.
- Card OLD "Regulatory Uncertainty…" -> NEW **ADEETIE (BEE).** 75 % loan with 5 % / 3 % interest subvention — a loan, not a grant.
- Card OLD "Energy Consumption…" -> NEW **SIDBI 4E / CLCSS.** CLCSS 15 % capex subsidy up to ₹15L; SIDBI 4E concessional finance.
- Card OLD "Security Concerns…" -> NEW **PAT / CCTS.** PAT threshold 7,500 toe — below it, voluntary CCTS credits at ₹350–800/t.
- Card OLD "User Adoption & Education…" -> NEW **CBAM.** Only aluminium / steel etc. exporting to the EU; the demo foundry is out of scope — the model says so instead of guessing.
- **Screenshot:** `reports_esg_result_c.png` on the left below the body text (replace the photo/graphic there).

# Page 19 — Future (Before / After bars, 5 sectors)

- OLD title "The Future of Blockchain & Cryptocurrency" -> NEW **We are digitising GEDA's own audit**
- OLD body "The next decade will see…" -> NEW **GEDA walk-through energy audit today: 200 audits/year, ₹7,500 per unit paid by GEDA to an empanelled consultant, 12 months of bills -> SEC -> measures (FY2024-25 scheme doc). GreenArc: same method, no consultant, no cap.**
- Before/After pairs OLD "Gaming 95 % / 50 %", "Supply Chain 85 % / 30 %", "Healthcare 80 % / 20 %", "Real Estate 85 % / 15 %", "Gaming 90 % / 40 %" -> NEW **Audits per year · 200 -> 2,000+ per EAC** · **Cost per unit · ₹7,500 -> marginal ₹0** · **Turnaround · weeks -> minutes** · **Bills needed · 12 months -> 12 months** · **Subsidy threshold check · manual -> automatic (≥10 % billed kWh)**
- **Screenshot:** `settings_developer_c.png` and `settings_factors_c.png` are optional here as small thumbnails with the caption "Settings: workspace, versioned emission factors, live Gemini key".

# Page 20 — Healthcare (stat left, 5-row table right)

- OLD title "Blockchain and the Future of Healthcare" -> NEW **Architecture: deterministic engine, cited AI**
- OLD body "Blockchain is revolutionizing healthcare…" -> NEW **Domain code does no I/O. Every quantity is SI. Identical input -> identical assessment. No LLM originates a number or a citation. Every reported figure carries a provenance tier T1–T4. Test the physics, not the plumbing.**
- OLD stat "Healthcare efficiency improved / 121 % / Healthcare efficiency improved 80 % to 166 %…" -> NEW **SEC improved / 12.7 % / 12-month SEC history on the demo foundry, 1,695 -> 1,480 kWh/t, 62 assessments**
- Table header OLD "Use Case / Description / Example Projects" -> NEW **Layer / What it does / Tech**
- Row 1 OLD "Electronic Health Records…" -> NEW **Physics engine · closure, SEC, MACC, Pydantic schema, fixture tests · pure Python, no I/O**
- Row 2 OLD "Pharmaceutical Supply Chain…" -> NEW **Backend · assessments, SSE events, intake, advisor · FastAPI, SQLite (WAL), uvicorn**
- Row 3 OLD "Health Data Interoperability…" -> NEW **AI · narrative + layout proposals only · Gemini Flash / NVIDIA NIM, RAG KB, Sarvam STT**
- Row 4 OLD "Insurance & Smart Contracts…" -> NEW **Frontend · 9 screens, live updates · React 19, Vite, TypeScript, Tailwind, Recharts**
- Row 5 OLD "Clinical Trials & Research…" -> NEW **Knowledge base · cited sources · BEE, GEDA, Aatmanirbhar, India CCTS, foundry guides**

# Page 21 — Key Takeaways (4 boxes)

- Keep title but change to **What we built in 72 hours**
- Box 1 OLD "Blockchain Growth & Financial Inclusion…" -> NEW **Deterministic physics engine** with fixture tests on the published numbers (731,808 / 888,000 / 156,192 kWh).
- Box 2 OLD "Regulation & Technology Advancements…" -> NEW **9-screen React frontend** with voice / chat / document plant intake, live events, action plan and settings.
- Box 3 OLD "Challenges & Future Outlook…" -> NEW **Cited RAG advisor** plus rules-scored ESG audit with a best-scheme pick (₹4,21,250 on the demo).
- Box 4 OLD "Interoperability & Global Adoption…" -> NEW **Live Rajkot foundry demo**: 7,894 tCO₂e, 17.6 % gap, ₹24.35 L identified, 7-month payback.

# Page 22 — Lessons (2 boxes)

- OLD title "Lessons from the Blockchain Revolution" -> NEW **Why this matters for judges**
- Box OLD "Decentralization Empowers Innovation…" -> NEW **A hackathon that demos well but hallucinates a figure is a liability.** GreenArc is a provably correct physics calculator wrapped in a cited AI interface.
- Box OLD "Regulation & Adoption Go Hand in Hand…" -> NEW **Every number on screen is real engine output** (`assessment.json`), never typed into the UI. Only tCO₂e, rupees or % against benchmark may be a headline figure.

# Page 23 — Road Ahead (3 boxes)

- OLD title "The Road Ahead for Blockchain & Cryptocurrency" -> NEW **Impact & ask: the next 90 days**
- Box OLD "Mainstream Integration… (top right)" -> NEW **GEDA pilot.** Run GreenArc alongside 20 of GEDA's 200 audits this year; compare SEC and measures.
- Box OLD "Mainstream Integration… (middle)" -> NEW **DIC pre-fill.** Auto-generate the Aatmanirbhar Gujarat subsidy application from the assessment.
- Box OLD "Decentralization & Financial Inclusion…" -> NEW **CCTS Oct 2026.** Emit bundle statements formatted for Carbon Credit Certificate claims before trading opens.
- Ask line (add if space): **Ask: 10× more foundries, ₹20 L pilot budget, intro to GEDA / Gujarat DIC, target 2,000+ units by Oct 2026.**

# Page 24 — Team

- Replace "Owen Garcia / Founder & CEO / Former co-founder of Grapho", "Kyla Clay / Product Designer", "Ashwin Santiago / Product Manager" with your three names, roles (e.g. Engine & backend · Frontend & design · AI, RAG & research) and college. Photos -> your own.

# Page 25 — Get in Touch

- OLD "Blockchain & Cryptocurrency with Grapho" -> NEW **GreenArc · Carbon MRI for the SME factory floor · HackOut'26**
- OLD "Instagram.com/grapho", "Facebook.com/grapho", "+1 (555) 987-4321" -> NEW your GitHub repo link, team email, phone.

# Page 26 — extra back page

- Not in the PPTX; delete or leave as the closing brand page.

# Things to double-check before you present

1. The template says "Challanges" (typo) on page 2 — it is gone once you replace the TOC.
2. Do not change any published number: 731,808 / 888,000 / 156,192 kWh (17.6 %); SEC 1,480 vs 1,150 (28.7 %); 7,894 tCO₂e; ₹24.35 L/yr, 5 measures, 7 months; best scheme ₹4,21,250.
3. The voice/chat intake in the app is labelled **"AI Architect (Voice / Document)"** — use that name on pages 13–14.
