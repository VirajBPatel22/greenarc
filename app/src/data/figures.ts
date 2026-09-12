/**
 * Every display figure on the dashboard, derived from engine output.
 *
 * One place, so a screen never types a number. `design.md` and `CLAUDE.md`
 * carry the two rules this file exists to enforce:
 *
 *   - No generative or presentational component originates a number.
 *   - Every reported quantity carries a provenance tier, and a result
 *     inherits the weakest tier it depends on.
 *
 * Three figures were once hardcoded in the UI and wrong, which is why this
 * module exists rather than a set of inline reads:
 *
 *   "CBAM Exposure  ₹14.5M"   there is no CBAM field in the engine at all.
 *   "Free Abatement ₹2.8M"    bundle.annualSaving is ₹24,35,092.
 *   "Leak Score     82/100"   no such field. losses[].score is a ranking
 *                             weight, not a health index.
 *
 * Everything here is a function of an assessment. `figuresFor()` defaults to
 * the one in the store; `useFigures()` subscribes a component to it.
 */
import { useMemo } from "react";

import { useAssessment } from "@/api/assessment";

import {
  current, fmtInr, fmtInt, fmtPct, fmtT, type Assessment, type Tier,
} from "./assessment";

export interface Figure {
  /** Formatted for display, Indian grouping and lakh/crore. */
  value: string;
  unit?: string;
  /** Weakest tier this figure depends on. */
  tier: Tier;
  /** What it is, in one line, for a subtitle or tooltip. */
  note?: string;
}

export type AnalyzeTab = "cycle" | "runtime" | "performance";

export function figuresFor(a: Assessment = current()) {
  const { closure, sec, emissions, losses, bundle, facility } = a;

  /** The four headline tiles. tCO₂e, rupees, and a percentage against a bill. */
  const kpi = {
    emissions: {
      value: fmtT(emissions.baselineT),
      unit: "tCO₂e/yr",
      tier: emissions.lines[0].tier,
      note: `${fmtPct(emissions.lines[0].share, 0)} from ${emissions.lines[0].source.toLowerCase()}`,
    },
    /** Gross capital for the whole bundle, before any scheme support. */
    capital: {
      value: fmtInr(bundle.capex),
      unit: "capex",
      tier: bundle.tier,
      note: `${fmtInr(bundle.netCapex)} net of scheme support`,
    },
    /** Measures that pay for themselves — every MACC entry here has mac < 0. */
    freeAbatement: {
      value: fmtInr(bundle.annualSaving),
      unit: "/ yr",
      tier: bundle.tier,
      note: `${bundle.keys.length} measures, ${Math.round(bundle.paybackMonths)} month payback`,
    },
    closureGap: {
      value: fmtPct(closure.rho),
      unit: `(${fmtInt(closure.gapKwh)} kWh)`,
      tier: closure.tier,
      note: `${fmtInr(closure.gapCostInr)} a year at the facility tariff`,
    },
  } satisfies Record<string, Figure>;

  /** Specific energy against the cluster benchmark. */
  const secFigures = {
    value: sec.value,
    benchmark: sec.benchmark ?? 0,
    bestObserved: sec.bestObserved ?? 0,
    unit: sec.unit,
    tier: sec.tier,
    gamma: fmtPct(sec.gamma),
    display: fmtInt(sec.value),
    benchmarkDisplay: fmtInt(sec.benchmark ?? 0),
    recoverable: `${fmtInt(sec.recoverableKwh)} kWh`,
  };

  /** The energy balance: what the asset list explains, and what it does not. */
  const balance = {
    billed: fmtInt(closure.billedKwh),
    billedKwh: closure.billedKwh,
    attributable: fmtInt(closure.attributableKwh),
    attributableKwh: closure.attributableKwh,
    gap: fmtInt(closure.gapKwh),
    gapKwh: closure.gapKwh,
    rho: fmtPct(closure.rho),
    isMaterial: closure.isMaterial,
    tier: closure.tier,
    perAsset: closure.perAsset.map((x) => ({
      nodeId: x.nodeId,
      name: x.name,
      kwh: x.kwh,
      display: fmtInt(x.kwh),
      tier: x.tier,
    })),
  };

  /**
   * The loss profile. One ring per ranked finding, sized by abatement.
   * Order is the engine's ranking, not a sort by size.
   */
  const lossProfile = {
    total: fmtT(emissions.baselineT),
    totalUnit: "tCO₂e/yr",
    rings: losses.map((l) => ({
      id: l.id,
      label: l.class,
      title: l.title,
      detail: l.detail,
      t: l.t,
      display: fmtT(l.t),
      share: l.t / emissions.baselineT,
      tier: l.tier,
    })),
  };

  /** Scheme support, with the conditions rather than just the headline. */
  const scheme = bundle.eligible[0]
    ? {
        name: bundle.eligible[0].name,
        authority: bundle.eligible[0].authority,
        support: fmtInr(bundle.eligible[0].support),
        requires: bundle.eligible[0].requires,
        tier: bundle.tier,
      }
    : null;

  /** The single biggest measure by abatement, for the advisor slot. */
  const top = a.macc.reduce((x, y) => (y.t > x.t ? y : x));
  const topMeasure = {
    label: top.label,
    abatement: `${fmtT(top.t)} tCO₂e/yr`,
    saving: fmtInr(top.annualSaving),
    capex: fmtInr(top.capex),
    payback: `${top.paybackMonths.toFixed(1)} months`,
    paysForItself: top.mac < 0,
    relation: top.relation,
    tier: top.tier,
  };

  const context = {
    facility: facility.name,
    district: facility.district,
    billedPeriod: `${fmtInt(closure.billedKwh)} kWh`,
    output: `${facility.productOutput.value} ${facility.productOutput.unit}`,
    contractDemand: `${facility.contractDemandKva} kVA`,
  };

  /**
   * The kit labelled a 0–100 bar "Health Score"; that field does not exist.
   * What we do have is the share of billed kWh the asset register explains,
   * and the same share after the bundle's recovered energy is credited.
   */
  const explainedShare = {
    current: Math.round((closure.attributableKwh / closure.billedKwh) * 100),
    afterBundle: Math.round(
      Math.min(1, (closure.attributableKwh + bundle.energySavedKwh) / closure.billedKwh) * 100,
    ),
    energySaving: fmtPct(bundle.energySavingFraction),
    abatement: `${fmtT(bundle.abatementT)} tCO₂e`,
    energySaved: `${fmtInt(bundle.energySavedKwh)} kWh`,
    annualSaving: fmtInr(bundle.annualSaving),
    output: `${facility.productOutput.value} ${facility.productOutput.unit}`,
    measures: a.macc.slice(0, 3).map((m) => ({ key: m.key, label: m.label, detail: m.relation })),
  };

  return {
    kpi, secFigures, balance, lossProfile, scheme, topMeasure, context, explainedShare,
    /** Qualifications on the bundle. Rendered verbatim, never summarised away. */
    warnings: bundle.warnings,
  };
}

export type Figures = ReturnType<typeof figuresFor>;

/** Subscribe a component to the live assessment and derive its figures once per snapshot. */
export function useFigures(): Figures {
  const a = useAssessment();
  return useMemo(() => figuresFor(a), [a]);
}
