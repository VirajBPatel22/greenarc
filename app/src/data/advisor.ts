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
  blurb: string;
  prompt: string;
}[] = [
  {
    id: "graphic",
    title: "Machine Graphic Overview",
    blurb: "Current demand, share of attributable, and status of a selected unit from the plant register.",
    prompt: "Show the machine graphic for a unit.",
  },
  {
    id: "maintenance",
    title: "Maintenance Recommendations",
    blurb: "MACC measures that pay for themselves, with capex, saving, and the relation the engine used.",
    prompt: "What maintenance measures does the assessment recommend?",
  },
  {
    id: "findings",
    title: "Ranked Findings",
    blurb: "The engine does not forecast failure. These are the ranked losses from the assessment.",
    prompt: "Show the ranked findings.",
  },
  {
    id: "optimize",
    title: "Operational Optimization",
    blurb: "Bundle energy saved, abatement, and payback — the figures the action plan is built from.",
    prompt: "How should we optimize operations from the bundle?",
  },
  {
    id: "circular",
    title: "Circular Interventions",
    blurb: "Alternative materials, recycling routes, and waste loop closures specific to this facility's stream profile.",
    prompt: "What circular economy interventions apply to this facility — alternative materials, recycling loops, and waste stream closures?",
  },
  {
    id: "compliance",
    title: "Compliance & Subsidies",
    blurb: "ESG (BRSR, GRI 305), CBAM exposure, and scheme eligibility — ADEETIE, SIDBI, GEDA — derived from the assessment.",
    prompt: "Show ESG compliance status, CBAM exposure, and subsidy scheme eligibility for this facility based on the assessment data.",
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
