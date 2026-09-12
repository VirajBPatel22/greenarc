# GreenArc — Complete Backend Scenario & Implementation Roadmap

> **Superseded — 12 Sep 2026.** The ten-hour plan is [`PLAN.md`](PLAN.md);
> the backend contract is [`BACKEND.md`](BACKEND.md); intake and RAG are
> specified in [`EVIDENCE.md`](EVIDENCE.md). This file is kept as the original
> scenario sketch. One factual correction is marked inline (ADEETIE).

This document outlines the full scenario, tech stack, APIs, intake channels, and RAG pipeline for the **GreenArc Backend Phase**.

---

## 🎯 1. Overview of Backend Architecture

The backend connects the **React Frontend** with the **Pure Python Domain Engine** (`engine/domain/`) and the **RAG Recommendation Pipeline**.

```
┌─────────────────────────────────────────────────────────┐
│                    REACT FRONTEND                       │
│   Plant Canvas  │  PDF Upload  │  Voice Recorder (Mic)  │
└──────────┬──────────────┬──────────────┬────────────────┘
           │              │              │
           ▼              ▼              ▼
┌─────────────────────────────────────────────────────────┐
│               FASTAPI BACKEND (Python)                  │
│                                                         │
│  ┌────────────────┐ ┌────────────────┐ ┌─────────────┐ │
│  │ 1. Manual Graph│ │ 2. PDF OCR     │ │ 3. Sarvam AI│ │
│  │    Intake      │ │  (pymupdf4llm +│ │    Voice STT│ │
│  │                │ │   Gemini Vis)  │ │    Adapter  │ │
│  └────────┬───────┘ └────────┬───────┘ └──────┬──────┘ │
│           └──────────────────┼────────────────────┘     │
│                              ▼                          │
│                     [ Unified Graph JSON ]              │
│                              │                          │
│           ┌──────────────────┴──────────────────┐       │
│           ▼                                     ▼       │
│   ┌───────────────┐                     ┌──────────────┐│
│   │ Domain Engine │                     │ SQLite DB    ││
│   │ (202 Tests,   │                     │ (greenarc.db)││
│   │  9 Equations) │                     └──────┬───────┘│
│   └───────┬───────┘                            │        │
│           │                                    │        │
│           ▼                                    ▼        │
│   ┌──────────────────────────────────────────────────┐  │
│   │ RAG Recommendation Pipeline & Subsidy Matcher   │  │
│   │ (Gemini Embeddings + Cosine Similarity + Gemini) │  │
│   └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## 📥 2. Three Plant Flow Intake Methods

To make onboarding frictionless for industrial SMEs, GreenArc supports **3 intake methods**:

### Method 1: Manual Canvas (Built in React)
- **Flow:** User drags machines onto the grid and connects pipes.
- **Backend Action:** React sends `POST /api/plants/{id}/graph` containing machine coordinates, pipe connections, and initial parameters.
- **Storage:** Saved directly into SQLite `machines` and `pipes` tables.

### Method 2: PDF Floor Plan & Utility Bill Upload (OCR & Vision)
- **Flow:** User uploads a factory layout diagram PDF or scanned electricity bill.
- **Backend Action:** `POST /api/intake/pdf`
- **Tooling:**
  - `pymupdf4llm` to extract raw text, tables, and nameplate specs.
  - **Gemini Flash Vision API** to parse complex floor plans / circuit diagrams into a structured node-edge graph JSON (`{ nodes: [...], edges: [...] }`).
- **Output:** Auto-populates the plant diagram canvas and populates the `energy_bills` table.

### Method 3: Voice Intake (Sarvam AI API)
- **Flow:** User records an audio clip describing their plant (e.g., *"We have a 110kW Atlas AirMax compressor connected to a 400L air receiver, running at 46°C and 7.2 bar"*).
- **Backend Action:** `POST /api/intake/voice`
- **Tooling:**
  - **Sarvam AI STT API (`saaras`)**: Converts Indian accent speech (English, Hindi, Gujarati, Marathi) into text.
  - **Gemini / Groq LLM**: Converts transcript into structured `PlantGraph` JSON.
- **Output:** Returns graph JSON to the frontend to render the layout automatically.

---

## 🧮 3. Pure Computational Engine (Already Built)

The core math is **100% complete and offline** in `engine/domain/` with **202 passing tests**:

1. **`balance.py` (Eq 1):** Energy balance closure — calculates unexplained energy ($\rho\%$, $D_{cl}$ kWh, gap cost ₹).
2. **`factors.py` (Eq 2):** Versioned emission line calculations ($E_{CO2} = Q \times f$) from CEA/DEFRA/IPCC.
3. **`sec.py` (Eq 3):** Specific Energy Consumption vs BEE/TERI cluster benchmarks ($\gamma\%$, recoverable kWh).
4. **`leaks.py` (Eq 4):** 4-class loss detection (L1 Closure, L2 Efficiency, L3 Direct Hotspot, L4 Circularity) & composite ranking score ($S = 0.5\hat{E} + 0.2\hat{\gamma} + 0.2\hat{r} + 0.1\hat{a}$).
5. **`physics.py` (Eq 5, 6, 7):** Affinity laws (VSD savings), sensible heat recovery ($\dot{Q} = \dot{m} c_p \Delta T \varepsilon$), simple payback months.
6. **`macc.py` (Eq 8, 9):** Marginal Abatement Cost ($MAC = (C_{cap} \cdot CRF + \Delta C_{op}) / \Delta E$), MACC curve ordering, scheme threshold bundling.

---

## 💡 4. Circular Advisor & RAG Recommendations Pipeline

Every recommendation must be **actionable, cited, and coupled with government subsidies**.

### Corpus Documents (Ingested into SQLite `rag_documents`)
1. **BEE PAT Scheme (Cycle VI):** Sector energy benchmarks and targets.
2. **CPCB Environmental Norms:** Effluent and air pollution compliance clauses.
3. **CBAM Regulation Text:** EU Carbon Border Tax articles.
4. **MSME ZED + SIDBI Green Schemes:** Subsidy rules. *(Correction: the engine models ADEETIE as interest subvention — 5% for micro and small, 3% for medium — and computes ₹11,13,750 of support on the worked example, not a 75% capital grant. `macc.py` is the reference; a source that says otherwise becomes a `contradicts` binding, not a hand edit.)*
5. **Energy Audit Case Studies:** Ground-truth savings for heat pumps, rPET feedstock, VSD retrofits.

### How RAG Works with SQLite
1. **Ingestion (`ingest.py`):**
   - Read PDFs with `pymupdf4llm`.
   - Chunk into ~500-token blocks.
   - Generate embeddings using **Gemini Embeddings API (`text-embedding-004`)**.
   - Save text, metadata (clause, scheme name, page), and embedding vector BLOB into SQLite `rag_documents` table.

2. **Query & Retrieval (`retrieve.py`):**
   - Embed user query / intervention key.
   - Run Python cosine similarity search over `rag_documents` (<10ms for ~800 chunks).
   - Retrieve Top-3 relevant context chunks.

3. **Recommendation Generator (`generate.py`):**
   - **Gemini Flash** generates the advice sentence **around** the retrieved citation and the engine's exact math.
   - **Strict Rule:** LLM never invents numbers; math comes from `engine`, facts come from `rag_documents`.

---

## 🛠️ 5. Required Tools & Stack Summary

| Component | Tool / Library | Reason |
|---|---|---|
| **Backend Framework** | `FastAPI` + `uvicorn` | High performance, auto OpenAPI docs |
| **Database** | `SQLite3` (`greenarc.db`) | Zero setup, offline-first, portable |
| **PDF Extraction** | `pymupdf4llm` | Lightweight markdown conversion from PDFs |
| **Vision OCR** | `google-genai` (Gemini Flash Vision) | Floor plan parsing |
| **Voice STT** | **Sarvam AI API** (`saaras`) | Best STT for Indian regional accents & terms |
| **LLM & RAG** | `google-genai` (Gemini Flash) | 250K TPM free tier, 1M context |
| **Fast Classifier** | `groq` (Llama 3) | Sub-second classification tasks |
| **Embeddings** | `google-genai` (`text-embedding-004`) | High quality, 1500 req/day free |

---

## 🚀 6. Next Steps Action Plan

> Replaced by [`PLAN.md`](PLAN.md). Kept for the record.


1. **Setup FastAPI Server Structure** (`backend/main.py`, `backend/db.py`).
2. **Initialize SQLite Tables** from `backend_decision.md`.
3. **Wire Intake Endpoints:**
   - `POST /api/intake/graph` (Manual UI)
   - `POST /api/intake/pdf` (Vision OCR)
   - `POST /api/intake/voice` (Sarvam AI STT)
4. **Connect Domain Engine:** Call `engine.domain.macc` and `engine.domain.balance` from `POST /api/plants/{id}/assess`.
5. **Run RAG Ingestion script:** Chunk PDFs and populate SQLite `rag_documents`.
