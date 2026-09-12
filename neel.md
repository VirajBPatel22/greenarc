# GreenArc — Neel Prajapati · Work Log
**Role**: Frontend Engineering — UI, Data Visualization, Application Architecture  
**Team**: Foxbat · HackOut'26 · Circular Carbon Ecosystem

---

## 📋 Summary of Contributions

| Module | Files Created | Components | Status |
|---|---|---|---|
| Landing Page | 1 | 6 animated sections | ✅ Done |
| Dashboard Shell | 3 (layout) | Sidebar, Topbar, Layout | ✅ Done |
| Facility Overview Dashboard | 8 | KPIs, SEC Gauge, Charts, Modals | ✅ Done |
| Asset Register | 4 | Grid, Table, Detail Modal | ✅ Done |
| Trend & Benchmark | 1 | Historical chart, Comparison, Report | ✅ Done |
| Routing & App Shell | 1 | 10 routes | ✅ Done |
| **Total** | **18+ files** | **30+ components** | ✅ |

---

## 🏗️ Module 1 — Landing Page

Fully rebuilt the marketing landing page to demonstrate GreenArc's zero-sensor value proposition.

- **Bento Grid expanded** to `max-w-7xl` with 5 unique animated cards.
- Added **"RAG-Powered Bill Parsing"** card with simulated terminal output and PDF scanning animation.
- Re-themed card to **"Multi-Site Operations"** with continuously animated map avatars.
- Added continuous **pulse animations** to the Attributable Demand chart section.
- Introduced **Framer Motion `whileInView` spring animations** to all feature charts and bars.
- Added animated **"Efficiency Index"** circular progress ring in the Features section.
- Fixed hero background **`object-contain object-right-bottom`** image positioning.
- Removed redundant Market/Stats section; tightened landing page narrative focus.
- Fixed footer background image clipping by migrating to a responsive `<img>` element.

---

## 🏗️ Module 2 — Application Shell & Routing

Architected the complete React application shell from scratch.

- **3 layout components**: `DashboardLayout.tsx`, `Sidebar.tsx`, `Topbar.tsx`.
- Built a **10-route React Router v7** configuration wired to all sidebar navigation items.
- Sidebar navigation directly reflects the **GreenArc information architecture from `virajkumar.md`**, including all sub-sections (Plant, Reports, Others).
- All sidebar links are fully interactive — clicking navigates to a live page with consistent layout.
- Created a `Placeholder.tsx` component to gracefully handle unimplemented sections.

---

## 🏗️ Module 3 — Facility Overview Dashboard (`/dashboard`)

Built the main facility overview analytics dashboard matching the Canva design with GreenArc Carbon MRI data.

- **`KPIGrid.tsx`**: 4-column KPI tile row — Baseline tCO₂e, Closure Gap kWh, At Risk ₹, and Leak Score — with colored badges and trend indicators.
- **`SECGauge.tsx`**: SVG semi-circular gauge with animated needle, label annotations positioned outside the arc (no overlap), and Alert Information panel.
- **`LeakScore.tsx`**: Dual-ring SVG donut chart showing Billed vs Demand vs MAC metrics, integrated with the **"Circular Advisor" AI suggestion box**. The "Fix this" button routes to `/advisor`.
- **`Charts.tsx`**: Two interactive charts:
  - **Closure Gap History heatmap** — 35 daily squares, click opens the `AnalysisModal`.
  - **Attributable vs Billed Demand bar chart** — 30-day bars, click navigates to `/trend`.
- **`LeaksTable.tsx`**: Ranked loss table with status pills (OK / Leaking / Unmeasured).
- **3 overlay modals**:
  - `AnalysisModal.tsx` — Deep analysis with tabs (Emissions / Energy / Financial) and drill-down charts.
  - `CompareModal.tsx` — SEC Benchmark Comparison popup triggered by "Compare" button in SEC section.
  - `AnalysisModal` — Triggered from heatmap arrow icon.

---

## 🏗️ Module 4 — Asset Register (`/asset-register`)

Built the "Real Time Data" equivalent view for GreenArc, matching the uploaded SmartyAir reference screens.

- **Dual-tab stateful layout**: "Process Units" tab and "Logs" tab — both independently searchable.
- **`ProcessUnitGrid.tsx`**: 6-card 3-column responsive grid displaying process units (KILN-01, BOILER-02, COMP-03, etc.) with status pills (OK / Leaking / Unmeasured) styled in a GreenArc blue header.
- **`EventLogsTable.tsx`**: 10-row event log table with **4 color-coded category pills** (Operational, Maintenance, Fault, System Adjustment).
- **`AssetDetailModal.tsx`**: Full-screen detail view for each unit with:
  - Back button (no browser back needed).
  - Alarm toggle switch (on/off with animated state).
  - **Status tab**: 4 KPI cards, SEC Gauge component reused, Recent Events table, AI Insight box.
  - **Graphics tab**: 3 KPI summary cards + a `Recharts LineChart` with 30-day SEC trend and dashed benchmark `ReferenceLine`.
  - **PDF Export Engine**: `html2canvas` + `jsPDF` dynamically screenshot the entire DOM view and produce a downloadable, readable PDF report file.
- Implemented guard to prevent the detail modal from covering the sidebar (renders inside main content area only).

---

## 🏗️ Module 5 — Trend & Benchmark (`/trend`)

Built a full historical analytics and machine comparison page matching the Canva reference images.

- **Machine Selector dropdown** — 5 GreenArc process units (KILN-01, BOILER-02, COMP-03, KILN-02, CHILL-01).
- **Metric Selector dropdown** — 4 GreenArc domain metrics: SEC (kWh/t), Emissions (tCO₂e), Leak Loss (kWh), At Risk (₹k).
- **Date range navigator** — `←` / `→` arrows to slide window forward/backward in time.
- **Quick-select range buttons**: 1W / 1M / 6M / 1Y — all dynamically change data density.
- **Historical Line Chart** (Recharts): 2 series — "This Month" (solid) and "Last Period" (dashed) — with rich tooltip showing both values and % trend direction.
- **Interactive filter panel** (SlidersHorizontal icon):
  - Toggle "This Month" line on/off.
  - Toggle "Last Period" line on/off.
  - Toggle Benchmark reference line on/off.
  - **"Anomalies only" mode** — filters chart to show only data points >10% above benchmark.
- **Comparison Bar Chart** (Recharts): Grouped bars for 2 machines with device picker modal.
  - **Device picker modal**: Select Device 1 + Select Device 2. Both dropdowns filter out the other machine (impossible to compare a machine to itself). Apply/Cancel buttons.
- **Performance Report Table**: Date, SEC (kWh/t), Emissions (tCO₂e), Leak Loss (kWh), At Risk (₹k), Efficiency (%), Status pill, View action. All data is deterministically seeded and updates with the machine and date range selection.

---

## 🔧 Technical Details

| Technology | Usage |
|---|---|
| React 19 + TypeScript | Application framework |
| React Router v7 | 10-route SPA routing |
| Recharts | LineChart, BarChart, ResponsiveContainer, ReferenceLine |
| html2canvas + jsPDF | DOM-to-PDF export engine |
| shadcn/ui | Button, Dialog primitives |
| Tailwind CSS | All styling (consistent GreenArc token set) |
| SVG (custom) | SEC Gauge, Donut Chart |
| Lucide React | Icon system |

---

## 🔀 Git Commits (Branch: `neel-ui-work`)

| # | Commit Message | Files |
|---|---|---|
| 1 | `chore: add shadcn ui and recharts dependencies` | package.json, lock |
| 2 | `feat: setup main dashboard layout and sidebar routing` | App.tsx, layout/ |
| 3 | `feat: implement main dashboard overview and KPIs` | Dashboard.tsx, KPIGrid, LeaksTable |
| 4 | `feat: add interactive charts and drill-down analysis modals` | Charts, Modals, Gauges |
| 5 | `feat: build asset register grid and event logs views` | AssetRegister, ProcessUnitGrid, EventLogsTable |
| 6 | `feat: implement asset detail modal with PDF export and recharts` | AssetDetailModal |
| 7 | `docs: update project README and Neel's tracking notes` | README, neel.md |