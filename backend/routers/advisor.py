"""Circular Advisor — Gemini-backed chat endpoint.

Rule 4 of CLAUDE.md applies: no figure is originated here.
Every number in the response comes verbatim from the assessment
context that is injected into the system prompt.
"""
from __future__ import annotations

import json
import os
import sqlite3
from typing import Any

import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from .. import repo
from ._deps import get_db

router = APIRouter(tags=["advisor"])

GEMINI_MODEL = "gemini-2.0-flash"
GEMINI_URL = (
    f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent"
)

SYSTEM = """You are the GreenArc Circular Advisor for an industrial facility.
You MUST follow these rules:
- NEVER invent or approximate a number, percentage, currency, or year.
- EVERY figure in your reply must appear verbatim in the <assessment> block below.
- If the user asks for something not in the assessment, say "I don't have that in the current assessment."
- Replies are structured: one short body paragraph (≤ 40 words), then up to 6 bullet points.
- Reply as JSON: {"body": "...", "bullets": ["...", ...]}
- Bullets for circular interventions may reference standard industry practices (alternative materials, recycling routes) WITHOUT fabricating numbers — label them "industry practice, not assessed" when doing so.
- For compliance topics (ESG, CBAM, BRSR, subsidies), cite only what is derivable from the assessment figures below.
"""


def _build_context(doc: dict[str, Any]) -> str:
    fac = doc.get("facility", {})
    emissions = doc.get("emissions", {})
    closure = doc.get("closure", {})
    sec = doc.get("sec", {})
    losses = doc.get("losses", [])
    macc = doc.get("macc", [])
    bundle = doc.get("bundle", {})
    streams = fac.get("streams", [])

    prod = fac.get("productOutput", {})
    gap_kwh = closure.get("gapKwh", 0)
    billed_kwh = closure.get("billedKwh", 1)
    gap_pct = round(100 * gap_kwh / billed_kwh, 1) if billed_kwh else "?"

    lines = [
        f"Facility: {fac.get('name', 'FAC-001')} | Sector: {fac.get('sector', 'N/A')} | Output: {prod.get('value', '?')} {prod.get('unit', 't')}/yr",
        f"Attributable demand: {closure.get('attributableKwh', '?')} kWh | Billed: {billed_kwh} kWh | Closure gap: {gap_kwh} kWh ({gap_pct}%)",
        f"Baseline emissions: {emissions.get('baselineT', '?')} tCO2e/yr",
    ]
    for el in emissions.get("lines", []):
        share_pct = round(el.get("share", 0) * 100, 1)
        lines.append(f"  - {el.get('source')}: {el.get('t')} tCO2e ({share_pct}%) [Tier {el.get('tier')}]")
    lines.append(
        f"SEC: {sec.get('value', '?')} kWh/t | Benchmark: {sec.get('benchmark', '?')} kWh/t | SEC ratio: {sec.get('gamma', '?')}x"
    )
    lines.append(
        f"Bundle: capex {bundle.get('capex', '?')} INR | net capex {bundle.get('netCapex', '?')} INR | "
        f"annual saving {bundle.get('annualSaving', '?')} INR | payback {bundle.get('paybackMonths', '?')} months"
    )
    if bundle.get("eligible"):
        for e in bundle["eligible"]:
            lines.append(f"  Eligible scheme: {e.get('name')} ({e.get('authority')}) — support {e.get('support')} INR")
    if macc:
        lines.append("MACC measures (top 8 by cost of abatement):")
        for m in macc[:8]:
            lines.append(
                f"  - {m.get('label')}: saving {m.get('annualSaving')} INR/yr, capex {m.get('capex')} INR, "
                f"{m.get('paybackMonths', 0):.1f} mo payback, {m.get('energyKwh')} kWh, {m.get('t')} tCO2e"
            )
    if losses:
        lines.append("Ranked losses (by abatement potential):")
        for l in losses[:6]:
            lines.append(f"  - {l.get('class')} {l.get('title')}: {l.get('t')} tCO2e | {l.get('detail')}")
    if streams:
        lines.append("Material/energy streams:")
        for s in streams[:6]:
            q = s.get("quantity", {})
            lines.append(f"  - {s.get('source')} → {s.get('target')}: {q.get('value')} {q.get('unit')} [{s.get('kind')}] dest={s.get('destination', 'unset')}")
    return "\n".join(lines)


CIRCULAR_CONTEXT = """
Circular economy interventions (industry practice, not assessed unless shown above):
- Steel/aluminium scrap substitution: up to 30-40% virgin material can typically be displaced (industry benchmark) — actual ceiling depends on product spec.
- Slag valorisation: GGBS or road-base aggregate; diverts from landfill.
- Heat recovery from exhaust/cooling: typical ORC or HRSG systems recover 10-20% of waste heat (industry benchmark).
- Induction furnace scrap optimisation: sorting improves yield and reduces re-melts.
- Packaging return loops: bulk raw material in reusable IBC/hoppers cuts inbound packaging waste.
- Recycled coolant / lubricant circuits: centrifuge + filtration extends fluid life 4-6x (industry benchmark).
- Zero-liquid-discharge (ZLD) for process water: closes the water loop.
"""

COMPLIANCE_CONTEXT = """
Compliance reference (apply to figures in the assessment above):
- BRSR (SEBI Business Responsibility & Sustainability Report): disclose Scope 1+2 emissions, energy intensity, waste volumes.
- GRI 305: Emissions disclosure — Scope 1 (fuel combustion), Scope 2 (grid electricity). Align with assessment emissions lines.
- CBAM (EU Carbon Border Adjustment Mechanism): applies if goods are exported to EU; declaration uses direct + indirect emissions per tonne of product.
- ADEETIE scheme (BEE/MNRE): energy efficiency capital grants for SMEs; requires PAT-equivalent baseline assessment.
- SIDBI Green Finance: concessional loans for energy efficiency capex; uses payback and emission reduction as criteria.
- GEDA (Gujarat Energy Development Agency) scheme: state subsidy on solar/efficiency capex for Gujarat facilities.
- GHG Protocol Scope 3: upstream raw material emissions; relevant where material-origin losses appear in ranked findings.
"""


class ChatRequest(BaseModel):
    query: str
    topic: str | None = None
    facility_id: str = "fac-001"


class ChatResponse(BaseModel):
    body: str
    bullets: list[str] = []
    source: str = "gemini"


@router.post("/advisor/chat", response_model=ChatResponse)
async def advisor_chat(body: ChatRequest, con: sqlite3.Connection = Depends(get_db)) -> ChatResponse:
    api_key = os.environ.get("GEMINI_API_KEY", "")
    if not api_key:
        raise HTTPException(503, "GEMINI_API_KEY not configured")

    doc = repo.latest_assessment(con, body.facility_id)
    if doc is None:
        raise HTTPException(404, f"No assessment for {body.facility_id!r} — POST /facilities/{body.facility_id}/assess first")

    context = _build_context(doc)
    extra = ""
    q_lower = body.query.lower()
    if any(w in q_lower for w in ["circular", "material", "waste", "recycl", "alternative", "stream", "loop"]):
        extra += CIRCULAR_CONTEXT
    if any(w in q_lower for w in ["esg", "cbam", "brsr", "gri", "compliance", "scheme", "subsid", "adeetie", "sidbi", "geda", "audit", "report"]):
        extra += COMPLIANCE_CONTEXT

    user_msg = (
        f"<assessment>\n{context}\n</assessment>\n"
        f"{extra}\n"
        f"User question: {body.query}"
    )

    payload = {
        "system_instruction": {"parts": [{"text": SYSTEM}]},
        "contents": [{"role": "user", "parts": [{"text": user_msg}]}],
        "generationConfig": {
            "responseMimeType": "application/json",
            "temperature": 0.1,
            "maxOutputTokens": 512,
        },
    }

    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(
            GEMINI_URL,
            params={"key": api_key},
            json=payload,
        )

    if resp.status_code != 200:
        raise HTTPException(502, f"Gemini error {resp.status_code}: {resp.text[:200]}")

    try:
        text = resp.json()["candidates"][0]["content"]["parts"][0]["text"]
        parsed = json.loads(text)
        return ChatResponse(body=parsed.get("body", ""), bullets=parsed.get("bullets", []))
    except Exception as exc:
        raise HTTPException(502, f"Failed to parse Gemini response: {exc}") from exc
