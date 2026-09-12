# GreenArc — evidence binding and voice intake

Block 5 in [`PLAN.md`](PLAN.md). Designed now so that when it is built it is
built once, and so that nothing in Blocks 1–4 paints it into a corner. Nothing
here runs on the assessment path.

Two features, one rule: **the model composes sentences around retrieved and
computed content. It does not produce a number, a citation, or a row in the
database.** That is Rule 4 in `CLAUDE.md`, and it is the answer to the judge
who asks whether this is a ChatGPT wrapper.

---

## 1. Evidence binding (F12)

### What it is for

Every MACC measure the engine produces is a **structured claim**: *a variable-
speed drive on a 37 kW compressor at 42% load saves 14.3 tCO₂e a year, capex
₹2.5 L, payback 20 months, under an affinity-law ceiling.* The evidence layer
goes looking for a published clause that supports that claim — a BEE PAT
baseline, an audit case study, a scheme rule — and attaches it. When it cannot
find one, **it says so**.

That third outcome is the product. `ARCHITECTURE.md` § 6 draws it; the
ideation report lists it as a MUST (F12, *explicit unreferenced flag*). A
retrieval that always returns its top three chunks and lets a model write a
confident sentence around them has no third branch, which is why the design
in `backend_decision.md` — embed, cosine, top-3, generate — is not enough on
its own. It is the first two of four stages.

### The four stages

```
structured claim ──▶ metadata filter ──▶ hybrid retrieval ──▶ verification ──▶ binding
 (from the engine)   (sector, doc type,   (BM25 ∪ dense,       (supports /       (clause + verdict,
                      node_class)          rank fusion)         contradicts /     or "unreferenced")
                                                                not addressed)
```

**1. The query is never typed.** It is built from the `Opportunity`:

```python
claim = Claim(
    measure_key="compressor_vsd", family="equipment", node_class="compressor",
    sector="non_ferrous_casting", relation=opp.relation, ceiling=opp.ceiling,
    saving_fraction=opp.energy_saved_kwh / node_kwh,
)
```

**2. Metadata filter first.** `evidence_chunk` rows carry `doc_type`
(`benchmark | scheme | case_study | regulation | factor_method`), `sector`
(nullable), and `measure_keys` (a JSON list the ingester tags). Filter on
those before any similarity math. A CBAM article should never be the top hit
for a holding-furnace insulation claim just because both mention "aluminium".

**3. Hybrid retrieval.** SQLite FTS5 gives BM25 for free
(`CREATE VIRTUAL TABLE evidence_fts USING fts5(text, content='evidence_chunk')`);
dense similarity is cosine over stored embeddings in Python — with a corpus of
a few hundred chunks that is under ten milliseconds and needs no vector
database. Fuse the two rankings with reciprocal rank fusion (`1/(k + rank)`,
`k = 60`), take the top five. Lexical catches the exact scheme name and
clause number; dense catches the paraphrase.

**4. Verification is a separate call with a closed vocabulary.** For each
candidate chunk, the model is asked one question and may answer with one of
three tokens:

```
Given CLAIM and PASSAGE, answer exactly one of:
SUPPORTS      — the passage states or directly implies the claim's mechanism or magnitude
CONTRADICTS   — the passage states the opposite or a materially different magnitude
NOT_ADDRESSED — the passage is about something else
Then quote the single sentence from PASSAGE that justifies your answer, verbatim.
```

The quote is checked to be a verbatim substring of the passage. If it is not,
the verdict is discarded — a model that invents its justification does not
get to bind evidence. This is the same discipline ALCE uses to score citation
quality (does the cited passage actually entail the sentence?) and the same
instinct as Self-RAG's reflection tokens (is retrieval even relevant here?),
applied at binding time rather than training time.

**Outcomes.**

| Verdict | Stored as | Shown as |
|---|---|---|
| ≥ 1 `SUPPORTS` | `evidence_binding(measure_key, chunk_id, verdict='supports', quote)` | the clause, its source and page, beside the measure |
| only `CONTRADICTS` | binding with `verdict='contradicts'` | a warning: *published figures disagree — [quote]*. The measure stays; the engine's number stays; the disagreement is visible |
| nothing survives | binding with `chunk_id NULL`, `verdict='unreferenced'` | the **Unreferenced** pill. The number is still the engine's; it is simply not backed by a source in the corpus |

The unreferenced pill is not a failure state. It is more useful than a
citation nobody checked.

### Tables

```sql
CREATE TABLE IF NOT EXISTS evidence_doc (
  id         TEXT PRIMARY KEY,   -- 'bee-pat-vi'
  title      TEXT NOT NULL,
  authority  TEXT NOT NULL,
  doc_type   TEXT NOT NULL CHECK (doc_type IN ('benchmark','scheme','case_study','regulation','factor_method')),
  url        TEXT,
  year       INTEGER
);
CREATE TABLE IF NOT EXISTS evidence_chunk (
  id            INTEGER PRIMARY KEY,
  doc_id        TEXT NOT NULL REFERENCES evidence_doc(id),
  page          INTEGER,
  clause        TEXT,             -- '§4.2', 'Table 3', nullable
  sector        TEXT,             -- nullable = applies to all
  measure_keys  TEXT NOT NULL DEFAULT '[]',   -- JSON list, tagged at ingest
  text          TEXT NOT NULL,
  embedding     BLOB              -- float32 little-endian, dim recorded in evidence_meta
);
CREATE VIRTUAL TABLE IF NOT EXISTS evidence_fts USING fts5(text, content='evidence_chunk', content_rowid='id');
CREATE TABLE IF NOT EXISTS evidence_binding (
  assessment_id TEXT NOT NULL REFERENCES assessment(id) ON DELETE CASCADE,
  measure_key   TEXT NOT NULL,
  chunk_id      INTEGER REFERENCES evidence_chunk(id),
  verdict       TEXT NOT NULL CHECK (verdict IN ('supports','contradicts','unreferenced')),
  quote         TEXT,
  model         TEXT NOT NULL,    -- 'gemini-2.5-flash' etc., so a binding can be re-run
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (assessment_id, measure_key, chunk_id)
);
```

### Corpus

The list in `backend_decision.md` is right; keep it small and tag every
chunk on the way in. Order of ingestion, because the first two carry most of
the bindings:

1. BEE PAT baseline and target tables for the sectors the fixture and the
   demo cover — `benchmark`
2. ADEETIE and Aatmanirbhar Gujarat scheme rules — `scheme`. Note the engine
   models ADEETIE as **interest subvention** (5% micro/small, 3% medium), not
   a 75% capital grant; `macc.py` computes support on that basis. If a
   source says otherwise, that is a `contradicts` binding, which is
   informative — not a reason to change the number by hand.
3. Two or three energy-audit case studies with VSD, leak-repair, and
   insulation savings — `case_study`
4. CBAM regulation text — `regulation`; only aluminium is in scope for the
   fixture
5. Emission-factor methodology (CEA, DEFRA) — `factor_method`

`backend/evidence/ingest.py` reads PDFs with `pymupdf4llm`, chunks to ~500
tokens on heading boundaries, embeds with Gemini `text-embedding-004`, writes
rows. Run once; commit the resulting `evidence_*` tables as a `.sql` dump so
the demo does not depend on the embedding API being up.

### Endpoints

| Method | Path | Body → Response |
|---|---|---|
| `POST` | `/evidence/bind/{assessment_id}` | → `Binding[]` — runs the four stages for every measure in that snapshot; idempotent per `(assessment, measure, model)` |
| `GET` | `/facilities/{fid}/evidence` | → bindings for the latest snapshot |
| `POST` | `/advisor/ask` | `{prompt, unitId?}` → `{body, bullets, bindings}` — composes a reply from the assessment and the bindings; the composer prompt includes the numbers verbatim and forbids arithmetic |

### LLM routing

From `backend_decision.md`, unchanged: Gemini Flash for verification and
composition (token headroom), Groq for anything under two hundred tokens
(classification), Gemini embeddings for chunks. Keys in `.env` as
`GEMINI_API_KEY`, `GROQ_API_KEY`; the backend refuses to start Block 5
routers without them and starts everything else normally.

Cache every model response keyed on `(prompt_hash, model)` in a
`model_cache` table. The demo must not depend on a rate limit.

---

## 2. Voice intake (F1, third path)

### Shape

```
audio ──▶ Sarvam STT ──▶ transcript ──▶ LLM → draft Facility patch ──▶ schema.py validates ──▶ operator confirms diff ──▶ PUT/POST
```

The transcript is shown. The draft is shown as a **diff against the current
facility** — "add node `u-comp2`, compressor, 110 kW, 5,200 h, load 0.42
(T3, from voice)". The operator accepts or edits each line. Only then does
the client call the ordinary node/billing endpoints. The model never calls
them.

Every field that arrives by voice carries `tier = T3` and `source =
"voice, <timestamp>"`. A nameplate photographed or a bill uploaded can be
T1; a number someone said aloud is an assumption until a document backs it.

### Endpoint

`POST /intake/voice` — multipart audio (`audio/webm` or `audio/wav`) →

```json
{
  "transcript": "we have a hundred and ten kilowatt atlas compressor running two shifts",
  "language": "en-IN",
  "draft": {
    "nodes": [{ "id": "u-comp2", "name": "Atlas compressor", "role": "process",
                "node_class": "compressor", "rated_kw": 110, "hours_per_year": 5200,
                "load_factor": 0.42, "tier": "T3" }]
  },
  "warnings": ["hours_per_year assumed from 'two shifts' — confirm"]
}
```

The draft is validated by constructing `schema.Node` objects server-side; a
draft that does not validate is returned with the validator's sentence in
`warnings` and the offending node omitted. The client never receives an
unvalidatable draft.

### Why last

It is the most impressive path and the least load-bearing. If the ten hours
run short, the direct-entry path (the canvas form) already satisfies F1's
"direct entry", the bill PDF satisfies "document upload", and voice is the
one a judge will forgive. Ship it only after the unreferenced pill works.

---

## Sources

- Gao, Yen, Yu, Chen — [*Enabling Large Language Models to Generate Text with Citations*](https://arxiv.org/abs/2305.14627), EMNLP 2023 (ALCE). Citation quality is scored by whether the cited passage entails the sentence — the same test the verification stage applies before a binding is stored.
- Asai, Wu, Wang, Sil, Hajishirzi — [*Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection*](https://arxiv.org/abs/2310.11511), 2023. Retrieval is not always relevant and the model should be able to say so; here that judgement is a separate, closed-vocabulary call rather than a trained token.
- [SQLite FTS5](https://sqlite.org/fts5.html) — BM25 ranking built in.
- Cormack, Clarke, Büttcher — *Reciprocal Rank Fusion outperforms Condorcet and individual rank learning methods*, SIGIR 2009 — the `1/(k + rank)` fusion.
- `docs/backend_decision.md` § How RAG Works, § LLM Routing — the parts kept.
