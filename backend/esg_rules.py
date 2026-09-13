"""Deterministic ESG scoring and scheme ranking. No I/O, no model.

Every figure here is either read from the assessment document (engine
output) or follows a rule written down in knowledge/subsidies_india.md or
knowledge/esg_compliance.md, and each item says which. The language model
that runs after this only composes sentences around what this returns
(CLAUDE.md rule 4).
"""
from __future__ import annotations

from typing import Any

KWH_PER_TOE = 11_630.0            # 1 toe = 10^7 kcal; BEE convention
PAT_THRESHOLD_TOE = 7_500.0       # subsidies_india.md § 2 (aluminium)
MSME_INVEST_CR = 50.0             # subsidies_india.md "How to determine eligibility" 1
MSME_TURNOVER_CR = 250.0
CBAM_GOODS = ("aluminium", "aluminum", "steel", "iron", "cement", "fertiliser", "fertilizer", "hydrogen")
CCC_INR_PER_T = (350, 800)        # esg_compliance.md, India CCTS


def _f(v: Any, default: float = 0.0) -> float:
    try:
        return float(v)
    except (TypeError, ValueError):
        return default


def is_msme(answers: dict) -> bool | None:
    """True/False from the enterprise band or the two thresholds; None if unknown."""
    band = (answers.get("enterprise") or "unsure").lower()
    if band in ("micro", "small", "medium"):
        return True
    if band == "large":
        return False
    inv, turn = answers.get("investmentCr"), answers.get("turnoverCr")
    if inv is not None and turn is not None:
        return _f(inv) < MSME_INVEST_CR and _f(turn) < MSME_TURNOVER_CR
    return None


def is_gujarat(answers: dict) -> bool:
    return "gujarat" in (answers.get("state") or "").lower()


def cbam_good(answers: dict, doc: dict) -> bool:
    text = f"{answers.get('product', '')} {doc.get('facility', {}).get('sector', '')}".lower()
    return any(g in text for g in CBAM_GOODS)


# ---------------------------------------------------------------- figures

def figures(doc: dict) -> dict:
    fac = doc.get("facility", {})
    closure, sec, em, bundle = doc.get("closure", {}), doc.get("sec", {}), doc.get("emissions", {}), doc.get("bundle", {})
    out_t = _f(fac.get("productOutput", {}).get("value"))
    billed = _f(closure.get("billedKwh"))
    elec = next((l for l in em.get("lines", []) if "electric" in str(l.get("source", "")).lower()), None)
    base_t = _f(em.get("baselineT"))
    return {
        "facilityName": fac.get("name", ""),
        "sector": fac.get("sector", ""),
        "district": fac.get("district", ""),
        "outputT": out_t,
        "billedKwh": billed,
        "energyToe": round(billed / KWH_PER_TOE, 1),
        "baselineT": round(base_t, 1),
        "scope2T": round(_f(elec.get("t")), 1) if elec else None,
        "intensityTPerT": round(base_t / out_t, 2) if out_t else None,
        "secValue": _f(sec.get("value")),
        "secBenchmark": _f(sec.get("benchmark")),
        "secGapPct": round(_f(sec.get("gamma")) * 100, 1),
        "capex": _f(bundle.get("capex")),
        "annualSaving": _f(bundle.get("annualSaving")),
        "paybackMonths": round(_f(bundle.get("paybackMonths")), 1),
        "energySavingPct": round(_f(bundle.get("energySavingFraction")) * 100, 1),
        "abatementT": round(_f(bundle.get("abatementT")), 1),
        "billingPeriods": len(fac.get("billing", []) or []),
    }


# ---------------------------------------------------------------- scores

def _disclosures(doc: dict) -> list[dict]:
    """Mirror of the ESG panel's checklist so the score matches the screen."""
    em, sec, fac = doc.get("emissions", {}), doc.get("sec", {}), doc.get("facility", {})
    lines = em.get("lines", [])
    scope2 = any("electric" in str(l.get("source", "")).lower() for l in lines)
    scope1 = any("electric" not in str(l.get("source", "")).lower() for l in lines)
    has_sec = sec.get("value") is not None
    has_out = bool(_f(fac.get("productOutput", {}).get("value")))
    has_bench = sec.get("benchmark") is not None
    return [
        {"code": "S1", "ok": scope1}, {"code": "S2", "ok": scope2}, {"code": "EI", "ok": has_sec},
        {"code": "GI", "ok": has_out}, {"code": "EC", "ok": has_sec and has_bench},
        {"code": "G1", "ok": scope1}, {"code": "G2", "ok": scope2}, {"code": "G4", "ok": has_out},
    ]


def scores(doc: dict, answers: dict, fig: dict) -> dict:
    disc = _disclosures(doc)
    passed = sum(1 for d in disc if d["ok"])
    disclosure = round(100 * passed / len(disc))

    gap = fig["secGapPct"]
    energy = 100 if gap <= 0 else max(0, round(100 - gap * 1.5))

    audit = (answers.get("energyAudit") or "none").lower()
    iso = (answers.get("iso") or "none").lower()
    gov_pts, gov_basis = 0, []
    if audit == "bee":
        gov_pts += 35; gov_basis.append("BEE-certified energy audit on file")
    elif audit == "walkthrough":
        gov_pts += 15; gov_basis.append("Walk-through audit only (GEDA scheme, not BEE-certified)")
    else:
        gov_basis.append("No energy audit yet")
    if iso in ("14001", "both"):
        gov_pts += 20; gov_basis.append("ISO 14001 environmental management system")
    if iso in ("50001", "both"):
        gov_pts += 25; gov_basis.append("ISO 50001 — BEE treats it as equivalent to a BEE audit for ADEETIE (esg_compliance.md § 7)")
    if answers.get("udyam"):
        gov_pts += 10; gov_basis.append("Udyam MSME registration")
    if answers.get("listed"):
        gov_pts += 10; gov_basis.append("SEBI-listed — BRSR Principle 6 disclosure applies")
    governance = min(100, gov_pts)

    ready_pts, ready_basis = 0, []
    if audit == "bee": ready_pts += 30; ready_basis.append("audit report ✓")
    elif audit == "walkthrough": ready_pts += 12; ready_basis.append("walk-through audit (upgrade to BEE-certified)")
    if answers.get("udyam"): ready_pts += 20; ready_basis.append("Udyam certificate ✓")
    if fig["billingPeriods"] >= 4: ready_pts += 20; ready_basis.append(f"{fig['billingPeriods']} billing periods on file")
    if fig["capex"] > 0: ready_pts += 15; ready_basis.append("MACC bundle gives a DPR skeleton")
    if fig["energySavingPct"] >= 10: ready_pts += 15; ready_basis.append(f"bundle saves {fig['energySavingPct']}% of billed kWh (≥10% rule)")
    readiness = min(100, ready_pts)

    overall = round(0.3 * disclosure + 0.3 * energy + 0.2 * governance + 0.2 * readiness)
    return {
        "overall": overall,
        "pillars": [
            {"key": "disclosure", "label": "Disclosure readiness", "score": disclosure,
             "basis": [f"{passed} of {len(disc)} BRSR / GRI 305 checks met from the assessment"]},
            {"key": "energy", "label": "Energy performance", "score": energy,
             "basis": [f"SEC {fig['secValue']:.0f} vs {fig['secBenchmark']:.0f} kWh/t benchmark ({gap:+.1f}%)"]},
            {"key": "governance", "label": "Governance & systems", "score": governance, "basis": gov_basis},
            {"key": "readiness", "label": "Scheme application readiness", "score": readiness,
             "basis": ready_basis or ["Nothing on the application checklist yet"]},
        ],
    }


# ---------------------------------------------------------------- schemes

def _engine_scheme(doc: dict, key: str) -> dict | None:
    for e in doc.get("bundle", {}).get("eligible", []) or []:
        if e.get("key") == key:
            return e
    return None


def rank_schemes(doc: dict, answers: dict, fig: dict) -> list[dict]:
    msme = is_msme(answers)
    guj = is_gujarat(answers)
    audit = (answers.get("energyAudit") or "none").lower()
    iso = (answers.get("iso") or "none").lower()
    audited = audit == "bee" or iso in ("50001", "both")
    capex = fig["capex"]
    out: list[dict] = []

    # 1. Aatmanirbhar Gujarat (engine computes the 25 % / ₹20 L support)
    g = _engine_scheme(doc, "gujarat_aatmanirbhar")
    if g:
        if not guj:
            status, why = "not_applicable", ["Facility is not in Gujarat — state scheme does not apply"]
        elif msme is False:
            status, why = "not_applicable", ["MSME-only scheme; a large unit should look at GEDA's general 25–35% certified-equipment subsidy instead (subsidies_india.md § 4)"]
        elif fig["energySavingPct"] < 10:
            status, why = "review", [f"Bundle saves {fig['energySavingPct']}% of billed kWh — the 25% equipment subsidy needs ≥10%; only the audit reimbursement applies"]
        else:
            status = "eligible" if audited else "likely"
            why = [f"Bundle saves {fig['energySavingPct']}% of billed kWh — clears the ≥10% rule",
                   f"25% of equipment capex on ₹{capex:,.0f} = ₹{_f(g.get('support')):,.0f} (cap ₹20 lakh)",
                   "Plus 75% of the audit cost reimbursed, up to ₹50,000"]
            if not audited:
                why.append("Needs an energy audit by an approved consultant before DIC will accept the file")
        out.append({"key": "gujarat_aatmanirbhar", "name": "Aatmanirbhar Gujarat — energy & water saving assistance",
                    "authority": g.get("authority", "Industries & Mines Dept, Govt of Gujarat"), "type": "grant",
                    "status": status, "supportInr": _f(g.get("support")) if status in ("eligible", "likely") else None,
                    "extraInr": 50_000 if status in ("eligible", "likely") else None,
                    "supportText": "25% of recommended equipment cost, up to ₹20 lakh; 75% of audit cost up to ₹50,000",
                    "window": "5 Oct 2022 – 4 Oct 2027", "why": why, "requires": g.get("requires", []),
                    "apply": "District Industries Centre (DIC) with the audit report and proof of ≥10% saving",
                    "source": "engine bundle.eligible + subsidies_india.md § 4"})

    # 2. ADEETIE — concessional loan with interest subvention, not a grant.
    # engine macc.py: support = 75 % of project cost (min ₹10 L, cap ₹15 Cr); subvention 5 % micro/small, 3 % medium.
    a = _engine_scheme(doc, "adeetie")
    if a:
        loan = _f(a.get("support"))
        band = (answers.get("enterprise") or "unsure").lower()
        rate = 0.05 if band in ("micro", "small", "unsure") else 0.03
        subvention = round(loan * rate)
        status = "eligible" if audited else "likely"
        if loan <= 0:
            status = "review"
        why = [f"Loan quantum 75% of bundle capex ₹{capex:,.0f} = ₹{loan:,.0f} (engine figure)",
               f"Interest subvention {rate*100:.0f}% on that loan ≈ ₹{subvention:,.0f} a year while it runs",
               "Bundle measures (VSD, insulation, heat recovery) are on the ADEETIE technology list"]
        if not audited:
            why.append("Needs an investment-grade (BEE-certified) energy audit and a lender-ready DPR")
        out.append({"key": "adeetie", "name": "ADEETIE", "authority": a.get("authority", "Ministry of Power / BEE"),
                    "type": "loan", "status": status, "supportInr": subvention if status != "review" else None, "extraInr": None,
                    "supportText": f"Concessional loan for 75% of project cost (₹{loan:,.0f}) with {rate*100:.0f}% interest subvention — ≈ ₹{subvention:,.0f}/yr",
                    "window": "Open (BEE, 2025 onwards)", "why": why, "requires": a.get("requires", []),
                    "apply": "DPR via BEE-empanelled auditor → BEE approval → loan through a partner bank/SIDBI",
                    "source": "engine bundle.eligible (macc.py) + subsidies_india.md § 1"})

    # 3. SIDBI 4E / Green finance (debt)
    s = _engine_scheme(doc, "sidbi_4e")
    if s:
        ok = (msme is not False) and fig["paybackMonths"] < 60
        out.append({"key": "sidbi", "name": "SIDBI Green / End-to-End Energy Efficiency", "authority": s.get("authority", "SIDBI"),
                    "type": "loan", "status": "eligible" if ok else "review", "supportInr": None, "extraInr": None,
                    "supportText": "Concessional term loan ~6.5–8% p.a., up to ₹2 crore for EE projects",
                    "window": "Open", "why": [f"Payback {fig['paybackMonths']} months — well inside the < 5-year rule"] if ok else
                             ["Requires MSME status and payback under 5 years"],
                    "requires": s.get("requires", []), "apply": "SIDBI branch with audit report, DPR, projected savings and 12 months of bills",
                    "source": "engine bundle.eligible + subsidies_india.md § 3"})

    # 4. CLCSS / TUFS — 15 % of institutional credit, max ₹15 L
    if msme is not False:
        clcss = min(round(0.15 * capex), 1_500_000)
        out.append({"key": "clcss", "name": "CLCSS / MSME Technology Upgradation", "authority": "Ministry of MSME / SIDBI",
                    "type": "grant", "status": "likely", "supportInr": clcss, "extraInr": None,
                    "supportText": "15% credit-linked capital subsidy on institutional credit, max ₹15 lakh",
                    "window": "Open", "why": [f"15% of ₹{capex:,.0f} bundle capex = ₹{clcss:,.0f} if financed through a bank/SIDBI",
                                              "Furnace upgrades and heat exchangers are listed eligible capex"],
                    "requires": ["Institutional credit for the plant & machinery", "Udyam registration"],
                    "apply": "Through the lending bank under CLCSS", "source": "subsidies_india.md § 6"})

    # 5. PAT — threshold test on the bill
    toe = fig["energyToe"]
    out.append({"key": "pat", "name": "PAT / CCTS designated-consumer obligation", "authority": "BEE / Ministry of Power",
                "type": "compliance", "status": "not_applicable" if toe < PAT_THRESHOLD_TOE else "compliance",
                "supportInr": None, "extraInr": None,
                "supportText": "ESCert / CCC trading for Designated Consumers above 7,500 toe/yr",
                "window": "Compliance from FY 2025-26", "why": [f"Billed {fig['billedKwh']:,.0f} kWh ≈ {toe} toe/yr vs the 7,500 toe threshold"],
                "requires": [], "apply": "—", "source": "subsidies_india.md § 2, esg_compliance.md CCTS"})

    # 6. ICM voluntary credits on the bundle abatement
    lo, hi = CCC_INR_PER_T
    ab = fig["abatementT"]
    out.append({"key": "icm", "name": "Indian Carbon Market — voluntary CCCs", "authority": "BEE / ICM",
                "type": "market", "status": "opportunity", "supportInr": None, "extraInr": None,
                "supportText": f"₹{lo}–{hi} per tCO₂e on verified reductions; first trading ~Oct 2026",
                "window": "From 2026", "why": [f"Bundle abatement {ab:,.1f} tCO₂e/yr × ₹{lo}–{hi} = ₹{ab*lo:,.0f}–{ab*hi:,.0f}/yr potential"],
                "requires": ["Third-party verification of the reductions"], "apply": "Via ICM registry once the voluntary window opens",
                "source": "esg_compliance.md India CCTS"})

    # 7. CBAM exposure
    if answers.get("exportsEu"):
        if cbam_good(answers, doc):
            out.append({"key": "cbam", "name": "EU CBAM declaration", "authority": "European Commission", "type": "compliance",
                        "status": "compliance", "supportInr": None, "extraInr": None,
                        "supportText": "Importer pays for embedded carbon above the EU ETS price from Jan 2026",
                        "window": "Financial obligation from Jan 2026",
                        "why": [f"Embedded Scope 1+2 intensity {fig['intensityTPerT']} tCO₂e per t output from the assessment",
                                "India has no national carbon price, so the full CBAM applies (esg_compliance.md § 3)"],
                        "requires": ["Per-shipment bill of material", "Energy records by process step", "Third-party verification"],
                        "apply": "Supply verified embedded-emission data to the EU importer", "source": "esg_compliance.md § 3"})
        else:
            out.append({"key": "cbam", "name": "EU CBAM", "authority": "European Commission", "type": "compliance",
                        "status": "not_applicable", "supportInr": None, "extraInr": None,
                        "supportText": "Covers iron & steel, aluminium, cement, fertiliser, electricity, hydrogen only",
                        "window": "—", "why": ["Product is outside the current CBAM goods list"], "requires": [], "apply": "—",
                        "source": "esg_compliance.md § 3"})

    # 8. Discom PF incentive — PF is not in the assessment, so this is a question, not a figure
    out.append({"key": "discom_pf", "name": "Discom power-factor rebate", "authority": "State discom (e.g. PGVCL / UGVCL)",
                "type": "incentive", "status": "review", "supportInr": None, "extraInr": None,
                "supportText": "Monthly PF bonus credit when PF > 0.95; off-peak load-shifting incentives",
                "window": "Open", "why": ["Power factor is not in the assessment — check the last bill's PF line"],
                "requires": ["Measured power factor"], "apply": "Automatic on the bill once PF > 0.95", "source": "subsidies_india.md § 7"})

    order = {"eligible": 0, "likely": 1, "opportunity": 2, "compliance": 3, "review": 4, "not_applicable": 5}
    out.sort(key=lambda x: (order[x["status"]], -(_f(x.get("supportInr")) + _f(x.get("extraInr")))))
    return out


def best_scheme(schemes: list[dict], answers: dict) -> dict | None:
    grants = [s for s in schemes if s["type"] == "grant" and s["status"] in ("eligible", "likely")]
    if not grants:
        loans = [s for s in schemes if s["type"] == "loan" and s["status"] == "eligible"]
        return loans[0] if loans else None
    # Highest cash first; a state scheme wins a tie because the DIC route is shorter.
    grants.sort(key=lambda s: (-(_f(s.get("supportInr")) + _f(s.get("extraInr"))), 0 if s["key"] == "gujarat_aatmanirbhar" else 1))
    return grants[0]


def analyse(doc: dict, answers: dict) -> dict:
    fig = figures(doc)
    sc = scores(doc, answers, fig)
    schemes = rank_schemes(doc, answers, fig)
    best = best_scheme(schemes, answers)
    gaps: list[str] = []
    audit = (answers.get("energyAudit") or "none").lower()
    if audit != "bee":
        gaps.append("No BEE-certified energy audit — it gates ADEETIE and the Gujarat DIC file")
    if not answers.get("udyam") and is_msme(answers) is not False:
        gaps.append("Udyam registration missing from the application checklist")
    if is_msme(answers) is None:
        gaps.append("MSME status unknown — investment (< ₹50 Cr) and turnover (< ₹250 Cr) decide it")
    if fig["scope2T"] is None:
        gaps.append("No Scope 2 electricity line in the assessment")
    if answers.get("exportsEu") and cbam_good(answers, doc):
        gaps.append("CBAM needs per-shipment embedded-emission records with third-party verification")
    return {"figures": fig, "scores": sc, "schemes": schemes, "best": best, "gaps": gaps,
            "msme": is_msme(answers), "gujarat": is_gujarat(answers)}
