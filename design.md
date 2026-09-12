<!-- Hallmark · LOCKED design system for GreenArc · forged once
     genre: modern-minimal · pre-emit critique: P5 H5 E5 S5 R5 V4
     Read this before any visual work. Forge once, then only `audit`. -->

# GreenArc — Design System (LOCKED)

Single source of truth for the visual layer. Tokens live in
[`app/src/new/tokens.css`](app/src/new/tokens.css); this file is the DNA and the
anti-pattern rules the `audit` gate checks against.

**Never run Hallmark `build` per screen.** A ten-screen assessment product needs
ruthless consistency, not per-page variety — operators navigate by muscle
memory. Screens are assembled from the inventory below; they are not designed
from scratch.

## DNA (one line)

An instrument for an argument with a factory manager — the calm, dense,
evidence-first register of an audit report, not a monitoring console: every
number on screen carries where it came from, and the screen leads with the
three figures that decide whether anything gets done.

## Source of truth

The licensed UI8 kit is the **palette and control-shape authority**, implemented
as our own component library — not cloned, not fed to Hallmark. Its colours were
harvested from three screens by frequency and converted to OKLCH; see the header
of `tokens.css` for the counts.

Two agreed departures: ink is `oklch(18% 0.010 265)` rather than the kit's
`#000000` (294 uses), and display type splits off Inter so one face is not doing
two jobs.

## Macrostructure (app shell, not a landing page)

Hallmark's macrostructure / hero / footer / enrichment apparatus does **not**
apply here — it is built for page variety, which is a liability in a product.
The shell is fixed:

**Rail** (256, collapses to a 48 icon rail) · **header** (page title · facility
switcher · ⌘K · findings · settings · account) · **content**.

The kit ships the collapsed state itself — its `sidebar` component set has
`size=small` at 66, `size=big` at 261 and `size=mobile` at 261&times;844. Ours
is 48 rather than 66 because 66 is `12 + 42 + 12` around the kit's 42px logo
box and 40px rows, and our row is 32: `8 + 32 + 8`. Same structure, our scale.

Every screen has the same anatomy:

> page title + provenance line → KPI row (≤ 4, real figures only) → the screen's
> one primary object (chart · flow · table) → supporting panels → row → right
> drawer for detail.

Mobile: rail becomes a sheet; KPI row drops to two columns then one; tables
reflow to cards. Verified at 320 / 375 / 414 / 768.

## Colour — one anchor hue, cool-cast surfaces

- **Accent** `--accent` `oklch(55.6% 0.193 261)`, the kit's `#2B6BE2`. Under 5%
  of any screen: primary action, active rail row, focus ring, and the one figure
  the screen is about. Never a background wash, never a gradient hero.
- **Surfaces** page `--page` · card `--surface` · separated by **hairlines**
  (`--hairline`, `--border`), not shadows. One ambient tier `--shadow-pop`
  exists for things that genuinely float: menus, drawers, popovers.
- **Ink** `--ink` / `--ink-2` / `--ink-3`.
- **Semantic** muted, each with an ink for text on its own tint: `--danger`
  `--success` `--warning`. Info is the accent.
- **Provenance tiers** `--tier-1..4`. T4 renders as an **unfilled dashed slot** —
  the absence of a meter is information, not a gap to hide.
- **Severity** `--sev-none..critical`: grey → blue → amber → red. A meaning
  ramp, four steps, shared by the plant map, the ranked losses and the MACC bars.
- **Charts** `--chart-1..5`: one hue stepped by lightness plus grey for the
  reference line. **No rainbow.**

## Type — Space Grotesk + Inter + JetBrains Mono

- **Display** `--font-display` Space Grotesk. Page titles and the figures a
  screen exists to show. Roman, `--tracking-display`. **Never italic headers.**
- **UI and body** `--font-sans` Inter. Every label, control, paragraph, table
  cell. This is the kit's face and it keeps every one of its jobs.
- **Mono** `--font-mono` JetBrains Mono. Codes, ids, keyboard hints, tier
  badges, and any column of figures that must align (`tabular-nums`).
- Three weights in play: 400 / 500 / 600. Scale is `--text-xs`…`--text-4xl`.

## Layout — container queries, not viewport breakpoints

The rail is three widths, so the same window gives the content area three
different sizes. A viewport breakpoint that is right at 1280 with a 68px rail
is wrong at 1280 with a 256px rail. So the dashboard grids respond to **their
own container** (`main { container-type: inline-size }`), and the thresholds
live in `app/src/index.css`.

| rail | when |
|---|---|
| 256, with labels | viewport ≥ 1200 |
| 68, icons only | 768 – 1199 |
| out of the layout, burger opens it as an overlay | < 768 |

| grid | container width | columns |
|---|---|---|
| KPI row | ≥ 960 / ≥ 520 / below | 4 / 2 / 1 |
| panel row | ≥ 940 / below | 3 / 1 |

**The KPI row never goes 3-up.** With four tiles, three columns orphans the
fourth, which reads worse than two even rows. `auto-fit` with a 240px floor
did exactly that at 1280.

Verified on fresh loads at 1440 / 1280 / 1152 / 1024 / 820 / 700: no
horizontal scroll, no wrapping heading, no wrapping figure, KPI cards never
below 222px. They were **107px** at 820 before this, under a hardcoded
`grid-cols-4`.

## Type scale — nine steps, each with a job

Registered in `tailwind.config.js` under `fontSize`. Reach for a name; do not
add `text-[Npx]`.

`ui-micro 11` · `ui-caption 12` · `ui-sm 13` · `ui 14` · `ui-lg 16` ·
`ui-title 18` · `ui-page 22` · `ui-metric 28` · `ui-display 32`

There were **sixteen** arbitrary sizes in use, including a single 8px node and
fourteen at 10px, plus 8px SVG gauge ticks. Sizes picked per element instead of
from a scale is the most reliable sign of a UI nobody sized on purpose. Nothing
renders below 11px now.

## Shape and motion

- Radii: card 12 · control 8 · chip 6 · surface 16 · pill full.
- Two densities: **comfortable** (dashboard, forms, detail) · **compact**
  (tables, matrices). Row height `--row-height` 32; control `--control-height` 36.
- Motion `--dur-1..3` (120 / 160 / 240ms) on `--ease-out`. Transform and opacity
  only — never a layout property, never a background. Drawer slide, row hover,
  KPI count-up, skeleton→content fade, ⌘K open, tab-underline glide, toast.
- **The focus ring is never animated.** It appears instantly, at ≥ 3:1.
- Reduced-motion alternative is built into `tokens.css`.
- **Icons: Phosphor at regular weight, 16 in chrome and 20–24 in cards.** This
  is the kit's own set, confirmed from stroke geometry (16 units in a 256
  viewBox). No emoji as UI, no mixed icon families.

## States — every async surface ships all four

Skeleton (mirrors the real layout, never a bare spinner or a blank flash) ·
empty (honest — says what is missing and how to supply it, never fake rows) ·
error (with a retry) · content. Every interactive component ships all eight:
default · hover · focus-visible · active · disabled · loading · error · success.

## Component inventory (screens only *consume* these)

`AppShell` · `Rail` (collapsible, route-aware) · `Header` (facility switcher,
⌘K, findings, settings, account) · `PageHead` · `KpiRow` + `Kpi` (count-up,
tier badge beside the number) · `Panel` (+ `PanelHead`, right-slot actions) ·
`Stat` · `Tier` (T1–T4, T4 unfilled) · `Sev` · `Pill` · `Button` (4 variants ×
3 sizes × 8 states) · `Field` set (RHF + Zod) · `Table` (sortable, dense,
sticky head) · `Drawer` (right, tabbed) · `Modal` / `Confirm` · `Menu` ·
`Kbd` · `ToastHost` · `Skeleton` set · `Empty` · `ErrorState` · charts
(`Gauge`, `Ring`, `Bars`, `Waterfall`, `Macc`) — single-accent, engine-driven.

## Anti-slop rules — what `audit` rejects

- ✗ gradient hero · gradient-pill CTA · glassmorphism · neon glow · aurora,
  retro-grid or meteor backgrounds · sparkle/emoji badges · 3D-tilt cards ·
  marquee logo wall.
- ✗ one face doing display and body · italic headers · centred-everything.
- ✗ **invented metrics.** Every figure comes from `src/data/assessment.json`,
  which is real engine output, or renders as an honest empty state. No
  "+47% efficiency", no "trusted by 500 plants".
- ✗ rainbow charts · a blurry drop-shadow on every card (hairline + one
  ambient tier only).
- ✗ inline colour, font or spacing values that bypass a token.
- ✗ the words **"live"**, **"real-time"** or **"12s ago"** unless something
  genuinely is. The assessment is computed from a bill and the header says so.

## Product rules the visuals must not drop

These are behaviour, not decoration. Hallmark may restyle them; it may not
remove them.

- **Only three units may be a headline figure: tCO₂e, ₹, or % against
  benchmark.** Everything else is an instrument reading, and a product leading
  with instrument readings is answering a different problem statement.
- **Every quantity carries a provenance tier.** A number with no tier is not
  shippable. A result inherits the weakest tier it depends on.
- **Surface qualifications, never hide them.** `bundle.warnings` renders
  verbatim. A tool that conceals its limits is worth less than one that states
  them.
- Indian digit grouping and lakh/crore throughout (`fmtInr`, `fmtInt`, `fmtT`).
- No stacked modals: inline composer (≤ 3 fields) · right drawer (rich record) ·
  centre modal (confirmations and top-level create only).
- Every primary action fires a toast. No dead clicks — a control that is drawn
  but does nothing is worse than no control.

## Exports

`app/src/new/tokens.css` is the authority. Consume by name; never hardcode.
