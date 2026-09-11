# GreenArc dashboard

React + Vite + TypeScript + Tailwind, built against measurements taken from the
Figma source rather than from screenshots.

## How replication is kept honest

`tools/extract_specs.py` reads the Figma component page over the REST API and
writes `src/design/specs.json`: exact padding, gap, radius, stroke width, fill,
border and type for every component variant. `src/design/specs.ts` turns those
measurements into style objects.

**Components never hardcode a dimension.** A change in the Figma file propagates
by re-running the extractor; it does not require anyone to notice and retype a
number.

```bash
FIGMA_TOKEN=... FIGMA_FILE_KEY=... python3 ../tools/extract_specs.py
```

## The kit page

`/kit` renders every primitive next to the measurements it was built from and
next to the Figma render of the same component. Replication is checked there
rather than asserted.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
```
