/**
 * Scripted advisor replies. Every figure and citation is copied from the
 * assessment — the composer never originates a number.
 */
import { current, fmtInr, fmtInt, fmtPct, fmtT, type Assessment } from "./assessment";
import { figuresFor } from "./figures";
import { unitsFromAssessment, type PlantUnit } from "./plant";

export type Topic = "graphic" | "maintenance" | "findings" | "optimize" | "circular" | "compliance";

export const TOPICS: {
  id: Topic;
  title: string;
  label: string;
  blurb: string;
  prompt: string;
}[] = [
  {
    id: "graphic",
    title: "Machine Analysis",
    label: "Machine Analysis",
    blurb: "Pick a machine to get an AI-powered analysis of its energy standing, efficiency gap, and top improvement.",
    prompt: "Walk me through the machines in this facility — which ones have the highest energy impact and what are the top improvement opportunities?",
  },
  {
    id: "maintenance",
    title: "Maintenance Priorities",
    label: "Maintenance Priorities",
    blurb: "Identify equipment showing degradation signals in the assessment and prioritise by energy impact.",
    prompt: "Based on the assessment, which machines show signs of degradation or inefficiency, and what maintenance actions would have the highest energy impact?",
  },
  {
    id: "findings",
    title: "Ranked Findings",
    label: "Ranked Findings",
    blurb: "Walk through ranked loss classes, explain the physics behind each, and map to MACC measures.",
    prompt: "Walk me through the ranked findings from the assessment. For each loss class, explain what is causing it and which MACC measure addresses it.",
  },
  {
    id: "optimize",
    title: "Operational Optimization",
    label: "Operational Optimization",
    blurb: "Bundle energy savings, SEC gap vs benchmark, quick wins vs capex plays — from the assessment.",
    prompt: "What is the full picture of operational optimisation opportunities? Start with the SEC gap vs benchmark, then walk through the MACC bundle from quickest payback to longest.",
  },
  {
    id: "circular",
    title: "Circular Interventions",
    label: "Circular Interventions",
    blurb: "Secondary material recovery, waste loop closures, and circular economy opportunities specific to this facility.",
    prompt: "What are the most impactful circular economy interventions for this facility? Focus on secondary aluminium charge, dross recovery, heat recovery from exhaust, and any stream-specific opportunities.",
  },
  {
    id: "compliance",
    title: "Compliance & Subsidies",
    label: "Compliance & Subsidies",
    blurb: "ESG disclosures (BRSR, GRI 305, CBAM), and subsidy scheme eligibility from the assessment figures.",
    prompt: "Assess our ESG compliance status: map assessment figures to BRSR Core indicators and GRI 305 disclosures, identify CBAM exposure if we export to the EU, and list which specific subsidy schemes (ADEETIE, SIDBI, GEDA) this facility is eligible for with the amounts.",
  },
];

export function unitPickerText() {
  return "Which unit should I open against the plant register?";
}

export function graphicFor(unit: PlantUnit, a: Assessment = current()): { body: string; bullets: string[] } {
  const measures = a.macc.filter((m) => m.nodeId === unit.id);
  const bullets = [
    `Demand: ${unit.kwhDisplay} (${unit.tier})`,
    `Share of attributable: ${unit.share}`,
    `Status: ${unit.status}`,
    `Type: ${unit.type}`,
  ];
  if (measures.length) {
    measures.forEach((m) => {
      bullets.push(`${m.label}: ${fmtInr(m.annualSaving)} / yr, ${fmtInt(m.energyKwh)} kWh (${m.tier})`);
    });
  } else {
    bullets.push("No MACC measure is attached to this node.");
  }
  return {
    body: `Here is the register graphic for ${unit.label} (${unit.name}). Figures are the annual assessment, not live telemetry.`,
    bullets,
  };
}

export function maintenanceFor(unit?: PlantUnit, a: Assessment = current()): { body: string; bullets: string[] } {
  const rows = unit
    ? a.macc.filter((m) => m.nodeId === unit.id)
    : a.macc.filter((m) => m.paysForItself);
  if (!rows.length) {
    return {
      body: unit
        ? `The assessment does not attach a paying measure to ${unit.label}.`
        : "No paying measure is on the MACC.",
      bullets: [],
    };
  }
  return {
    body: unit
      ? `Maintenance measures on ${unit.label}, copied from the MACC.`
      : "Measures that pay for themselves, ranked as the engine returned them.",
    bullets: rows.map(
      (m) =>
        `${m.label} · ${fmtInr(m.annualSaving)} / yr · capex ${fmtInr(m.capex)} · ${m.paybackMonths.toFixed(1)} mo · ${m.relation}`,
    ),
  };
}

export function findingsText(a: Assessment = current()): { body: string; bullets: string[] } {
  return {
    body: "Ranked findings from the a. There is no failure-probability field in the engine, so none is shown.",
    bullets: a.losses.map(
      (l) => `${l.class} ${l.title} · ${fmtT(l.t)} tCO₂e · ${l.detail}`,
    ),
  };
}

export function optimizeText(a: Assessment = current()): { body: string; bullets: string[] } {
  const { explainedShare, secFigures, topMeasure } = figuresFor(a);
  return {
    body: `The bundle recovers ${explainedShare.energySaved} (${explainedShare.energySaving} of billed) and ${explainedShare.abatement}. Top measure: ${topMeasure.label}.`,
    bullets: [
      `Explained share of the bill: ${explainedShare.current}% now, ${explainedShare.afterBundle}% after the bundle.`,
      `SEC ${secFigures.display} vs cluster ${secFigures.benchmarkDisplay} kWh/t (${secFigures.gamma} above).`,
      `Annual saving ${explainedShare.annualSaving} at ${fmtPct(a.bundle.energySavingFraction)} energy.`,
      `Payback ${Math.round(a.bundle.paybackMonths)} months · capex ${fmtInr(a.bundle.capex)}.`,
      ...explainedShare.measures.map((m) => m.label),
    ],
  };
}

export function replyToPrompt(text: string, units: PlantUnit[], a: Assessment = current()): {
  body: string;
  bullets?: string[];
  pickUnits?: boolean;
  graphic?: PlantUnit;
} {
  const q = text.toLowerCase();
  const hit = units.find(
    (u) => q.includes(u.label.toLowerCase()) || q.includes(u.name.toLowerCase()),
  );

  if (hit && (q.includes("graphic") || q.includes("status") || q.includes("overview") || q === hit.label.toLowerCase())) {
    const g = graphicFor(hit, a);
    return { body: g.body, bullets: g.bullets, graphic: hit };
  }
  if (q.includes("finding") || q.includes("loss") || q.includes("fail")) return findingsText(a);
  if (q.includes("optimize") || q.includes("bundle") || q.includes("payback")) return optimizeText(a);
  if (q.includes("maintain") || q.includes("macc") || q.includes("measure") || q.includes("leak") || q.includes("vsd") || q.includes("insulat")) {
    return maintenanceFor(hit, a);
  }
  if (q.includes("sec") || q.includes("benchmark")) {
    return {
      body: `Facility SEC is ${fmtInt(a.sec.value)} kWh/t against a cluster benchmark of ${fmtInt(a.sec.benchmark ?? 0)} (${fmtPct(a.sec.gamma)} above). Citation: ${a.sec.citation ?? "unreferenced"}.`,
      bullets: [`Recoverable ${fmtInt(a.sec.recoverableKwh)} kWh if the gap closes.`],
    };
  }
  if (q.includes("gap") || q.includes("closure") || q.includes("unattribut")) {
    const l = a.losses.find((x) => x.class === "L4");
    return { body: l?.detail ?? "Closure gap is on the a.", bullets: [`Gap ${fmtInt(a.closure.gapKwh)} kWh · ${fmtInr(a.closure.gapCostInr)} at tariff.`] };
  }
  if (q.includes("aluminium") || q.includes("scrap") || q.includes("ingot") || q.includes("material")) {
    const m = a.macc.find((x) => x.key === "secondary_aluminium");
    const l = a.losses.find((x) => x.class === "L1");
    return {
      body: l?.detail ?? "",
      bullets: m ? [`${m.label}: ${fmtT(m.t)} tCO₂e · ${fmtInr(m.annualSaving)} / yr · ${m.relation}`] : [],
    };
  }
  if (hit) {
    const g = graphicFor(hit, a);
    return { body: g.body, bullets: g.bullets, graphic: hit };
  }
  return {
    body: "I can only compose around the assessment: pick a unit, a ranked finding, a MACC measure, or the bundle. I will not invent a figure.",
    pickUnits: true,
  };
}

export { unitsFromAssessment };
