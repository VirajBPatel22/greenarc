# GreenArc — Handoff & Remaining Work

> **Who this is for:** teammates picking this up mid-stream.
> Read [`MASTER-CONTEXT.md`](MASTER-CONTEXT.md) for the full brief first.
> Last updated: 2026-09-12.

---

## State of the repo right now

| Layer | What's done | Branch |
|---|---|---|
| Domain engine | All 10 modules, 202 tests pass, worked example matches ideation report | `main` |
| Backend API | FastAPI + SQLite, all assessment + layout + plan + facility endpoints, SSE | `krushna/backend` |
| Dashboard | All 6 screens wired live via SSE: Overview, Asset Register, Plant Flow, Trend, Reports (partial), Action Plan | `krushna/backend` |
| Landing page | Deployed at hackout26.maverickspectrum.com | `main` |

**To run everything locally from cold:**

```bash
./demo.sh --reset          # seeds the DB, starts API :8000 + Vite :5173
# in a second terminal:
.venv/bin/python -m backend.replay --every 8   # fills the trend with live snapshots
```

---

## What's left — in priority order

### P0 · One-liner fix (5 min)

Wire the trend replay into `demo.sh` so judges see a growing chart automatically:

```bash
# add this line to demo.sh after the API health-check loop:
$PY -m backend.replay --every 8 &
```

File: [`demo.sh`](../demo.sh) line 25.

---

### P1 · Billing period editor UI (2–3 h)

**Why it matters:** without this, the operator can't change what period the dashboard covers —
the seed fixture is always used. For the demo scenario ("Sharma Textiles, second quarter") the
judge will want to see the period labelled correctly.

**API is done:** `GET /facilities/{fid}/billing-periods` · `PUT /facilities/{fid}/billing-periods/{id}`

**What to build:** a modal (same pattern as Add Device in [`AssetRegister.tsx`](../app/src/routes/AssetRegister.tsx)) with:
- start date / end date (date inputs)
- billed kWh (number)
- tariff ₹/kWh (number)
- Save → `PUT` → SSE `assessment.updated` fires → dashboard refreshes automatically

Entry point: the "Billing period" label in the top bar of the Overview screen. Make it clickable.

---

### P2 · Stream editor UI (2–3 h)

**Why it matters:** the closure gap is driven by material + waste streams. Editing them live is
the "wow" moment: change the scrap-return rate and watch the tCO₂e figure drop.

**API is done:** `GET/POST/PUT/DELETE /facilities/{fid}/streams`

**What to build:** a panel in the Asset Register (new "Streams" tab) with a CRUD list — name,
type (material/waste/energy), quantity, unit. Same SSE refresh pattern.

---

### P3 · Reports page — live data (1–2 h)

[`app/src/routes/Reports.tsx`](../app/src/routes/Reports.tsx) currently renders hardcoded chart arrays.

**Swap in:**
- `GET /facilities/{fid}/history` → same payload Trend.tsx already uses → replace the static series
- `GET /facilities/{fid}/assessment` → period summary row at the top
- Export button → `JSON.stringify(assessment)` or map to CSV → `Blob` download

The chart components are already there; this is a data-wiring job, not a UI job.

---

### P4 · Intake / OCR pipeline (Block 4 — not started, ~1 day)

**Goal:** operator uploads a scanned electricity bill → system extracts `billed_kwh`,
`tariff_inr_per_kwh`, and billing period → triggers re-assessment without the operator typing anything.

**Endpoint already scaffolded:** `POST /facilities/{fid}/documents` (returns 501 today)

**Suggested implementation:**
1. `pdfplumber` to extract text from machine-readable PDFs
2. GPT-4o vision for photographed / scanned bills (pass as base64 image)
3. Structured output → Pydantic model → `repo.save_facility()` + fire SSE event

Keep extraction code in `backend/adapters/ocr.py`. The domain stays untouched — it just receives
a normal `FacilityInput`.

**Reference:** `docs/EVIDENCE.md §OCR` for the field mapping and confidence thresholds.

---

### P5 · RAG recommendation engine (Block 5 — not started, ~1 day)

The MACC module ranks interventions with costs and payback. What's missing: grounding the
recommendation *text* in real BEE / GEDA / SIDBI / CBAM documents so every claim carries a
citation.

**Rule from CLAUDE.md:** the LLM composes sentences around retrieved content. It may **not**
originate a number or a factual claim. Where no source is found, the slot reads "unreferenced".

**Suggested stack:**
- Chunk the PDFs in `refs/` (BEE norms, GEDA scheme docs) → `chromadb` or `faiss`
- At plan-generation time: retrieve the top-3 chunks for the intervention type
- Prompt: "compose one recommendation sentence for {intervention}, citing: {chunks}"
- Wire to `POST /facilities/{fid}/plan` so Action Plan tasks carry the citation

---

### P6 · Voice agent (Block 5 — not started, ~half day)

Natural-language query over the live assessment: *"What happens if I replace the compressor?"*

**Where it lives:** a mic button in the Action Plan header.

**Suggested stack:**
- `openai` Whisper STT (or browser `SpeechRecognition` API for zero-latency)
- System prompt = current assessment JSON (already small — ~8 KB)
- Claude with tool-use: one tool calls `POST /facilities/{fid}/scenarios` (needs building)
- Response read back with `SpeechSynthesis`

**Reference:** `docs/EVIDENCE.md §Voice` for the scenario endpoint spec.

---

## Screens not yet wireframed

These are in the ideation report but have no React route yet:

| Screen | Route | Notes |
|---|---|---|
| Circular Advisor | `/advisor` | MACC waterfall chart + measure detail drawer |
| Scenario comparison | `/scenarios` | side-by-side "what if" — needed for voice agent |
| Subsidy eligibility | `/subsidies` | ADEETIE / SIDBI flags, already computed in `macc.py` |

---

## Known sharp edges

| Issue | Where | Fix |
|---|---|---|
| Reports charts are static | `app/src/routes/Reports.tsx` | P3 above |
| `demo.sh` doesn't start replay | `demo.sh` line 25 | P0 above |
| Notifications bell hardcoded "2" | `app/src/components/TopBar.tsx` | cosmetic, low priority |
| `profile/` and settings pages | various | no persistence, UI-only |

---

## Who owns what going forward

The original division still stands — see [`MASTER-CONTEXT.md §Who`](MASTER-CONTEXT.md) and the
per-person notes in [`virajkumar.md`](virajkumar.md) / [`krushna.md`](krushna.md).

For the remaining items: P0–P3 are frontend (Viraj / Neel), P4 is backend adapter (Krushna),
P5–P6 span both (coordinate on the scenario endpoint schema before building the UI).

**Integration rule:** merge to `main` every 4 hours. The contract at
[`engine/domain/schema.py`](../engine/domain/schema.py) is frozen — changing it requires
all three to agree.
