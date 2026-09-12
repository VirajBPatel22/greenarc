# GreenArc — practices

What a reviewer on this repo rejects, and why. Short on purpose; every rule
here has been paid for once already, either in this repo or in the sources
at the end.

`CLAUDE.md` carries the non-negotiables (no I/O in `domain/`, SI internally,
determinism, no generated numbers, tiers everywhere, test the physics).
`DESIGN-SYSTEM.md` § 6 carries the screen rules. This document is the layer
underneath both: how to write code and commits, in ten hours, that a
stranger can read and that does not look generated.

---

## 1. The one question

Before every commit: **if the engine's output changed, would this change?**

If a number, a label, a status colour, a chart cell, or a sentence on screen
would stay the same when `assessment.json` changed, it is stale by
construction, and it is the first thing a judge who pokes at the demo will
find. `Charts.tsx`'s `WEEKLY`/`BARS` constants are the current examples;
Block 3 of the plan removes them. Do not add another.

---

## 2. Code

**Small files, honest names.** `balance.py`, not `utils.py`. `repo.py`, not
`db_helpers.py`. A file is named for the one thing it does; if you cannot
name it, it does two things.

**Types are the specification.** Pydantic on the engine and the API,
TypeScript on the client. A request body is typed as `schema.Node`; there is
no `NodeCreateRequestDTO`. No `any`, no `as unknown as` outside the one JSON
import that already has it, no `# type: ignore`.

**No magic.** Explicit imports. No `Proxy` to make a constant look live, no
metaprogramming, no implicit globals, no barrel files that re-export forty
things. If a reader has to trace three files to learn where a value comes
from, put the value where the reader is.

**Errors are sentences, and they are the engine's.** The validator in
`schema.py` says *"process node 'u-hold' has a partial rating; missing
load_factor"*. The API returns that. The form shows that. Nobody paraphrases
it into "Invalid input".

**No defaults that hide a missing value.** `load_factor: float = 0.5` would
silently publish a number. The schema forbids partial ratings for exactly
this reason. The same rule in the client: a missing tier renders as a missing
tier, not `T2`.

**Comments say why, not what.** The codebase's good comments are the ones
that record a decision: *"Magnitude gets half the weight — an early version
ranked a 144 t efficiency gap above a 7,248 t material hotspot."* A comment
that restates the next line (`// increment i`) is noise; a docstring that
says `"""Handles the data."""` is worse than none.

**Delete dead code.** `app/src/new/**`, `Shell.tsx`, `routes/Overview.tsx`
are unrouted and compile for no reason. Kept-just-in-case code is where
future readers lose an hour. (Needs the owner's yes; then delete, do not
comment out.)

**Do one thing per commit.** Mechanical migration and a fix you noticed on
the way are two commits. The second one is the one that gets reverted at
2 a.m.; make it easy to find.

---

## 3. The tells

Patterns that read as generated, whether or not they were. Reviewers reject
these on sight:

| Tell | What it usually means | Do instead |
|---|---|---|
| `handleData`, `processItem`, `utils`, `helpers`, `misc` | the author did not know what the thing does | name the operation: `closeBalance`, `rankLosses`, `putLayout` |
| a comment that restates the code | filler | delete it, or write the *why* |
| `try { … } catch (e) { console.log(e) }` | an error path nobody designed | let it throw, or handle it with a sentence the user sees |
| a number typed into a component | an invented figure | read it from the assessment; if the engine has no such number, there is no such tile |
| `// TODO: implement`, `// placeholder`, "This section is ready for future implementation" | scope that was not cut honestly | cut it, or build it; never ship the sign |
| "live", "real-time", "12s ago", a spinner on static data | pretending | say what the data is: *one point per assessment* |
| a stat with no unit, no tier, no source | slop | three headline units, a tier badge, a source |
| emoji section headers, "🚀 Next Steps", "✅ Done" tables | a doc written to look finished | write what the system does; status goes in commit messages |
| `+47% conversion`, "trusted by 50,000 teams", a testimonial with a stock photo | fabricated proof | real numbers with provenance, or nothing |
| enthusiastic README prose about the team's "journey" | filler | the problem, the approach, how to run it |
| ten `useState` where a form object would do | state added one bug at a time | one `form` object, one `set` |
| a `metadata JSON` column on an engine table | a schema nobody designed | mirror `schema.py`; JSON only for open-ended dicts (`fuel`, `evidence`) |

None of these is proof of anything on its own; several together are. The
fix is the same either way.

---

## 4. Process — ten hours, three people

**Branch per person, integrate every two hours.** `krushna/backend`,
`viraj/wiring`, `neel/state`. At each checkpoint in `PLAN.md`, everyone
rebases on `main`, runs the checks below, merges. A branch that misses two
checkpoints is abandoned and its work re-applied in small pieces — it is
faster than resolving a six-hour conflict.

**One owner per file per block.** The tables in `FRONTEND-WIRING.md` § 2.2
and `PLAN.md` say who. Need a change in someone else's file? Message them
with the exact edit. They apply it. Two people in one file inside two hours
is the only way this repo has lost work so far.

**Stage by path, never `git add -A`.** Three people write to this tree and
one of them is usually mid-edit in `web/`. `git add app/src backend docs`
and read `git diff --cached --stat` before every commit. (The 0-byte
`footer-art.webp` that got committed once is why this line exists.)

**Before every push:**

```bash
cd app && npx tsc -b                                   # zero errors; noUnusedLocals is a hard failure
cd engine && ../.venv/bin/python -m pytest -q          # 202 passed
.venv/bin/python -m pytest backend/tests -q            # once backend/ exists
grep -rn 'import { assessment' app/src/components app/src/routes   # empty after Block 1
```

**Commit messages say why.** The subject is what changed; the body is why it
was wrong before and what you rejected. The repo already reads this way —
`git log` is the design record.

**No force-push to `main`. No rewriting shared history. No `--no-verify`.**

**Do not "fix" a teammate's doc by adding a second one.** Two truths in
`docs/` is how integration breaks. Fix the sentence in place and say so in
the commit. (`backend_decision.md` and `backend_roadmap.md` carry a banner
for this reason; `BACKEND.md` is the contract.)

---

## 5. API and database conventions

Adopted from the FastAPI best-practices collection where it fits five
routers; the per-domain package layout it recommends is for a much bigger
app and is not used.

- **Routes are `async def`.** Sub-millisecond SQLite calls are made inline;
  the engine call is wrapped in `run_in_threadpool` so it never blocks the
  loop. Nothing calls `time.sleep`.
- **Validation is the schema.** `schema.Node` is the request body. FastAPI
  runs pydantic; pydantic runs the same validator the engine runs. No second
  schema, no hand-written checks in routers.
- **Routers do not hold SQL or engine calls.** A router is a signature, one
  function call, and a return.
- **SQLite:** `journal_mode = WAL`, `busy_timeout = 5000`, `foreign_keys =
  ON`, explicit `BEGIN IMMEDIATE` around multi-statement writes, one
  connection, one process, `--workers 1`. Every one of these is a
  "database is locked" that will not happen during the demo.
- **Naming:** `snake_case`, singular tables, `_at` for timestamps, `_json`
  for JSON-encoded columns, `<x>_value/_unit/_tier/_source` for a `Measured`.
- **`camelCase` on the wire** because the client's `Assessment` type already
  is; the repo layer converts once.
- **Errors:** `{"detail": "<a sentence>"}`. HTTP codes mean what they mean:
  `422` the body failed the schema, `404` no such thing, `409` cannot delete
  because something references it.

---

## 6. Data honesty, restated for a backend

The rules did not change when a network appeared between the engine and the
screen; they got easier to break.

- A **snapshot** is the engine's output for one facility state. Its `trigger`
  says what caused it. `replay` is a trigger. Nothing on screen may show a
  replayed point without the word.
- A **draft** (from bill OCR, from voice) is not data until an operator
  confirms it. The model's confidence is stored; the tier is `T3` until a
  document backs the figure.
- A **binding** has a verdict. `unreferenced` is a verdict. A citation that
  was not verified against the passage is not stored.
- The **client** may format, sort, filter, bucket and window. It may not
  add, scale, interpolate or invent. `seriesFor()` holding one figure across
  a window was the closest this repo came to that line; it is replaced in
  Block 3.

---

## 7. Demo day

From the live-demo checklist, adapted:

- **Seed realistic data.** The fixture facility, one assessment, the action
  plan seeded. The first screen is never empty.
- **Two rehearsed paths.** (a) Edit `HOLD-01` load factor in one tab, watch
  the other. (b) Run the replay, watch the trend fill. Time both.
- **One judge-driven input.** "Add a device" — hand them the form. If the
  validator rejects a partial rating, that is the product working; say so.
- **Nothing on the assess path touches the network.** Hotspot tested. Model
  calls (Block 5 only) are cached by prompt hash.
- **Pre-warm.** Backend up, one assessment run, browser open, before you are
  called. Cold starts eat the three minutes.
- **A 60-second recording** of path (a) at `docs/media/demo.mp4`. If it is
  used, say it is a recording.
- **When something breaks:** one technical sentence about what broke, then
  continue on the other path. Composure scores; pretending does not.

---

## Sources

Practitioner sources, read for this document. Reddit is not among them —
reddit.com blocks Anthropic's crawler, so no thread could be fetched and
none is cited; the equivalent discussions were read on dev.to and GitHub.

- [zhanymkanov/fastapi-best-practices](https://github.com/zhanymkanov/fastapi-best-practices) — async routes vs blocking I/O, "excessively use Pydantic", DB naming. § 5 above.
- [fastapi/full-stack-fastapi-template](https://github.com/fastapi/full-stack-fastapi-template) — the reference layout; read, not copied.
- [sysid/sse-starlette](https://github.com/sysid/sse-starlette) — `EventSourceResponse`, ping, disconnect detection.
- Bert Hubert — [*SQLITE_BUSY despite a timeout*](https://berthub.eu/articles/posts/a-brief-post-on-sqlite3-database-locked-despite-timeout/) — why `BEGIN IMMEDIATE`. § 5.
- [react.dev — `useSyncExternalStore`](https://react.dev/reference/react/useSyncExternalStore) — the store contract in `FRONTEND-WIRING.md` § 2.
- Pranjul Rathour — [*The hackathon demo that works live: a technical checklist*](https://dev.to/pranjulrathour/the-hackathon-demo-that-works-live-a-technical-checklist-4k1) — § 7.
- Google — [*Code Review Developer Guide*](https://google.github.io/eng-practices/review/) — small changes, one thing per CL, the reviewer's standard.
- Gao et al. — [ALCE, arXiv:2305.14627](https://arxiv.org/abs/2305.14627); Asai et al. — [Self-RAG, arXiv:2310.11511](https://arxiv.org/abs/2310.11511) — the verification discipline in `EVIDENCE.md`.
- Anthropic — the *hallmark* skill's honest-copy rule (no invented metrics, no re-drawn chrome, no italic headers) — § 3, applied to code and docs as well as pages.
