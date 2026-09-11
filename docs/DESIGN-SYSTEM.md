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

## 3. Checking against the source

Two routes exist for this, and **both are mandatory before a screen is called
done**.

`/compare` wipes between the built screen and the Figma render of the same
screen, both at 1440. If the two do not line up, the screen is not finished.

`/kit` shows every primitive beside its measurements and beside the Figma render
of the component.

### The failure this prevents

The first Facility Overview was built from the tokens without ever being placed
next to the screen it was meant to reproduce. It used the right colours, the
right type and the right radii, and it was a **different layout** — a new design
wearing the kit's clothes. Nobody asked for a new design.

The grid is not negotiable. For the Dashboard screen it is:

```
1440 total
  sidebar 261
  content 1140
    topbar            h 52   at y 19
    main card  1140 x 916    r 24  padding 20  gap 20
      metrics   4 x 260 x 120   r 12  padding 16  gap 20
      row 2                                      gap 20
        left    351 x 736       r 12  padding 20  gap 25
          gauge   311 x 325
          alerts  311 x 346   (rows 311 x 154)
        right   729
          upper 729 x 515                        gap 20
            middle 374 : cycle 374x319 + energy 374x176
            right  335 x 515
          table 729 x 201      r 12  padding 12
```

Take these from the file, do not estimate them:

```bash
curl -s -H "X-Figma-Token: $FIGMA_TOKEN" \
  "https://api.figma.com/v1/files/$FIGMA_FILE_KEY/nodes?ids=<NODE>&depth=10"
```

Screen node ids are listed in `refs/MASTER-CONTEXT.md` §5i.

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

**Vite's dependency cache survives a restart.** A stale pre-bundle produces
`Invalid hook call` and `Cannot read properties of null (reading 'useContext')`
with React perfectly correct. `rm -rf node_modules/.vite` and restart. Note also
that the console reader returns buffered history, so errors from a previous
session reappear after a fix; check the DOM to confirm the current state.
