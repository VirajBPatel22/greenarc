# GreenArc — Backend Architecture Decision

> **Superseded in part — 12 Sep 2026.** The schema and endpoint sections below
> are replaced by [`BACKEND.md`](BACKEND.md), which mirrors
> `engine/domain/schema.py` column for column. This file is kept for the RAG,
> corpus and LLM-routing notes, which [`EVIDENCE.md`](EVIDENCE.md) builds on.
> Four corrections are marked inline: the `machines` table shape, "live" APIs
> on the assessment path, the ADEETIE support model, and the missing
> *unreferenced* branch in retrieval.

## Database: SQLite

We are using **SQLite** as our single database for the entire project.

### Why SQLite for a 72-Hour Hackathon

| Advantage | Detail |
|---|---|
| **Zero setup** | No server, no Docker, no connection strings. It's a single `.db` file. |
| **No network dependency** | Works offline. Demo won't die because a cloud DB timed out mid-pitch. |
| **Ships with Python** | `import sqlite3` — no `pip install`, no config. |
| **Fast enough** | We have ~200 rows of emission factors, ~50 machines, ~20 documents. SQLite handles millions. |
| **Portable** | Copy the `.db` file to the demo laptop and it just works. |
| **Full SQL** | JOINs, aggregations, indexes — everything we need for the engine. |

> [!TIP]
> For judges: *"We chose SQLite deliberately — zero infrastructure, zero latency, and the entire plant state is a single auditable file."*

---

## Database Schema (Tables)

### 1. `plants` — The factory/facility
```sql
CREATE TABLE plants (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    location    TEXT,           -- e.g. "Surat, Gujarat"
    sector      TEXT,           -- e.g. "textile", "foundry"
    workers     INTEGER,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 2. `machines` — Equipment on the plant floor

> **Correction.** `pressure`, `temp`, `status` are the compressor kit's
> fields. The engine needs `rated_kw`, `hours_per_year`, `load_factor`,
> `node_class`, `factor_key` and a `Measured` quantity — Equation 1 runs on
> them, and burying them in a `metadata` JSON blob means no constraint and no
> validation. The table that ships is `node` in [`BACKEND.md`](BACKEND.md) § 3.

```sql
CREATE TABLE machines (
    id          TEXT PRIMARY KEY,
    plant_id    TEXT REFERENCES plants(id),
    label       TEXT NOT NULL,  -- e.g. "COMP-01"
    name        TEXT,           -- e.g. "Atlas AirMax S110"
    type        TEXT,           -- e.g. "Oil-Injected Screw, 110kW"
    location    TEXT,           -- e.g. "Plant A - Bay 1"
    x           REAL,          -- canvas position
    y           REAL,
    pressure    REAL,
    temp        REAL,
    status      TEXT DEFAULT 'Running',
    metadata    TEXT            -- JSON blob for extra fields
);
```

### 3. `pipes` — Connections between machines (the graph edges)
```sql
CREATE TABLE pipes (
    id          TEXT PRIMARY KEY,
    plant_id    TEXT REFERENCES plants(id),
    source_id   TEXT REFERENCES machines(id),
    target_id   TEXT REFERENCES machines(id),
    length_m    REAL,          -- pipe length in meters
    medium      TEXT DEFAULT 'compressed_air',  -- what flows through
    metadata    TEXT           -- JSON for extra data
);
```

### 4. `emission_factors` — Versioned, cited carbon factors
```sql
CREATE TABLE emission_factors (
    key         TEXT PRIMARY KEY,
    label       TEXT NOT NULL,
    value       REAL NOT NULL,         -- factor value
    per_unit    TEXT NOT NULL,          -- e.g. "kWh", "kg"
    emission_unit TEXT DEFAULT 'kgCO2e',
    authority   TEXT NOT NULL,          -- e.g. "CEA India", "DEFRA"
    version     TEXT NOT NULL,          -- e.g. "2024-v1"
    url         TEXT,
    note        TEXT
);
```

### 5. `energy_bills` — Uploaded utility bills (OCR data)
```sql
CREATE TABLE energy_bills (
    id          TEXT PRIMARY KEY,
    plant_id    TEXT REFERENCES plants(id),
    month       TEXT,          -- e.g. "2025-06"
    kwh         REAL,
    cost_inr    REAL,
    peak_kw     REAL,
    source_file TEXT,          -- original filename
    tier        TEXT DEFAULT 'T1',  -- documented
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 6. `assessments` — Engine output snapshots
```sql
CREATE TABLE assessments (
    id              TEXT PRIMARY KEY,
    plant_id        TEXT REFERENCES plants(id),
    total_co2e      REAL,      -- total baseline tCO2e
    closure_gap_pct REAL,      -- energy balance gap %
    sec_actual      REAL,      -- actual SEC kWh/t
    sec_benchmark   REAL,      -- benchmark SEC
    gamma_pct       REAL,      -- gap percentage
    report_json     TEXT,      -- full engine output as JSON
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 7. `rag_documents` — The citation corpus for the Advisor
```sql
CREATE TABLE rag_documents (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT NOT NULL,
    source      TEXT NOT NULL,      -- e.g. "BEE PAT Cycle VI"
    chunk_text  TEXT NOT NULL,      -- the actual text chunk
    embedding   BLOB,              -- vector as numpy bytes
    metadata    TEXT                -- JSON: page number, clause, etc.
);
```

### 8. `interventions` — Recommended actions from the engine
```sql
CREATE TABLE interventions (
    id              TEXT PRIMARY KEY,
    assessment_id   TEXT REFERENCES assessments(id),
    title           TEXT,
    category        TEXT,          -- "efficiency", "circular", "renewable"
    co2e_saved      REAL,          -- tCO2e/year
    cost_inr        REAL,          -- implementation cost
    payback_months  REAL,
    cost_of_abatement REAL,        -- INR per tCO2e (for MACC)
    citations       TEXT,          -- JSON array of rag_document IDs
    status          TEXT DEFAULT 'proposed'  -- proposed / accepted / rejected
);
```

---

## Where We Get the Data

### Tier 1: Free APIs (Live Data)

> **Correction.** None of these is called on the assessment path
> (`ARCHITECTURE.md` § 2: no network on the critical path). Emission factors
> live in `engine/domain/factors.py`, versioned and cited. Climatiq or CEA is
> a *refresh source* — a script that edits `factors.py` and a commit that says
> which version — not a request at assessment time. The judge-ready line is
> therefore: *"every factor is versioned in the repo with its authority, and
> the assessment runs with the network off."*


| API | What It Gives Us | Free Tier | Used Where |
|---|---|---|---|
| **[Climatiq](https://www.climatiq.io/)** | 80+ emission factor datasets, official & versioned | ✅ Free, no card | `emission_factors` table — don't hardcode factors |
| **[Electricity Maps](https://www.electricitymaps.com/)** | Hourly grid carbon intensity by zone | ✅ Limited zones free | Real-time grid factor for the dashboard |
| **[data.gov.in / CEA](https://data.gov.in/)** | Official India grid emission factor | ✅ Fully open | India-specific grid EF baseline |
| **[OpenAQ](https://openaq.org/)** | Ground-station air quality data | ✅ Fully open | Independent corroboration layer |

> [!IMPORTANT]
> **Judge-ready answer:** *"We don't hardcode emission factors. We pull versioned, cited factors from Climatiq's database of 80+ official sources, so every number traces back to CEA, DEFRA, or IPCC."*

### Tier 2: Static PDF Corpus (For RAG Citations)

These are public PDFs that we download once, chunk, embed, and store in `rag_documents`:

| Document | Pages | Why We Need It |
|---|---|---|
| **BEE PAT Scheme (Cycle VI)** | ~40 | Energy benchmarks, baseline targets for Indian industry |
| **CPCB Environmental Norms** | ~30 | Pollution control compliance clauses, waste disposal rules |
| **CBAM Regulation Text** | ~50 | EU carbon border tax — critical for exporters |
| **IPCC / DEFRA Factor Docs** | ~30 | Global emission factor methodology & values |
| **MSME ZED + SIDBI Scheme Rules** | ~25 | Green subsidies, financing options for SMEs |
| **Energy Audit Case Studies** | ~25 | Real ROI/payback data to ground recommendations |

**Total: ~200 pages.** That's enough for a strong RAG corpus.

### Tier 3: The Engine (Computed Data)

The `engine/domain/` modules are already built (202 tests passing). They compute:
- Energy balance closure (how much energy is unaccounted for)
- SEC vs benchmark gap
- Emission attribution (Scope 1, 2, 3 breakdown)
- Leak detection & ranking
- Intervention catalogue with payback math
- MACC (Marginal Abatement Cost Curve) data
- Scheme eligibility bundling

> [!NOTE]
> The engine is **pure Python, stateless, no I/O**. It takes a plant graph as input and returns a deterministic assessment. We just need to wire it: read plant data from SQLite → feed to engine → write results back to SQLite.

---

## How RAG Works with SQLite (No MongoDB Needed)

> **Correction.** Embed → cosine → top-K → generate is the first two of four
> stages. It has no way to say "nothing in the corpus supports this", which is
> feature F12 (MUST) and `ARCHITECTURE.md` § 6's third branch. The full
> pipeline — metadata filter, hybrid retrieval, closed-vocabulary
> verification, `unreferenced` as a stored verdict — is
> [`EVIDENCE.md`](EVIDENCE.md) § 1.


```
PDF Corpus (200 pages)
        │
        ▼
   pymupdf4llm (extract text)
        │
        ▼
   Chunk into ~500 token pieces
        │
        ▼
   Gemini Embedding API (free, 1500 req/day)
        │
        ▼
   Store chunk_text + embedding BLOB in rag_documents table
        │
        ▼
   At query time:
   1. Embed the user's query
   2. Load all embeddings, compute cosine similarity in Python
   3. Take top-K chunks → feed to Gemini Flash as context
   4. Gemini writes the recommendation sentence AROUND the citation
```

> [!TIP]
> With only ~200 pages, we'll have ~400-800 chunks. Computing cosine similarity over 800 vectors in Python takes <10ms. We don't need a vector database.

---

## LLM Routing

| Model | Free Tier | Use For |
|---|---|---|
| **Gemini Flash** | 10 RPM, 250 RPD, **250K TPM** | RAG generator — it has the most token headroom |
| **Groq (Llama 3)** | 30 RPM, 14,400 RPD, ~6-12K TPM | Fast small tasks — classification, extraction, routing |
| **Gemini Embedding** | 1,500 req/day | Embedding chunks and queries for vector search |

> [!WARNING]
> Groq's free TPM is tiny. If you stuff 8 retrieved chunks into a Groq prompt, it will rate-limit instantly. **Use Gemini for RAG, Groq only for short/fast calls.**

---

## Backend API (FastAPI)

```
greenarc/
├── engine/
│   └── domain/          # Already built — pure math, 202 tests
├── backend/
│   ├── main.py          # FastAPI app
│   ├── db.py            # SQLite connection + table creation
│   ├── models.py        # Pydantic models (request/response)
│   ├── routers/
│   │   ├── plants.py    # CRUD for plants & machines
│   │   ├── assess.py    # Run engine assessment
│   │   ├── advisor.py   # RAG-powered recommendations
│   │   └── bills.py     # Upload & OCR energy bills
│   ├── rag/
│   │   ├── ingest.py    # One-time: chunk PDFs → embed → SQLite
│   │   ├── retrieve.py  # Cosine similarity search
│   │   └── generate.py  # Gemini prompt with retrieved context
│   ├── greenarc.db      # The single SQLite file
│   └── requirements.txt
```

### Key Endpoints

| Method | Path | What It Does |
|---|---|---|
| `POST` | `/plants` | Create a new plant |
| `GET` | `/plants/{id}` | Get plant with all machines & pipes |
| `POST` | `/plants/{id}/machines` | Add a machine |
| `POST` | `/plants/{id}/pipes` | Connect two machines |
| `POST` | `/plants/{id}/assess` | Run the engine → get emissions, gaps, MACC |
| `POST` | `/plants/{id}/bills` | Upload energy bill (OCR extraction) |
| `POST` | `/advisor/recommend` | RAG query → get cited recommendations |
| `GET` | `/advisor/macc/{assessment_id}` | Get MACC data for chart |
| `GET` | `/reports/{assessment_id}` | Download generated report |

---

## Summary: The Full Data Flow

```
┌──────────────┐    ┌───────────┐    ┌───────────────┐
│  React App   │◄──►│  FastAPI   │◄──►│   SQLite DB   │
│  (Frontend)  │    │  (Backend) │    │  greenarc.db  │
└──────────────┘    └─────┬─────┘    └───────────────┘
                          │
                    ┌─────┴─────┐
                    │           │
              ┌─────▼────┐ ┌───▼────────┐
              │  Engine   │ │  RAG Layer │
              │  (Pure    │ │  (Gemini + │
              │   Math)   │ │  Embeddings│
              │           │ │  + SQLite) │
              └──────────┘ └────────────┘
                                │
                          ┌─────▼─────┐
                          │ Climatiq  │
                          │ Elec Maps │
                          │ data.gov  │
                          └───────────┘
```

> [!CAUTION]
> **Never let the LLM invent a number.** The engine computes all physics deterministically. The LLM only writes the explanation sentence **around** the retrieved citation. If a judge asks *"Isn't this just ChatGPT?"*, the answer is: *"The LLM explains, never invents. Every claim is cited, every number is computed."*
