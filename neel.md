# GreenArc — Neel Prajapati · Work Log
**Role**: Frontend Engineering — UI, Data Visualization, Application Architecture  
**Team**: Foxbat · HackOut'26 · Circular Carbon Ecosystem  
**Branch**: `neel-ui-work` → merged into `main`

**Current focus:** Backend wiring, live data integration, notifications  
**Features owned:** landing · F1 · F12 · F13 · Settings backend · Notification system

---

## 2026-09-13 — UI Layout & Scrolling Fixes

### Layout Standardization & Dynamic Scrolling
- **Dashboard Layout Engine**: Upgraded `DashboardLayout.tsx`'s main `<main>` container to a full Flexbox column (`flex-1 flex flex-col min-h-0`). This architectural upgrade allows all dashboard pages to dynamically measure available screen height and safely stretch their internal components without causing unwanted full-page scrolling.
- **Trend & Benchmark**:
  - Re-engineered the "Performance Report" table to use `flex-1 min-h-0` so it dynamically grows to absorb all empty vertical space at the bottom of the screen.
  - Refactored the top charts (`SEC History` & `Demand Comparison`) to use `flex flex-col` and `flex-1` so CSS Grid perfectly equates their heights, regardless of differing header text sizes.
  - Re-applied `scrollbar-none` for a sleek, scrollbar-less internal scroll experience.
  - Fixed a z-index painting bug where sticky table headers (`z-10`) painted over the Filter dropdown. Upgraded filter dropdowns to `z-30`.
- **Action Plan**:
  - Upgraded the three Kanban columns (Critical, Overdue, In Progress) to `flex-1 min-h-0`, forcing them to stretch to the bottom of the viewport.
  - Enabled independent, scrollbar-less internal scrolling (`overflow-y-auto scrollbar-none`) for task lists that exceed the column height.
  - Fixed the Date Picker arrows: Clicking `<` or `>` next to the date now correctly steps the selected date forward or backward by one day (`shiftDate`), instead of silently changing the background calendar's month.
- **Dashboard**:
  - Fixed the `SECGauge` and `LeakScore` components to conform to the CSS Grid row height by wrapping their scrollable alert/suggestion containers in `absolute inset-0` inside a `relative` wrapper. This forces CSS grid to ignore their intrinsic height and perfectly match the middle column.
  - Standardized `LeaksTable` to a fixed height (`320px`) with a sticky header and internal scroll.
- **Asset Register**:
- **Compliance Report**:
  - Re-engineered both the unit-specific and summary Performance Report tables to use `flex-1 min-h-0`, forcing them to stretch to the bottom of the section.
  - Enabled scrollbar-less internal scrolling with perfectly sticky headers (`z-10` with before/after borders). Fixed table filter dropdown `z-index` to `z-30`.
- **Settings**:
  - Standardized the dashboard layout using `flex-1 min-h-0` on container wrappers to ensure components stretch to fill viewport height without causing page-level overflow.
- **Compliance & Settings Pages:**
  - Applied the "dynamic growth + hidden scrollbar" pattern to the Compliance Report (Performance tables) and the Settings pane (all 4 tabs: Profile, Employees, Devices, Notification).
  - Implemented sticky table headers (`z-10` with before/after borders) for data tables to improve readability during internal scrolling.
  - Upgraded filter/action dropdowns to `z-30` to prevent them from being clipped or painted behind headers.
- **Component Fixes:**
  - Fixed `Toggle` component styling: Added `left-0` to the absolute-positioned slider dot so it correctly stays within the button track bounds.
- **Emission Factors Settings Tab:**
  - Added a new `GET /api/v1/workspace/factors` endpoint to the FastAPI backend to securely expose the core engine's authoritative emission factors to the frontend.
  - Designed and implemented a Read-Only "Emission Factors" tab in the Settings section. This provides regulatory transparency (showing exact SI values, CO2 equivalents, and regulatory citations like CEA/IAI) while preventing users from fraudulently editing their math formulas.
- **Help & Reference Section:**
  - Overhauled the Help section from a basic FAQ into a full-screen "Platform Reference Guide".
  - Implemented the `flex-1 min-h-0` pattern to stretch the component across the entire dashboard viewport, maximizing spatial usage.
  - Re-framed the content away from generic AI-style Q&A into highly professional, engineering-focused documentation cards (Asset Mapping, Traceability & Provenance, SEC, MACC, Subsidy Mechanics, and Investment-Grade Auditing).
  - Used a responsive CSS Grid with color-coded Phosphor icons for each documentation card, and anchored technical support and navigation links to the top and bottom of the view.
  - **Refined Aesthetics**: Increased font sizes (`text-[16px]` for titles, `text-[14px]` for body) for better readability, and stripped out all unnecessary CSS hover animations to strictly align with the project's minimalist, static B2B design language.
- **Documentation:**
  - Maintained `neel.md` as the official project work log, capturing all UI layout, scrolling, and Z-index modifications.

---

## 2026-09-13 — Settings Backend + Live Notifications

### Settings Page — Backend Verification & Confirmation
- Audited all 4 Settings tabs (Profile, Employees, Devices, Notification) against the backend.
- Confirmed all 6 workspace API endpoints are fully implemented and connected to SQLite:
  - `GET/PUT /api/v1/workspace/profile` → `profile` table
  - `GET/PUT /api/v1/workspace/employees` → `employee` table
  - `GET/PUT /api/v1/workspace/notify` → `notify_prefs` table
- Ran full end-to-end test suite (8 tests): profile save/load, employee add/remove, notify prefs toggle — all PASS with SQLite persistence verified.
- Backend was already implemented in `backend/routers/state.py` + `backend/state.py`. No new backend code needed.

### Notification System — Live Data Wiring
- **Diagnosed the problem**: Topbar bell showed static `losses[]` array and had a hardcoded always-on red dot — completely ignoring the 5 notification toggles saved in Settings.
- **Created `app/src/data/notifications.ts`** — new data layer that derives live `AppNotification[]` from:
  - `useAssessment()` — closure gap, SEC, scheme eligibility
  - `usePlan()` — overdue/critical action-plan tasks
  - `useRoster()` — unmeasured assets
  - `useNotify()` — user's toggle preferences from Settings
- **5 alert categories** (matching the 5 Settings toggles):
  | Category | Trigger |
  |---|---|
  | `closureGap` | `closure.isMaterial === true` (17.6% gap found in live data) |
  | `secGap` | `sec.exceedsBenchmark === true` (1480 vs 1150 kWh/t) |
  | `measureDue` | tasks with `column=critical` or past-due date |
  | `unmeasured` | roster units with `status === "Unmeasured"` |
  | `scheme` | `bundle.eligible.length > 0` (3 GEDA/BEE schemes found) |
- **Wired `Topbar.tsx`** — `Findings` component now uses `useNotifications()`. Same exact UI/design preserved. Red dot only appears when there are active alerts (respects `muted` toggle). Items navigate to the correct route per category.
- Zero TypeScript errors. Vite HMR confirmed live.

### Data Source Analysis
- Mapped every dashboard section against its data source (static fixture vs. live DB).
- Produced full categorization: Static / Hybrid / Live DB for all routes.
- Identified backend gaps per sidebar section for future work.



## 📝 Working Notes & History

Append new entries at the top with a date. Do not rewrite history — if you changed your mind, say so in a new entry and explain why.

### Open questions
*(things you need from the other two, or from the brief)*
- 

### Decisions
*(a choice you made that someone else would otherwise have to rediscover)*
- Replaced the initial dashboard template in main with a complete Facility Overview Dashboard, Asset Register, and Trend & Benchmark section.
- Simplified sidebar to a click-only toggle to prevent layout jitter on hover.

### Tried and rejected
*(save the next person the dead end)*
- Hover-to-expand sidebar: rejected due to layout recalculation and DOM flashing.

### Links
*(anything you keep reopening)*
- 

---

## 2026-09-12 — start

Repository set up. Contract frozen at `engine/domain/schema.py`.
Read `refs/MASTER-CONTEXT.md` before starting.

---

## 2026-09-12 — assignment

Landing page; later intake, evidence binding and reporting

---

## 📋 Summary of Contributions

| Module | Files Created/Modified | Components Built | Status |
|---|---|---|---|
| Landing Page | 1 | 6 animated sections | ✅ Done |
| Dashboard Shell (Layout) | 3 | Sidebar, Topbar, DashboardLayout | ✅ Done |
| Facility Overview Dashboard | 8 | KPIs, SEC Gauge, Charts, 3 Modals | ✅ Done |
| Asset Register | 4 | Grid, Table, Detail Modal + PDF Export | ✅ Done |
| Trend & Benchmark | 1 | Historical chart, Comparison, Filters, Report | ✅ Done |
| Compliance & Report | 1 | General Report, Drill-down Gauges, Hourly Chart | ✅ Done |
| Routing & App Shell | 2 | 10 routes wired to sidebar | ✅ Done |
| Settings Backend | 0 (verified existing) | 6 API endpoints tested end-to-end | ✅ Done |
| Live Notifications | 2 | `notifications.ts` data layer + Topbar wiring | ✅ Done |
| **Total** | **22+ files** | **45+ components/features** | ✅ |

---

## 🏗️ Module 1 — Landing Page

Fully rebuilt the marketing landing page to demonstrate GreenArc's zero-sensor value proposition.

- **Bento Grid expanded** to `max-w-7xl` with 5 unique animated cards.
- Added **"RAG-Powered Bill Parsing"** card with animated terminal output and PDF scanning sequence.
- Re-themed card to **"Multi-Site Operations"** with continuously animated map avatars.
- Added continuous **pulse animations** to the Attributable Demand chart section.
- Introduced **Framer Motion `whileInView` spring animations** to all feature charts and bars.
- Added animated **"Efficiency Index"** circular progress ring in the Features section.
- Fixed hero background `object-contain object-right-bottom` image positioning so no content is clipped on any screen size.
- Removed redundant Market/Stats section; tightened landing page focus.
- Fixed footer background image clipping by migrating to a fully responsive `<img>` element.

---

## 🏗️ Module 2 — Application Shell & Routing

Architected the complete React application shell from scratch on top of Vite + React Router v7.

- **3 layout components**: `DashboardLayout.tsx`, `Sidebar.tsx`, `Topbar.tsx`.
- Built a **10-route React Router v7** configuration wired to all sidebar navigation items.
- Sidebar navigation directly reflects the **GreenArc information architecture from `virajkumar.md`**, including all sub-sections (Overview, Plant, Reports, Others).
- All sidebar links are fully interactive — clicking navigates to a live page with consistent layout shell.
- Created a `Placeholder.tsx` component to gracefully handle unimplemented sections.

### Collapsible Sidebar (Click-to-Toggle)
- Clicking `‹` collapses the sidebar from **256 px → 68 px** (icon-only mode).
- Clicking `›` expands the sidebar back to **256 px**.
- The main content area `marginLeft` updates simultaneously with the **exact same 280 ms `cubic-bezier(0.4, 0, 0.2, 1)` transition** so sidebar and content area animate perfectly in sync — no jitter, no layout jump.
- Group titles, nav labels, and the Pro Plan card all **fade + collapse** via CSS `opacity` + `max-width`/`max-height` transitions (elements stay in the DOM, no unmount jitter).
- Icons remain centered in collapsed mode. Hover tooltips show the item label via native `title` attribute.
- Nav item hover effects: white card lift, subtle shadow + border, icon turns blue and scales up.

---

## 🏗️ Module 3 — Facility Overview Dashboard (`/dashboard`)

Built the main facility overview analytics dashboard matching the Canva design with GreenArc Carbon MRI data.

- **`KPIGrid.tsx`**: 4-column KPI tile row — Baseline tCO₂e, Closure Gap kWh, At Risk ₹, Leak Score — with colored badge pills and trend indicators.
- **`SECGauge.tsx`**: Custom SVG semi-circular gauge with animated needle, tick labels positioned **outside the arc** (no number-to-line overlap), benchmark line, and Alert Information panel.
- **`LeakScore.tsx`**: Dual-ring SVG donut chart showing Billed vs Demand vs MAC metrics with integrated **"Circular Advisor" AI suggestion box**. "Fix this" button routes to `/advisor`.
- **`Charts.tsx`**: Two interactive charts:
  - **Closure Gap History heatmap** — 35 daily squares, click opens the `AnalysisModal`.
  - **Attributable vs Billed Demand bar chart** — 30-day bars, arrow click navigates to `/trend`.
- **`LeaksTable.tsx`**: Ranked loss table with status pills (OK / Leaking / Unmeasured).
- **3 overlay modals**:
  - `AnalysisModal.tsx` — Deep analysis with tabs (Emissions / Energy / Financial).
  - `CompareModal.tsx` — SEC Benchmark Comparison popup triggered by "Compare" button.
  - Heatmap detail modal — triggered from arrow icon on the Closure Gap chart.

---

## 🏗️ Module 4 — Asset Register (`/asset-register`)

Built the process unit management view for GreenArc, matching uploaded reference screen designs.

- **Dual-tab stateful layout**: "Process Units" tab and "Logs" tab — both independently searchable.
- **`ProcessUnitGrid.tsx`**: 6-card responsive grid displaying process units (KILN-01, BOILER-02, COMP-03, etc.) with status pills (OK / Leaking / Unmeasured).
- **`EventLogsTable.tsx`**: 10-row event log table with 4 color-coded severity pills (Operational, Maintenance, Fault, System Adjustment).
- **`AssetDetailModal.tsx`**: In-layout detail view for each unit (renders inside the main content area — sidebar and topbar remain visible):
  - Back button (in-app navigation, no browser back required).
  - Animated **Alarm toggle switch** (on/off with sliding state).
  - **Status tab**: 4 KPI cards, SECGauge component reused, Recent Events table, AI Insight box.
  - **Graphics tab**: 3 KPI summary cards (Avg SEC, Total Energy Consumed, Operational Uptime) + a `Recharts LineChart` with 30-day SEC trend and dashed benchmark `ReferenceLine`.
  - **PDF Export Engine**: `html2canvas` + `jsPDF` dynamically screenshots the entire DOM view (including SVG charts) and produces a downloadable, fully readable PDF report with a single button click.

---

## 🏗️ Module 5 — Trend & Benchmark (`/trend`)

Full historical analytics and machine comparison page — matching the uploaded SmartyAir reference design adapted for GreenArc domain.

### Controls
- **Machine Selector dropdown** — 5 GreenArc process units (KILN-01, BOILER-02, COMP-03, KILN-02, CHILL-01).
- **Metric Selector dropdown** — 4 GreenArc domain metrics: SEC (kWh/t), Emissions (tCO₂e), Leak Loss (kWh), At Risk (₹k).
- **Date range navigator** — `←` / `→` arrows slide the window forward/backward in time.
- **Quick-select range buttons**: 1W / 1M / 6M / 1Y — all update data density in real time.

### Historical Line Chart (Recharts)
- 2 series: "This Month" (solid blue) and "Last Period" (dashed, lighter) with rich hover tooltip showing both values and % trend direction (↑ / ↓).
- Dashed `ReferenceLine` for the domain benchmark value.
- **Interactive filter panel** (SlidersHorizontal icon) with 4 toggle switches:
  - Toggle "This Month" line on/off.
  - Toggle "Last Period" line on/off.
  - Toggle Benchmark reference line on/off (dynamically shows correct value per metric).
  - **"Anomalies only" mode** — filters chart to show only data points >10% above benchmark. Red "⚠ Anomaly filter active" badge shown in legend.

### Comparison Bar Chart (Recharts)
- Grouped bars comparing 2 machines side by side.
- **Device picker modal**: Select Device 1 + Select Device 2. Both dropdowns **filter out the other machine** — impossible to compare a machine to itself. Apply / Cancel.

### Performance Report Table
- Columns: Date, SEC (kWh/t), Emissions (tCO₂e), Leak Loss (kWh), At Risk (₹k), Efficiency (%), Status pill, View action.
- All data deterministically seeded — updates live with machine/date range selection.

---

## 🏗️ Module 6 — Compliance & Report (`/reports`)

Built the General Report page matching the SmartyAir design, mapped to the GreenArc Carbon MRI domain.

### General Report View
- **Top Bar Controls**: Machine Selector (`COMP-01`), Granularity Toggle (`Daily`, `Weekly`, `Monthly`), Date Range Navigator (`<`, `>`), and Export button.
- **Graphic Selection Panel**: 4 interactive checkboxes mapped to domain metrics (SEC, Emissions, Leak Loss, At Risk). Selecting a checkbox instantly shows/hides the corresponding line on the chart.
- **Performance Graphic**: Interactive `Recharts LineChart` displaying selected metrics with a multi-series tooltip. Chart data is dynamically filtered using a custom dropdown.
- **Performance Report Table**: Data table showing daily aggregations (Date, SEC, Emissions, Leak Loss, At Risk, Efficiency, Status). The table can be filtered by status (`OK`, `Warning`, `Leaking`) using the interactive "Filter" dropdown.

### Drill-down Hourly View
- Clicking **View** on any row in the Performance Report transitions the page to a Drill-down view for that specific date.
- **Header**: Displays a back button (`← COMP-01 - 2026-07-09`) to easily return to the general view.
- **Top Gauges**: 4 beautifully animated SVG half-circle gauges displaying the average metrics for that specific day.
- **Hourly Data**: The Performance Graphic and Report Table switch from daily data to **hourly data** (e.g., `08:00`, `08:30`), maintaining full interactive filtering functionality.

---

## 🔧 Technical Stack

| Technology | Usage |
|---|---|
| React 19 + TypeScript | Application framework |
| React Router v7 | 10-route SPA routing |
| Recharts | LineChart, BarChart, ResponsiveContainer, ReferenceLine |
| html2canvas + jsPDF | DOM-to-PDF export engine |
| shadcn/ui | Button, Dialog primitives |
| Tailwind CSS v3 | All styling — consistent GreenArc token set |
| SVG (handcrafted) | SEC Gauge, Donut Chart, heatmap |
| Lucide React | Icon system |

---

## 🔀 Git History (Branch: `neel-ui-work` → merged to `main`)

| # | Commit | Scope |
|---|---|---|
| 1 | `chore: add shadcn ui and recharts dependencies` | package.json |
| 2 | `feat: setup main dashboard layout and sidebar routing` | App.tsx, layout/ |
| 3 | `feat: implement main dashboard overview and KPIs` | Dashboard.tsx, KPIGrid, LeaksTable |
| 4 | `feat: add interactive charts and drill-down analysis modals` | Charts, Modals, Gauges |
| 5 | `feat: build asset register grid and event logs views` | AssetRegister, ProcessUnitGrid, EventLogsTable |
| 6 | `feat: implement asset detail modal with PDF export and recharts` | AssetDetailModal |
| 7 | `feat: add trend benchmark page with historical charts, comparison and filters` | Trend.tsx |
| 8 | `feat: implement smooth collapsible sidebar with hover-to-expand and content sync` | Sidebar, DashboardLayout |
| 9 | `fix: simplify sidebar to click-only toggle, remove hover expand` | Sidebar, DashboardLayout |
| 10 | `docs: update neel.md with full module breakdown` | neel.md |
| 11 | `feat: verify settings backend — all 6 workspace endpoints tested e2e` | backend/routers/state.py, backend/state.py |
| 12 | `feat: add notifications.ts — live alert derivation from assessment + notify prefs` | app/src/data/notifications.ts |
| 13 | `feat: wire topbar bell to live notifications respecting settings toggles` | app/src/components/layout/Topbar.tsx |
| 14 | `docs: update neel.md with 2026-09-13 session work` | neel.md |