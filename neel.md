# GreenArc Landing Page & Application Updates
**Owner**: Neel Prajapati

## Recent UI & Functionality Enhancements (Landing Page)

* **Bento Dashboard Upgrades**:
  * Widened the Bento grid to `max-w-7xl` for a more expansive, immersive layout.
  * Added a unique 5th card: **"RAG-Powered Bill Parsing"** featuring an animated terminal output and PDF scanning sequence to demonstrate the core zero-sensor value proposition.
  * Re-themed the "Global Edge Network" card to **"Multi-Site Operations"** with continuously animated map avatars.
  * Added continuous pulse animations to the "Attributable Demand" chart.

* **Features Section Enhancements**:
  * Widened the Features container to match the Bento grid (`max-w-7xl`).
  * Introduced Framer Motion `whileInView` spring animations to all charts and bars.
  * Added a new animated "Efficiency Index" circular progress ring.

* **Hero Section Refinements**:
  * Adjusted the hero background image positioning to `object-contain object-right-bottom` to ensure the core elements (person, house, tree) are perfectly visible without being cut off on any screen size.

* **General Cleanup**:
  * Removed the old Market/Stats section and its associated navigation links to tighten the landing page focus.
  * Fixed the footer background image clipping issue by migrating it to a fully responsive `<img>` element.

---

## 🚀 Application Dashboard & Asset Register (HackOut'26 Sprint)

* **Massive Architecture Expansion**:
  * Engineered **21 new React components and route files**, transitioning the project from a static landing page to a fully interactive, multi-view React application.
  * Configured a scalable **10-route React Router structure**, seamlessly linking the sidebar navigation to the main application shell.

* **Dashboard Engineering (`/dashboard`)**:
  * Built **4 modular analytical dashboard widgets** (KPI Grid, SEC Gauge, Leak Score Donut, Attributable Demand Chart) processing over **15 simulated data dimensions**.
  * Implemented an interactive calendar heatmap for "Closure Gap History" displaying **35 daily data points**.

* **Complex Modal & State Management**:
  * Developed **3 sophisticated overlay modals** (Deep Analysis, Benchmark Comparison, Asset Details) featuring interactive tabs, state-driven animations, and drill-down analytics.
  * Integrated the **Recharts library** to render **2 fully responsive time-series graphs**, effectively mapping 30 days of historical energy and emissions trends.

* **Asset Register Module (`/asset-register`)**:
  * Designed a dual-tab stateful layout displaying a **6-item Process Unit Grid** and a **10-event Data Log Table**, complete with color-coded severity pills.
  * Engineered a **Dynamic PDF Export Engine** using `html2canvas` and `jsPDF`, successfully transforming complex React DOM trees (including SVG charts and gauges) into downloadable, 100% accurate PDF reports with a single click.

* **Version Control & CI/CD**:
  * Restructured Git branch history using **7 modular, atomic commits** (`feat:` and `docs:` conventional commits) to demonstrate clear, professional continuous integration principles for the review panel.