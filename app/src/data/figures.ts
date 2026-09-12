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
 * Three figures were hardcoded in the UI and wrong, which is why this module
 * exists rather than a set of inline reads:
 *
 *   "CBAM Exposure  ₹14.5M"   there is no CBAM field in the engine at all.
 *                             The nearest real number is bundle.capex,
 *                             ₹14,85,000 — so the tile was a capex figure
 *                             mis-scaled by 100x and relabelled.
 *   "Free Abatement ₹2.8M"    bundle.annualSaving is ₹24,35,092. All five
 *                             MACC measures do carry a negative MAC, so the
 *                             label was right and only the value was wrong.
 *   "Leak Score     82/100"   no such field. losses[].score is 0..1
 *                             (0.615 / 0.402 / 0.19) and is a ranking weight,
 *                             not a health index. A UI must not invent the
 *                             formula that would turn it into one.
 *
 * CBAM genuinely applies here — aluminium is in scope, unlike ceramics or
 * textiles — but it needs an export share and a certificate price the engine
 * does not model yet. That is an engine feature, not a label change, so no
 * tile claims it.
 */
import { assessment, fmtInr, fmtInt, fmtPct, fmtT, type Tier } from "./assessment";

const { closure, sec, emissions, losses, bundle, facility } = assessment;

export interface Figure {
  /** Formatted for display, Indian grouping and lakh/crore. */
  value: string;
  unit?: string;
  /** Weakest tier this figure depends on. */
  tier: Tier;
  /** What it is, in one line, for a subtitle or tooltip. */
  note?: string;
}

/** The four headline tiles. tCO₂e, rupees, and a percentage against a bill. */
export const kpi = {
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
export const secFigures = {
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
export const balance = {
  billed: fmtInt(closure.billedKwh),
  attributable: fmtInt(closure.attributableKwh),
  gap: fmtInt(closure.gapKwh),
  rho: fmtPct(closure.rho),
  isMaterial: closure.isMaterial,
  tier: closure.tier,
  perAsset: closure.perAsset.map((a) => ({
    name: a.name,
    kwh: a.kwh,
    display: fmtInt(a.kwh),
    tier: a.tier,
  })),
};

/**
 * The loss profile. Three rings, one per ranked finding, sized by abatement.
 *
 * Order is the engine's ranking — magnitude 0.50, benchmark gap 0.20,
 * recoverability 0.20, actionability 0.10 — not a sort by size.
 */
export const lossProfile = {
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
export const scheme = bundle.eligible[0]
  ? {
      name: bundle.eligible[0].name,
      authority: bundle.eligible[0].authority,
      support: fmtInr(bundle.eligible[0].support),
      requires: bundle.eligible[0].requires,
      tier: bundle.tier,
    }
  : null;

/**
 * The single biggest measure, for the advisor slot. Chosen by abatement, and
 * it is a material substitution rather than an efficiency retrofit — which is
 * the point the footprint split makes: 92% of the footprint is material.
 */
export const topMeasure = (() => {
  const m = assessment.macc.reduce((a, b) => (b.t > a.t ? b : a));
  return {
    label: m.label,
    abatement: `${fmtT(m.t)} tCO₂e/yr`,
    saving: fmtInr(m.annualSaving),
    capex: fmtInr(m.capex),
    payback: `${m.paybackMonths.toFixed(1)} months`,
    paysForItself: m.mac < 0,
    relation: m.relation,
    tier: m.tier,
  };
})();

/** Qualifications on the bundle. Rendered verbatim, never summarised away. */
export const warnings = bundle.warnings;

export const context = {
  facility: facility.name,
  district: facility.district,
  billedPeriod: `${fmtInt(closure.billedKwh)} kWh`,
  output: `${facility.productOutput.value} ${facility.productOutput.unit}`,
  contractDemand: `${facility.contractDemandKva} kVA`,
};

/**
 * Figures for the Figma Performance Analyze / Optimize panes.
 *
 * The kit labels a 0–100 bar "Health Score". That field does not exist in
 * the engine — see the leak-score note above. What we do have is the share
 * of billed kWh the asset register explains, and the same share after the
 * MACC bundle's recovered energy is credited. Those are closure ratios,
 * not a compressor health index.
 */
export const explainedShare = {
  current: Math.round((closure.attributableKwh / closure.billedKwh) * 100),
  afterBundle: Math.round(
    Math.min(
      1,
      (closure.attributableKwh + bundle.energySavedKwh) / closure.billedKwh,
    ) * 100,
  ),
  energySaving: fmtPct(bundle.energySavingFraction),
  abatement: `${fmtT(bundle.abatementT)} tCO₂e`,
  energySaved: `${fmtInt(bundle.energySavedKwh)} kWh`,
  annualSaving: fmtInr(bundle.annualSaving),
  output: `${facility.productOutput.value} ${facility.productOutput.unit}`,
  measures: assessment.macc.slice(0, 3).map((m) => ({
    key: m.key,
    label: m.label,
    detail: m.relation,
  })),
};

export type AnalyzeTab = "cycle" | "runtime" | "performance";
