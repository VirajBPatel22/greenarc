# Brand assets

The GreenArc mark, at every size the project needs.

| File | Use |
|---|---|
| `greenarc-mark.svg` | **vector master** — prefer this wherever SVG is accepted |
| `greenarc-mark-1024.png` … `-16.png` | raster, transparent, square canvas with 14% padding |
| `greenarc-mark-white*.png` / `.svg` | reversed, for dark backgrounds |
| `favicon.ico` | multi-resolution, 16 → 256 |

Sizes available: **1024 · 512 · 256 · 128 · 64 · 48 · 32 · 16**.
`greenarc-mark.png` and `greenarc-mark-white.png` are unsuffixed 512 px aliases.

## Rules

- Use the **SVG** unless the target cannot take one.
- Do not re-colour. Brand blue is `#2D71F7`; use the white variant on dark, never
  a tinted version of the blue one.
- Keep clear space of at least half the mark's height on all sides. The padding
  baked into the PNGs already provides part of this.
- Minimum legible size is 16 px. Below that, omit the mark rather than shrink it.
- The mark is used **without a wordmark**. Set "GreenArc" in the interface
  typeface beside it when a lockup is needed.

## Provenance

The mark is adapted from the SmartyAir UI kit by dpopstudio, used under licence.
The kit's own wordmark is **not** part of this set and must not be used: it reads
"SmartyAir", which is not this project.

## Regenerating

The PNGs are rasterised from `greenarc-mark.svg`, cropped to the artwork bounding
box, padded to a square, and downsampled with Lanczos. Re-run only if the SVG
changes.
