# Design system

How the dashboard is built, and how to add to it without breaking replication.

The rule that everything else follows: **no component hardcodes a dimension, a
colour or a type setting.** Every value is read from something extracted from the
Figma source. When the design changes, you re-run a script; you do not go hunting
for numbers someone typed in by hand.

---

## 1. Where the values come from

There are two generated artefacts. Neither is hand-edited.

| File | Produced by | Carries |
|---|---|---|
| `app/src/tokens.css` | `design/tokens.css` | shadcn surface variables, light and dark |
| `app/src/design/specs.json` | `tools/extract_specs.py` | per-component measurements |

```bash
# Re-extract component specs after a Figma change
cd hackout26
set -a; . ./.env; set +a          # FIGMA_TOKEN, FIGMA_FILE_KEY
python3 tools/extract_specs.py
```

```bash
# Re-generate the assessment the dashboard renders
./.venv/bin/python tools/make_fixture.py
```

`make_fixture.py` runs the **real engine** over the worked example and writes
`app/src/data/assessment.json`. Nothing on screen is a number someone invented:
if the engine changes, the dashboard moves with it.

---

## 2. Tokens

### Colour

| Scale | Steps | Use |
|---|---|---|
| `brand` | 50 – 600 | primary actions, selection, links |
| `neutral` | 50 – 1000 (12 steps) | text, surfaces, borders |
| `success` `warning` `danger` `info` | 50 – 900 | status |
| `leak` | `none` `low` `moderate` `high` `critical` | **severity, shared by the plant map, alert rows and MACC bars** |

Brand blue is `#2D71F7`. Surface roles (`bg-background`, `text-foreground`,
`border-border`, `bg-card`, …) resolve through CSS variables, so light and dark
both work without a second set of class names.

```tsx
<div className="bg-card text-foreground border-border">   // themed
<div className="bg-brand-50 text-brand-600">              // fixed brand tint
```

### Type

| Class | Face | Use |
|---|---|---|
| `font-sans` | Plus Jakarta Sans | default, all UI |
| `font-body` | Manrope | secondary and dense text, tables, captions |
| `font-display` | Poppins | reserved |

Sizes carry the kit's real line heights: `text-xs` `text-sm` `text-base`
`text-lg` `text-h4` `text-h3` `text-h2` `text-h1`.

### Geometry

`rounded-card` is 24px, the kit's card radius. `rounded-pill` is fully round.
Shadows are the Untitled-UI ladder: `shadow-xs` through `shadow-3xl`. Spacing is
the standard 4→256 scale.

---

## 3. Reproducing a screen

One component at a time. Read its properties out of the file, write the
component from those values, prove it against the render, then move on. A screen
is the last step, not the first.

### Read the node

```bash
set -a; . ./.env; set +a
python3 tools/figma_inspect.py 20165:34889 --find sidebar
```

That prints the subtree with position, size, fills, per-corner radii, per-side
strokes, autolayout direction, gap, padding, alignment, shadows and full type
settings — the same values Dev Mode shows, through the REST API. Everything
needed to write the component is in that output.

```
INSTA sidebar   0,0 261x1024 | fill=#FFFFFF | V gap=20 pad=16/12/20/12 MIN/MIN
  FRAME heading 12,16 237x36 | H gap=32 pad=0/0/0/0 SPACE_BETWEEN/CENTER
  FRAME dashboard 12,122 237x40 | fill=#F6F8FA | r=0/8/8/0
                                | stroke=#2B6BE2@0.0/0.0/0.0/3.0 INSIDE
```

Read that last line carefully, because it is the kind of thing an estimate gets
wrong: the active row is not an outlined box. It is a flat fill with the left
corners square and a 3px rail down the left edge only.

### Write the component

A real component — flex layout, tokens, props, an icon library. **Not generated
markup.** Dumping a screen node-for-node yields several hundred absolutely
positioned `div`s and a folder of exported SVGs; it reproduces the picture and
throws away everything that made it a component. That was tried here and
discarded.

Measurements that vary per instance belong in data, not in the markup. The
sidebar's row heights run 40, 40, 36, 38, 36, 36, 36, 36 and its icons 20, 18,
18, 18, 18, 16, 16, 16 — inconsistent in the source, but the rows stack with a
12px gap so every row below a taller one sits lower for it. Those live in
`nav.ts` beside each item.

### Prove it

Every component gets a check route, built on `components/check/Check.tsx`:

| view | shows |
|---|---|
| side | built and source side by side, 1:1 |
| overlay | render at 50% over the build — drift appears as doubled edges |
| wipe | a slider through the same stack |
| measure | every box measured from the live DOM, differenced against the file |

`measure` is the one that settles arguments. A `CheckSpec` carries the node id,
the frame size, where the component sits in the screen render, the named boxes
read from the file, and a `probe` returning the built elements in the same
order. It prints a delta per box.

| route | node | result |
|---|---|---|
| `/check/sidebar` | `20165:42879` | 16/16 at zero deviation |
| `/check/topbar` | `20165:34892` | 9/9 at zero deviation |

The build renders with the source kit's own strings on a check route, so the
comparison measures geometry and type rather than our renaming.

### Put it on the dashboard

`/` is the real screen, and it starts empty. The frame around it — sidebar,
topbar, the `#F6F8FA` page, the 1140x916 white card at radius 24 — is
reproduced and measured. Components move into that card one at a time as each
passes its check, so what is on screen is always what has been proved rather
than what has been approximated towards.

Two things in the frame are ours rather than the file's, because the file is a
single 1440 artboard and this has to survive a real browser window:

- the content column is fluid, so it measures exactly 1140 at 1440 and degrades
  either side of it;
- the sidebar collapses to a 72px icon rail, by its own toggle or on its own
  below 1180px.

Everything drawn in the source is wired to something: the sidebar toggle
collapses, rows route, the facility control opens a menu, the search field takes
focus on ⌘K, the bell lists the ranked losses out of the engine, the gear goes
to Settings. **A control that is drawn but does nothing is worse than no
control** — it is the fastest way for a demo to fall over in front of a judge.

### Screen node ids

Board: *UI Preview Image → Dashboard - Light Mode*.

| GreenArc screen | Source screen | Node |
|---|---|---|
| Facility Overview | Dashboard | `20165:34889` |
| Asset Register | Real Time Data | `20060:707` |
| Trend & Benchmark | Historical Data | `20091:622` |
| Plant Flow | Compressor - Grid | `20134:1503` |
| Circular Advisor | AI Recommendation | `20151:2930` |
| Action Plan | Maintenance Schedule | `20155:4120` |
| Compliance Report | General Report | `20160:8985` |
| Settings | Setting - Profile | `20192:8615` |

Sidebar component: `20165:42879`.

### The failure this prevents

The first Facility Overview was built from the tokens without ever being placed
next to the screen it was meant to reproduce. It used the right colours, the
right type and the right radii, and it was a **different layout** — a new design
wearing the kit's clothes. Nobody asked for a new design.

The second attempt generated the screen from the node tree. It matched to the
pixel and was unusable: no components, every chart a flat image, nothing driven
by data.

---

## 4. The kit page

**`/kit`** renders every primitive beside the measurements it was built from and
beside the Figma render of the same component.

That page is the acceptance test. Build a component, open `/kit`, compare. It is
how replication is checked rather than asserted — and it is how you check your
own work without asking anyone.

---

## 5. Components

### `Button`

Reads its entire appearance from `specs.json`. Four types × three sizes × four
states, all measured.

```tsx
<Button variant="primary" size="medium">Open advisor</Button>
<Button variant="stroke" size="small">Export</Button>
<Button variant="ghost" size="big" disabled>Unavailable</Button>
```

`variant`: `primary` `secondary` `stroke` `ghost`
`size`: `small` `medium` `big`
`forceState`: only for the kit page, to display states that are not interactive.

### `Card`

24px radius, 1px neutral border, `shadow-sm`.

```tsx
<Card>
  <CardHeader>
    <div><CardTitle>Title</CardTitle><CardSubtitle>Context</CardSubtitle></div>
    <Button size="small">Action</Button>
  </CardHeader>
  <CardContent>…</CardContent>
</Card>
```

`CardHeader` is a flex row that pushes its second child right, which is why the
title and subtitle are wrapped in a `div`.

### `Pill`

The kit's Running / Warning / Offline, restated in the report's vocabulary.

```tsx
<Pill tone="ok">OK</Pill>
<Pill tone="leaking">Leaking</Pill>
<Pill tone="unmeasured">Unmeasured</Pill>
```

Tones: `ok` `leaking` `unmeasured` `critical` `info`.

### `TierBadge`

Provenance. **Sits beside the number it describes, never in a footnote.**

```tsx
<span>7,894 <TierBadge tier="T1" /></span>
```

| Tier | Means | Band |
|---|---|---|
| `T1` | bill, invoice, nameplate | ±5% |
| `T2` | computed from documented inputs | ±15% |
| `T3` | sector default or conversation | wide |
| `T4` | metered | ±2%, rendered as an **unfilled dashed slot** |

T4 is deliberately empty. The product does not hide the absence of
instrumentation; it shows what a meter would buy.

### `Stat`

A headline figure.

```tsx
<Stat icon={Leaf} label="Annual emissions" value="7,894" unit="tCO₂e"
      hint="electricity and embodied material" tier="T1" />
```

---

## 6. Rules for new screens

**Reproduce the Figma screen. Do not design a new one.** The layout, the card
sizes, the radii and the spacing come from the source file. Only the *content*
is ours: pressure becomes specific energy consumption, compressor health becomes
the leak score, the alert list becomes ranked losses. Same boxes, our numbers.


**Only three units may appear as a headline number: tCO₂e, ₹, or % against
benchmark.** No bar, no °C, no m³/h at summary level — those are instrument
readings, not decisions. This is the single rule that stops the product being
mistaken for a maintenance dashboard, which is a *different problem statement on
the same list*.

**Never say "live", "real-time" or "12s ago"** unless something genuinely is.
The assessment is computed from a bill, so the header says so.

**Every quantity carries a tier badge.** A number with no provenance is not
shippable.

**Format through the helpers in `src/data/assessment.ts`** — `fmtInr` `fmtT`
`fmtInt` `fmtPct` `fmtMonths`. They use Indian digit grouping and lakh/crore,
because the audience reads `₹24.35 L` and `1,56,192`, not `₹2,435,000` and
`156,192`.

**Surface qualifications, do not hide them.** The bundle card renders
`bundle.warnings` verbatim. Both current warnings are real limits on the result,
and a tool that conceals them is worth less than one that states them.

---

## 7. Navigation

The sidebar is the kit's, relabelled. `src/components/layout/nav.ts` keeps a
`was` field on every item recording what it replaced, so the mapping back to the
source kit stays traceable.

```
Overview            → Facility Overview      ✅ built
Real Time Data      → Asset Register
Historical Data     → Trend & Benchmark
Compressor          → Plant Flow
AI Recommendations  → Circular Advisor
Maintenance Sched   → Action Plan
Generate Report     → Compliance Report
Setting             → Settings
```

`Real Time Data → Asset Register` is not cosmetic. At that point in the journey
the operator is entering nameplate specs and nothing is live; calling it
real-time invites the one question the product least wants asked.

---

## 8. Traps already hit here

Recorded so nobody pays for them twice.

**`@import` must precede every other rule in a stylesheet.** `index.css`
originally imported the tokens after the `@tailwind` directives, so the browser
discarded the entire sheet and every surface colour fell back. The page rendered
dark and looked like a theming bug.

**The kit's buttons are gradients with gradient borders.** Extracting solid
paint returned `null` for all 48 variants. Flat buttons would have looked
plausible and been wrong.

**Figma's y axis grows downward; CSS `0deg` points up.** A gradient handle
running straight down has to become CSS `180deg`. The first conversion inverted
every gradient in the kit.

**A gradient border needs an opaque interior.** Painted over a transparent
padding box, the border gradient shows through the middle and an outlined button
renders as a filled one.

**Object keys beginning with a digit must be quoted.** `design/tailwind.tokens.js`
was invalid JavaScript for a day because `2xl:` and the numeric colour steps were
bare. Nothing had imported it yet, so nothing complained.

**The kit is set in Inter, and it was never loaded.** `tailwind.config.js`
named Plus Jakarta Sans, no `@font-face` or stylesheet link existed, and the
fallback chain quietly resolved to the system font. Meanwhile 147 of the
Dashboard's 148 text runs are Inter. Every label in the app was rendering in the
wrong typeface, which is most of why screens "looked different" without any one
thing being visibly wrong.

**`font-feature-settings: "cv11", "ss01"` changes glyph widths.** Those swap in
alternate Inter letterforms. Figma renders the default set, so a long label
drifted a pixel or two out of register by its last character while the box
around it measured exactly right. The setting is now `normal`.

**The kit's icons are Phosphor at regular weight.** Confirmed from the geometry
rather than the layer names: every icon's stroke is 16 units in a 256 viewBox —
1.5px at 24, 1.125px at 18. `@phosphor-icons/react` matches nine of the ten
sidebar icons exactly by name.

**Vite's dependency cache survives a restart.** A stale pre-bundle produces
`Invalid hook call` and `Cannot read properties of null (reading 'useContext')`
with React perfectly correct. `rm -rf node_modules/.vite` and restart. Note also
that the console reader returns buffered history, so errors from a previous
session reappear after a fix; check the DOM to confirm the current state.
