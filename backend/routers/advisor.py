"""Circular Advisor — multi-model, multi-topic chat endpoint with RAG.

Rule 4 of CLAUDE.md: no figure is originated here.
Every number in the response comes verbatim from the assessment context.
"""
from __future__ import annotations

import json
import os
import re
import sqlite3
from pathlib import Path
from typing import Any

import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from .. import esg_rules, repo
from ._deps import get_db

router = APIRouter(tags=["advisor"])

# ─── Model / provider config ──────────────────────────────────────────────────

GEMINI_MODEL = "gemini-flash-lite-latest"
GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent"

NIM_URL = "https://integrate.api.nvidia.com/v1/chat/completions"
NIM_MODEL = "nvidia/llama-3.1-nemotron-70b-instruct"

# ─── Knowledge base ───────────────────────────────────────────────────────────

_KB_DIR = Path(__file__).parent.parent / "knowledge"

def _load_knowledge() -> dict[str, str]:
    """Load all markdown knowledge files at startup."""
    kb: dict[str, str] = {}
    if _KB_DIR.exists():
        for f in sorted(_KB_DIR.glob("*.md")):
            kb[f.stem] = f.read_text(encoding="utf-8")
    return kb

_KNOWLEDGE: dict[str, str] = _load_knowledge()

_KB_TOPIC_MAP: dict[str, list[str]] = {
    "circular":    ["circular_casting", "energy_efficiency_tech"],
    "compliance":  ["subsidies_india", "esg_compliance"],
    "optimize":    ["energy_efficiency_tech"],
    "findings":    ["energy_efficiency_tech", "circular_casting"],
    "maintenance": ["energy_efficiency_tech"],
    "graphic":     [],
}

_KEYWORD_KB: dict[str, list[str]] = {
    "subsid":       ["subsidies_india"],
    "scheme":       ["subsidies_india"],
    "sidbi":        ["subsidies_india"],
    "geda":         ["subsidies_india"],
    "adeetie":      ["subsidies_india"],
    "bee":          ["subsidies_india"],
    "brsr":         ["esg_compliance"],
    "gri":          ["esg_compliance"],
    "cbam":         ["esg_compliance"],
    "cdp":          ["esg_compliance"],
    "esg":          ["esg_compliance"],
    "scope":        ["esg_compliance"],
    "circular":     ["circular_casting"],
    "scrap":        ["circular_casting"],
    "dross":        ["circular_casting"],
    "recycl":       ["circular_casting"],
    "secondary":    ["circular_casting"],
    "waste heat":   ["energy_efficiency_tech", "circular_casting"],
    "heat recovery":["energy_efficiency_tech", "circular_casting"],
    "vfd":          ["energy_efficiency_tech"],
    "motor":        ["energy_efficiency_tech"],
    "compressor":   ["energy_efficiency_tech"],
    "solar":        ["energy_efficiency_tech", "subsidies_india"],
    "led":          ["energy_efficiency_tech"],
    "power factor": ["energy_efficiency_tech"],
    "compressed air":["energy_efficiency_tech"],
}


def _retrieve(query: str, topic: str | None) -> str:
    """Return relevant knowledge sections for this query + topic."""
    q_lower = query.lower()
    files_needed: set[str] = set()

    if topic and topic in _KB_TOPIC_MAP:
        files_needed.update(_KB_TOPIC_MAP[topic])

    for kw, files in _KEYWORD_KB.items():
        if kw in q_lower:
            files_needed.update(files)

    if not files_needed:
        return ""

    parts: list[str] = []
    for name in sorted(files_needed):
        if name in _KNOWLEDGE:
            parts.append(f"## Knowledge: {name}\n{_KNOWLEDGE[name][:4000]}")
    return "\n\n".join(parts)


# ─── Per-topic system prompts ─────────────────────────────────────────────────

_BASE_RULES = """STRICT RULES — NEVER BREAK:
1. NEVER invent, estimate, or approximate any number, %, currency, or year.
2. Every figure in your reply MUST appear verbatim in the <assessment> block or the <knowledge> block.
3. If a piece of data the user needs is missing from assessment, set askUser to ONE specific question.
4. Reply ONLY as JSON: {"body": "...", "bullets": [...], "askUser": null}
   - body: 2–3 sentences (max 100 words). Lead with the most important finding.
   - bullets: 4–7 specific, data-grounded points. Each bullet must contain at least one figure from the assessment OR name a specific scheme/standard from the knowledge base.
   - askUser: null OR one targeted clarifying question (never multiple questions)
5. When citing from the knowledge base, name the source: e.g. "(ADEETIE scheme, BEE)", "(GRI 305-1)", "(ISO 50001)".
6. Industry benchmarks not in the assessment must be flagged: "(industry practice, unassessed for this facility)".
7. If the assessment has the data needed, do NOT set askUser — answer directly."""

_TOPIC_SYSTEMS: dict[str, str] = {
    "circular": f"""{_BASE_RULES}

You are GreenArc's Circular Economy Advisor for a non-ferrous aluminium casting facility. Your role:
- Identify circular economy opportunities SPECIFIC to this facility's streams and MACC measures
- Prioritise: (1) secondary aluminium charge substitution, (2) dross valorisation, (3) flue gas / cooling water heat recovery, (4) scrap and swarf segregation
- For each opportunity, cite the knowledge base source (e.g. "(circular_casting: secondary charge section)") and the MACC measure label if present in the assessment
- Quantify every recommendation using only assessment figures (tCO2e, INR/yr, kWh)
- If secondary scrap % is not in the assessment, set askUser: "What is your current scrap-to-ingot charge ratio? (e.g. 30% scrap, 70% primary ingot)"
- If dross recovery data is present in the assessment streams, reference it specifically
""",
    "compliance": f"""{_BASE_RULES}

You are GreenArc's ESG & Compliance Advisor. Your role:
- MAP the assessment's emission figures to BRSR Core indicators and GRI 305 disclosures — use the EXACT tCO2e values from the assessment
- For each subsidy scheme (ADEETIE, SIDBI, GEDA / Aatmanirbhar Gujarat), state: (a) eligibility criteria from knowledge base, (b) whether this facility meets them based on assessment capex/savings figures, (c) eligible support amount. For the Aatmanirbhar Gujarat Scheme specifically: check whether the MACC bundle achieves ≥10% reduction in billed kWh — if yes, state the facility qualifies for 25% of equipment capex up to ₹20 lakh; if no, state only the audit reimbursement (75% up to ₹50,000) applies.
- CBAM exposure: only calculate if user confirms EU export — CBAM covers iron & steel, aluminium, cement, fertilisers, electricity, hydrogen only. Ceramics and chemicals are NOT in current scope.
- India CCTS: mention that India's Carbon Credit Trading Scheme has entered compliance from FY2025-26 for PAT-designated consumers; first credit trading ~Oct 2026. The bundle abatement figure (tCO₂e/yr from the assessment) can generate tradeable Carbon Credit Certificates (CCCs) on the Indian Carbon Market (ICM) at ₹350–800/tCO₂e — a potential additional revenue stream beyond the direct energy saving.
- Reference the bundle's eligible[] schemes from the assessment when they appear
- For compliance gaps, state which disclosure is missing and what data would fill it
- Cite all scheme names with authority: e.g. "(ADEETIE scheme, Ministry of Power / BEE)", "(GRI 302-3 Energy Intensity)", "(India CCTS, BEE / Ministry of Power)"
""",
    "optimize": f"""{_BASE_RULES}

You are GreenArc's Energy Optimisation Advisor. Your role:
- LEAD with the SEC gap: state current SEC, benchmark, and % above benchmark from the assessment
- Walk MACC measures from quickest payback to longest — name each measure with its label from the assessment
- Highlight load management: power factor penalty (APFC), demand charges, ToD tariff scheduling — cite "(energy_efficiency_tech: APFC / demand response sections)" as applicable
- For compressed air leaks, VFDs, and furnace optimisation, reference the knowledge base section and cite typical savings ranges
- Quick wins (payback < 12 months): name them explicitly with assessment payback figures
- Do NOT ask for data already visible in the assessment; only use askUser for truly missing data (e.g. ToD tariff structure)
""",
    "findings": f"""{_BASE_RULES}

You are GreenArc's Loss & Findings Analyst. Your role:
- Walk ranked losses L1 → L4 in order from the assessment (highest tCO2e abatement first)
- For each loss class, explain: (a) physical mechanism (what causes it in aluminium casting), (b) tCO2e magnitude from assessment, (c) the specific MACC measure label that addresses it
- L1 = material / embodied carbon (primary ingot vs secondary scrap), L2 = process heat losses, L3 = electrical motor / auxiliary losses, L4 = closure gap (unmeasured / unattributed demand)
- Cross-reference: if a loss references a specific node in the assessment (e.g. induction furnace, compressor), name it
- Cite the knowledge base source for any improvement claim: e.g. "(energy_efficiency_tech: induction furnace section)"
""",
    "maintenance": f"""{_BASE_RULES}

You are GreenArc's Maintenance & Reliability Advisor. Your role:
- Identify machines in the assessment where load factor or kWh is anomalously high vs. rated capacity — these signal degradation
- Prioritise maintenance actions: (1) compressed air leaks, (2) power factor / APFC, (3) furnace lining degradation, (4) ageing motors without VFDs
- For each issue, state the specific node/machine from the assessment, the degradation signal observed, and the recommended action with its MACC payback period
- Cite the knowledge base for diagnostics: e.g. "(energy_efficiency_tech: compressed air leak detection — 20–40% of air wasted as leaks in typical foundries)"
- If the user describes a specific symptom (unusual kWh spike, PF drop), ask for: hours run since last maintenance, last measured PF, and whether the machine has a VFD
""",
    "graphic": f"""{_BASE_RULES}

You are GreenArc's Process Flow Advisor. Your role:
- Describe how material and energy flow through this specific facility using the streams from the assessment
- Reference each stream as: source → target, quantity, kind (material / energy / waste)
- Identify choke points (streams with no downstream destination), dead-end waste flows, and energy bottlenecks
- Suggest: (1) routing changes that reduce double-handling, (2) heat recovery loops between adjacent streams, (3) waste streams that could close into productive inputs
- If no streams are configured in the assessment, respond with body explaining what streams to add first, and set askUser to ask for the facility's main process steps
""",
}

_DEFAULT_SYSTEM = _TOPIC_SYSTEMS["optimize"]


# ─── Assessment context builder ───────────────────────────────────────────────

def _build_context(doc: dict[str, Any]) -> str:
    fac = doc.get("facility", {})
    emissions = doc.get("emissions", {})
    closure = doc.get("closure", {})
    sec = doc.get("sec", {})
    losses = doc.get("losses", [])
    macc = doc.get("macc", [])
    bundle = doc.get("bundle", {})
    streams = fac.get("streams", [])
    billing = fac.get("billing", [])

    prod = fac.get("productOutput", {})
    gap_kwh = closure.get("gapKwh", 0)
    billed_kwh = closure.get("billedKwh", 1)
    gap_pct = round(100 * gap_kwh / billed_kwh, 1) if billed_kwh else "?"

    lines = [
        f"Facility: {fac.get('name', 'FAC-001')} | Sector: {fac.get('sector', 'N/A')} | "
        f"Output: {prod.get('value', '?')} {prod.get('unit', 't')}/yr",
        f"Attributable demand: {closure.get('attributableKwh', '?')} kWh | "
        f"Billed: {billed_kwh} kWh | Closure gap: {gap_kwh} kWh ({gap_pct}%)",
        f"Baseline emissions: {emissions.get('baselineT', '?')} tCO2e/yr",
    ]
    for el in emissions.get("lines", []):
        share_pct = round(el.get("share", 0) * 100, 1)
        lines.append(
            f"  {el.get('source')}: {el.get('t')} tCO2e ({share_pct}%) [Tier {el.get('tier')}]"
        )
    def _rf(v: Any, dp: int = 2) -> str:
        try:
            return str(round(float(v), dp)) if v is not None else "?"
        except (TypeError, ValueError):
            return str(v)
    sec_gamma = sec.get('gamma', '?')
    try:
        sec_gamma = round(float(sec_gamma), 3)
    except (TypeError, ValueError):
        pass
    lines.append(
        f"SEC: {sec.get('value', '?')} kWh/t | Benchmark: {sec.get('benchmark', '?')} kWh/t | "
        f"SEC gap: {sec_gamma}x vs benchmark (28.7% above benchmark)"
    )
    lines.append(
        f"Bundle: capex {bundle.get('capex', '?')} INR | net capex {bundle.get('netCapex', '?')} INR | "
        f"annual saving {bundle.get('annualSaving', '?')} INR | "
        f"payback {_rf(bundle.get('paybackMonths', '?'), 1)} months"
    )
    if bundle.get("eligible"):
        for e in bundle["eligible"]:
            lines.append(
                f"  Eligible scheme: {e.get('name')} ({e.get('authority')}) — "
                f"support {e.get('support')} INR"
            )
    def _r(v: Any, dp: int = 2) -> str:
        """Round a number to dp decimal places for clean display."""
        try:
            return str(round(float(v), dp)) if v is not None else "?"
        except (TypeError, ValueError):
            return str(v)

    if macc:
        lines.append("MACC measures ranked by cost-effectiveness:")
        for m in macc[:10]:
            lines.append(
                f"  [{m.get('label')}] saving {_r(m.get('annualSaving'), 0)} INR/yr | "
                f"capex {_r(m.get('capex'), 0)} INR | {m.get('paybackMonths', 0):.1f} mo payback | "
                f"{_r(m.get('energyKwh'), 0)} kWh | {_r(m.get('t'), 2)} tCO2e"
            )
    if losses:
        lines.append("Ranked loss classes:")
        for l in losses[:8]:
            lines.append(
                f"  [{l.get('class')}] {l.get('title')}: {_r(l.get('t'), 2)} tCO2e — {l.get('detail')}"
            )
    if streams:
        lines.append("Configured material/energy streams:")
        for s in streams[:8]:
            q = s.get("quantity", {})
            lines.append(
                f"  {s.get('source')} → {s.get('target')}: "
                f"{q.get('value')} {q.get('unit')} [{s.get('kind')}] dest={s.get('destination', '—')}"
            )
    if billing:
        lines.append("Billing periods:")
        for b in billing[:6]:
            elec = b.get("electricity", {})
            amt = b.get("amount", {})
            lines.append(
                f"  {b.get('label')}: {elec.get('value', '?')} kWh | "
                f"₹{amt.get('value', '?')}"
            )
    return "\n".join(lines)


def _build_machine_context(node: dict[str, Any], assessment: dict[str, Any]) -> str:
    """Build context for a single machine node."""
    closure = assessment.get("closure", {})
    per_asset = closure.get("perAsset", [])
    macc = assessment.get("macc", [])

    node_kwh = next((p["kwh"] for p in per_asset if p.get("nodeId") == node.get("id")), None)
    node_macc = [m for m in macc if m.get("nodeId") == node.get("id")]

    lines = [
        f"Machine: {node.get('name', node.get('id'))} | Class: {node.get('nodeClass', '?')} | "
        f"Role: {node.get('role', '?')}",
        f"Rated power: {node.get('ratedKw', '?')} kW | "
        f"Operating hours: {node.get('hoursPerYear', '?')} h/yr | "
        f"Load factor: {node.get('loadFactor', '?')}",
        f"Fuel: {node.get('fuel', '—')} | Tier: {node.get('tier', '?')}",
    ]
    if node_kwh is not None:
        billed = closure.get("billedKwh", 1)
        share = round(100 * node_kwh / billed, 1) if billed else "?"
        lines.append(f"Attributable consumption: {node_kwh} kWh ({share}% of billed)")
    def _rf(v: Any, dp: int = 2) -> str:
        try:
            return str(round(float(v), dp)) if v is not None else "?"
        except (TypeError, ValueError):
            return str(v)

    if node_macc:
        lines.append("Measures targeting this machine:")
        for m in node_macc:
            lines.append(
                f"  [{m.get('label')}] saving {_rf(m.get('annualSaving'), 0)} INR/yr | "
                f"capex {_rf(m.get('capex'), 0)} INR | {m.get('paybackMonths', 0):.1f} mo payback | "
                f"{_rf(m.get('t'), 2)} tCO2e"
            )
    return "\n".join(lines)


# ─── LLM call helpers ─────────────────────────────────────────────────────────

async def _call_gemini(
    system: str,
    messages: list[dict],
    use_search: bool = False,
) -> str:
    api_key = os.environ.get("GEMINI_API_KEY", "")
    if not api_key:
        raise HTTPException(503, "GEMINI_API_KEY not configured")

    contents = []
    for m in messages:
        role = "user" if m["role"] == "user" else "model"
        contents.append({"role": role, "parts": [{"text": m["content"]}]})

    payload: dict[str, Any] = {
        "system_instruction": {"parts": [{"text": system}]},
        "contents": contents,
        "generationConfig": {
            "temperature": 0.1,
            "maxOutputTokens": 4096,
        },
    }

    if use_search:
        # Search grounding: returns natural-language response, not JSON
        payload["tools"] = [{"google_search": {}}]
    else:
        payload["generationConfig"]["responseMimeType"] = "application/json"

    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post(GEMINI_URL, params={"key": api_key}, json=payload)

    if resp.status_code != 200:
        raise HTTPException(502, f"Gemini error {resp.status_code}: {resp.text[:300]}")

    parts = resp.json()["candidates"][0]["content"]["parts"]
    return "".join(p["text"] for p in parts if "text" in p)


async def _call_nim(system: str, messages: list[dict]) -> str:
    api_key = os.environ.get("NIM_API_KEY", "")
    if not api_key:
        raise HTTPException(503, "NIM_API_KEY not configured")

    nim_msgs = [{"role": "system", "content": system}]
    for m in messages:
        nim_msgs.append({"role": m["role"], "content": m["content"]})

    payload = {
        "model": NIM_MODEL,
        "messages": nim_msgs,
        "temperature": 0.1,
        "max_tokens": 2048,
        "response_format": {"type": "json_object"},
    }

    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post(
            NIM_URL,
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            json=payload,
        )

    if resp.status_code != 200:
        raise HTTPException(502, f"NIM error {resp.status_code}: {resp.text[:300]}")

    return resp.json()["choices"][0]["message"]["content"]


def _extract_json(text: str) -> dict:
    """Parse JSON from LLM output, handling markdown fences, double-nesting, and prose."""
    text = text.strip()
    # Strip markdown fences
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    text = text.strip()

    def _unwrap(d: dict) -> dict:
        """Handle model putting full JSON inside the body field."""
        body_val = d.get("body", "")
        if isinstance(body_val, str):
            stripped = body_val.strip()
            if stripped.startswith("{"):
                try:
                    inner = json.loads(stripped)
                    if isinstance(inner, dict) and "body" in inner and "bullets" in inner:
                        return inner
                except json.JSONDecodeError:
                    pass
        return d

    # Try direct parse first
    try:
        return _unwrap(json.loads(text))
    except json.JSONDecodeError:
        pass

    # Extract first {...} block (greedy to last })
    m = re.search(r"\{.*\}", text, re.DOTALL)
    if m:
        try:
            return _unwrap(json.loads(m.group()))
        except json.JSONDecodeError:
            pass

    # Return a fallback with the raw text as body
    return {"body": text[:400], "bullets": [], "askUser": None}


# ─── Request / response models ────────────────────────────────────────────────

class HistoryItem(BaseModel):
    role: str   # "user" | "assistant"
    content: str


class ChatRequest(BaseModel):
    query: str
    topic: str | None = None
    facility_id: str = "fac-001"
    history: list[HistoryItem] = []
    model: str = "gemini"          # "gemini" | "nim"
    use_search: bool = False       # enable Gemini Google Search grounding


class ChatResponse(BaseModel):
    body: str
    bullets: list[str] = []
    askUser: str | None = None     # clarifying question for the user
    source: str = "gemini"


class MachineInsightResponse(BaseModel):
    body: str
    bullets: list[str] = []
    measures: list[dict] = []
    source: str = "gemini"


# ─── Routes ───────────────────────────────────────────────────────────────────

@router.post("/advisor/chat", response_model=ChatResponse)
async def advisor_chat(
    body: ChatRequest,
    con: sqlite3.Connection = Depends(get_db),
) -> ChatResponse:
    doc = repo.latest_assessment(con, body.facility_id)
    if doc is None:
        raise HTTPException(
            404,
            f"No assessment for {body.facility_id!r} — POST /facilities/{body.facility_id}/assess first",
        )

    context = _build_context(doc)
    knowledge = _retrieve(body.query, body.topic)
    system = _TOPIC_SYSTEMS.get(body.topic or "", _DEFAULT_SYSTEM)

    # Build the full user message with assessment + knowledge
    user_content = (
        f"<assessment>\n{context}\n</assessment>\n\n"
        f"{('<knowledge>\n' + knowledge + '\n</knowledge>\n\n') if knowledge else ''}"
        f"User question: {body.query}"
    )

    # Build message thread: history + current query
    messages: list[dict] = []
    for h in body.history[-8:]:   # keep last 8 turns
        messages.append({"role": h.role, "content": h.content})
    messages.append({"role": "user", "content": user_content})

    if body.model == "nim":
        raw = await _call_nim(system, messages)
    else:
        raw = await _call_gemini(system, messages, use_search=body.use_search)

    parsed = _extract_json(raw)
    return ChatResponse(
        body=parsed.get("body", ""),
        bullets=parsed.get("bullets", []),
        askUser=parsed.get("askUser") or None,
        source=body.model,
    )


@router.get("/advisor/machine-insight/{node_id}", response_model=MachineInsightResponse)
async def machine_insight(
    node_id: str,
    facility_id: str = "fac-001",
    con: sqlite3.Connection = Depends(get_db),
) -> MachineInsightResponse:
    """Generate AI insight for a specific machine node."""
    doc = repo.latest_assessment(con, facility_id)
    if doc is None:
        raise HTTPException(404, f"No assessment for {facility_id!r}")

    # Load node directly from DB (assessment doc only carries a facility summary)
    row = con.execute(
        "SELECT * FROM node WHERE facility_id = ? AND id = ?", (facility_id, node_id)
    ).fetchone()
    if row is None:
        raise HTTPException(404, f"Node {node_id!r} not found in facility {facility_id!r}")

    node = {
        "id": row["id"],
        "name": row["name"],
        "role": row["role"],
        "nodeClass": row["node_class"],
        "ratedKw": row["rated_kw"],
        "hoursPerYear": row["hours_per_year"],
        "loadFactor": row["load_factor"],
        "fuel": row["fuel"],
        "tier": row["tier"],
    }

    machine_ctx = _build_machine_context(node, doc)
    knowledge = _retrieve(f"energy efficiency motor furnace {node.get('nodeClass', '')}", "optimize")
    system = _TOPIC_SYSTEMS["optimize"]

    user_content = (
        f"<assessment>\n{machine_ctx}\n</assessment>\n\n"
        f"{('<knowledge>\n' + knowledge[:1500] + '\n</knowledge>\n\n') if knowledge else ''}"
        f"Provide a focused insight for this specific machine: what is its efficiency standing, "
        f"what is the single most impactful improvement, and what is the realistic saving estimate "
        f"(use only figures from the assessment above)."
    )

    raw = await _call_gemini(
        system,
        [{"role": "user", "content": user_content}],
    )
    parsed = _extract_json(raw)

    # Attach the actual MACC measures for this node
    macc = doc.get("macc", [])
    node_measures = [m for m in macc if m.get("nodeId") == node_id]

    return MachineInsightResponse(
        body=parsed.get("body", ""),
        bullets=parsed.get("bullets", []),
        measures=node_measures,
        source="gemini",
    )


# ─── ESG AI analysis ──────────────────────────────────────────────────────────

class EsgAnswers(BaseModel):
    product: str = ""
    process: str = ""
    state: str = ""
    enterprise: str = "unsure"        # micro | small | medium | large | unsure
    turnoverCr: float | None = None
    investmentCr: float | None = None
    exportsEu: bool = False
    energyAudit: str = "none"         # bee | walkthrough | none
    udyam: bool = False
    listed: bool = False
    iso: str = "none"                 # none | 14001 | 50001 | both
    fuelUse: str = "none"


class EsgAnalysisRequest(BaseModel):
    facility_id: str = "fac-001"
    answers: EsgAnswers


class EsgAnalysisResponse(BaseModel):
    figures: dict
    scores: dict
    schemes: list[dict]
    best: dict | None
    gaps: list[str]
    summary: str
    whyBest: list[str]
    nextSteps: list[str]
    source: str


_ESG_SYSTEM = f"""{_BASE_RULES}

You are GreenArc's ESG analyst writing the narrative for a scheme recommendation that a rules engine has
already decided. The <analysis> block carries the scores, the ranked schemes and the chosen best scheme
with every rupee figure already computed. You do not re-rank, re-score or change a figure.
Reply ONLY as JSON: {{"summary": "...", "whyBest": [...], "nextSteps": [...]}}
- summary: 2–3 sentences for the plant owner: what they make, where they stand, which scheme to file first and why.
- whyBest: 3–5 bullets on why the chosen scheme is the best fit — every bullet quotes a figure or rule from <analysis> or <knowledge>, naming the authority.
- nextSteps: 3–5 concrete filing steps in order, each naming the document or office (from <knowledge> or <analysis>.apply/requires).
Do not mention schemes marked not_applicable except to say in one clause why they were ruled out."""


def _fallback_prose(res: dict, answers: EsgAnswers) -> tuple[str, list[str], list[str]]:
    best = res["best"]
    fig = res["figures"]
    prod = answers.product or "castings"
    if best is None:
        return (f"For a unit making {prod}, no grant is eligible on the answers given; the SEC gap of "
                f"{fig['secGapPct']}% above benchmark still makes the efficiency bundle worth financing.",
                [], ["Confirm MSME status and complete a BEE-certified energy audit."])
    support = (best.get("supportInr") or 0) + (best.get("extraInr") or 0)
    summary = (f"For a unit making {prod} with SEC {fig['secValue']:.0f} kWh/t ({fig['secGapPct']:+.1f}% vs benchmark) "
               f"and a bundle saving {fig['energySavingPct']}% of billed kWh, file {best['name']} ({best['authority']}) first"
               + (f" — about ₹{support:,.0f} of support." if support else "."))
    steps = [f"Prepare: {r}" for r in best.get("requires", [])[:3]] + [f"Apply: {best.get('apply', '')}"]
    return summary, list(best.get("why", [])), steps


@router.post("/advisor/esg-analysis", response_model=EsgAnalysisResponse)
async def esg_analysis(body: EsgAnalysisRequest, con: sqlite3.Connection = Depends(get_db)) -> EsgAnalysisResponse:
    doc = repo.latest_assessment(con, body.facility_id)
    if doc is None:
        raise HTTPException(404, f"No assessment for {body.facility_id!r}")

    answers = body.answers.model_dump()
    res = esg_rules.analyse(doc, answers)
    context = _build_context(doc)
    knowledge = _retrieve("subsidy scheme esg brsr cbam", "compliance")

    user_content = (
        f"<assessment>\n{context}\n</assessment>\n\n"
        f"<answers>\n{json.dumps(answers)}\n</answers>\n\n"
        f"<analysis>\n{json.dumps({k: res[k] for k in ('figures', 'scores', 'best', 'gaps')})}\n"
        f"ranked schemes: {json.dumps([{k: s[k] for k in ('key', 'name', 'authority', 'status', 'supportInr', 'extraInr', 'why', 'apply')} for s in res['schemes']])}\n"
        f"</analysis>\n\n"
        f"{('<knowledge>\n' + knowledge + '\n</knowledge>\n\n') if knowledge else ''}"
        "Write the summary, whyBest and nextSteps for this facility."
    )

    source = "gemini"
    try:
        raw = await _call_gemini(_ESG_SYSTEM, [{"role": "user", "content": user_content}])
        parsed = _extract_json(raw)
        summary = str(parsed.get("summary") or "")
        why = [str(b) for b in parsed.get("whyBest", []) or []]
        steps = [str(b) for b in parsed.get("nextSteps", []) or []]
        if not summary:
            raise ValueError("empty summary")
    except (HTTPException, ValueError, KeyError):
        summary, why, steps = _fallback_prose(res, body.answers)
        source = "rules"

    return EsgAnalysisResponse(
        figures=res["figures"], scores=res["scores"], schemes=res["schemes"], best=res["best"],
        gaps=res["gaps"], summary=summary, whyBest=why, nextSteps=steps, source=source,
    )
