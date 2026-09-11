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

Read the source for what it decided, not for what it happened to do. Its
sidebar rows are 36, 38 and 40 tall with icons at 16, 18 and 20 — that is one
kind of row drawn eight times, not eight kinds of row, and the variation is
drift. Take the intent (a row, an icon, a label, an active rail) and give it one
size from `design/layout.ts`. `nav.ts` then carries labels, routes and icons and
no geometry at all.

Variants belong in `cva`, not in a chain of ternaries. The nav row has two
axes — active or idle, expanded or collapsed — and they are declared once.

### Size it on the grid

The source is one 1440 artboard, and some of its values are inconsistent rather
than intentional. Reproducing those faithfully is how the sidebar ended up
966px tall, scrolling on any window under about 1000px, with the overlay
scrollbar landing on top of the collapse toggle.

So sizes come from **[`app/src/design/layout.ts`](../app/src/design/layout.ts)**,
and they are **shadcn/ui's**, read out of its `sidebar.tsx` and `button.tsx`
rather than chosen. It is the most-used React dashboard kit, so its scale is
what a dense application chrome actually measures. Everything lands on a 4px
grid with 8px for structure, which is the grid Material, Carbon, Fluent and Ant
all settled on.

| | shadcn | here | source |
|---|---|---|---|
| sidebar width | `SIDEBAR_WIDTH` `16rem` | 256 | 261 |
| collapsed | `SIDEBAR_WIDTH_ICON` `3rem` | 48 | — |
| nav row | `SidebarMenuButton` `h-8` | 32 | 36, 38, 40 |
| row padding, icon gap | `p-2 gap-2` | 8, 8 | 12, 8 |
| row icon | `[&>svg]:size-4` | 16 | 16, 18, 20 |
| row gap | `SidebarMenu` `gap-1` | 4 | 12 |
| section label | `SidebarGroupLabel` `h-8 text-xs` | 32, 12 | 26, 16 |
| between groups | `SidebarContent` `gap-2` | 8 | 24 |
| rail padding | `p-2` | 8 | 12/16 |
| controls | `Button` default `h-9` | 36 | 48 |

Palette, type family, the active rail, the card and the control shapes are the
source file's. Size is not.

**The header, the title block and every control in it are all 36.** That is not
tidiness: two children of unequal height centred in a bar each land at
`(H − h) / 2`, so mixing heights puts one of them half a step off the grid
whatever the bar height is.

**The rail's scrollbar is hidden** (`.scrollbar-none` in `index.css`). A fixed
list in a fixed column does not need a track down its side, and on this content
one only appears on a short window. Page content keeps its scrollbar — a reader
there does need to know more exists.

### Prove it

Every component gets a check route, built on `components/check/Check.tsx`:

| view | shows |
|---|---|
| side | built beside the source render, 1:1 — for colour, type and proportion |
| overlay | render at 50% over the build |
| wipe | a slider through the same stack |
| audit | measured from the live DOM |

**`audit` is the test.** It asserts two things:

1. every vertical offset and every height lands on the 4px grid;
2. every group of repeating elements shares one height and one gap.

`x` and width are reported but not asserted — these components are fluid and
partly right-aligned, so both follow from the container and the text inside.

| route | reference node | result |
|---|---|---|
| `/check/sidebar` | `20165:42879` | on grid, rows 32 tall at a 4px gap |
| `/check/topbar` | `20165:34892` | on grid, every control 36 tall at an 8px gap |
| `/check/metrics` | `20165:34889` → `metrics` | on grid, cards 120 tall at a 20px gap |

A check page renders the **source's own** labels, numbers and icons. That way
`side` and `overlay` measure the component and not our content.

All 41 screen renders are available to a check page at
`/figma/screens/<name>.png` — `app/public/figma/screens` is a symlink to
`design/screens`, so they are served without a second 12MB copy in the repo.
`crop` in a `CheckSpec` is where the component sits inside that render.

### Three layout bugs this fixed

Worth recording, because each was invisible until the window got small.

**A scrollbar drawn over a control.** The whole `aside` scrolled and the
collapse toggle sat 12px from its right edge, exactly where an overlay
scrollbar draws. Now only the region *below* the pinned header scrolls, so the
toggle is out of reach of it, and `scrollbar-gutter: stable` stops the content
shifting sideways when the bar appears.

**Collapsing shoved rows down the rail.** The upgrade card is the one element
whose height changes on collapse — 204 expanded, a 40px tile collapsed — and
the Others section sat under it, so every toggle moved those rows 164px. The
card now goes last, below every section. All ten rows hold their exact `y`
through a collapse and back.

**A header that read as a toolbar.** 48px controls inside a 52px bar fill it
edge to edge and the page title stops leading. The bar, the title block and
every control are 36 now, so the header takes no more room than the words in
it and nothing is centred half a step off the grid.

**An auto-height card with a border.** A 1px border on a box with no set height
puts the outer edge 2px off the grid — 130 rather than 128. The upgrade card
carries an explicit height for that reason.

**And what the audit does *not* assert.** It checks heights and, through the
rhythm table, gaps. It reports position and width without judging them. A
height and a gap are decisions; an absolute offset is those decisions plus
whatever borders sit in between, so a card with a 1px border and 16px padding
holds its contents at 17 — arithmetic, not a defect. Three of the failures this
audit reported were faults in the audit, not the layout: it compared pitch
across a section boundary, asserted the width of fluid elements, and demanded a
fixed pitch from labels whose sections hold different numbers of rows.

### The metric card

`components/dashboard/MetricCard.tsx`, from `metrics / card` in node
`20165:34889`. Kept from the source: 260x120, radius 12, a 1px `#DFE1E7`
border, 16 padding, a 40x40 `#F6F8FA` tile at radius 8 holding a 24px glyph in
`#2B6BE2`, 12 between tile and label, 8 between value and unit, and the fourth
card's full-width tinted pill in `#28806F` on `#EFFEFA`.

Reformatted: the source's 25 and 19 line heights become 24 and 16, which
shortens the head from 44 to 40, so the head-to-value gap goes 20 to 24 and the
card is still exactly 120 — `16 + 40 + 24 + 24 + 16`.

The row is a grid, not four fixed cards. At the width the source was drawn for
it produces the same thing: a 1440 window leaves 1104 inside the page card, and
four columns with three 20px gaps are 261 each. Narrower, it drops to three
columns and then two. **A row of headline figures is content, and content must
not hide behind a scroll edge** — the hidden scrollbar is for the rail only.

The four figures are `tCO₂e`, `%` against benchmark, `₹`, and a verdict, which
is all this level is allowed. Every one is engine output and carries its
provenance tier **beside the number**, not on the label: the tier qualifies the
figure, not the heading.

### Put it on the dashboard

`/` is the real screen, and it starts empty. The chrome around it — sidebar,
header, the `#F6F8FA` page, the white card — is built and audited. Components
move into that card one at a time as each passes its own check.

Everything drawn in the source is wired to something: the sidebar toggle
collapses, rows route, the facility control opens a menu, the search field
takes focus on ⌘K, the bell lists the ranked losses out of the engine, the gear
goes to Settings. **A control that is drawn but does nothing is worse than no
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

Sidebar `20165:42879` · topbar `20165:34892`.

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
