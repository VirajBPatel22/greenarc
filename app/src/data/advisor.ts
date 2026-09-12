/**
 * Scripted advisor replies. Every figure and citation is copied from the
 * assessment — the composer never originates a number.
 */
import { assessment, fmtInr, fmtInt, fmtPct, fmtT } from "./assessment";
import { explainedShare, secFigures, topMeasure } from "./figures";
import { unitsFromAssessment, type PlantUnit } from "./plant";

export type Topic = "graphic" | "maintenance" | "findings" | "optimize";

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
];

export function unitPickerText() {
  return "Which unit should I open against the plant register?";
}

export function graphicFor(unit: PlantUnit): { body: string; bullets: string[] } {
  const measures = assessment.macc.filter((m) => m.nodeId === unit.id);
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

export function maintenanceFor(unit?: PlantUnit): { body: string; bullets: string[] } {
  const rows = unit
    ? assessment.macc.filter((m) => m.nodeId === unit.id)
    : assessment.macc.filter((m) => m.paysForItself);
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

export function findingsText(): { body: string; bullets: string[] } {
  return {
    body: "Ranked findings from the assessment. There is no failure-probability field in the engine, so none is shown.",
    bullets: assessment.losses.map(
      (l) => `${l.class} ${l.title} · ${fmtT(l.t)} tCO₂e · ${l.detail}`,
    ),
  };
}

export function optimizeText(): { body: string; bullets: string[] } {
  return {
    body: `The bundle recovers ${explainedShare.energySaved} (${explainedShare.energySaving} of billed) and ${explainedShare.abatement}. Top measure: ${topMeasure.label}.`,
    bullets: [
      `Explained share of the bill: ${explainedShare.current}% now, ${explainedShare.afterBundle}% after the bundle.`,
      `SEC ${secFigures.display} vs cluster ${secFigures.benchmarkDisplay} kWh/t (${secFigures.gamma} above).`,
      `Annual saving ${explainedShare.annualSaving} at ${fmtPct(assessment.bundle.energySavingFraction)} energy.`,
      `Payback ${Math.round(assessment.bundle.paybackMonths)} months · capex ${fmtInr(assessment.bundle.capex)}.`,
      ...explainedShare.measures.map((m) => m.label),
    ],
  };
}

export function replyToPrompt(text: string, units: PlantUnit[]): {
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
    const g = graphicFor(hit);
    return { body: g.body, bullets: g.bullets, graphic: hit };
  }
  if (q.includes("finding") || q.includes("loss") || q.includes("fail")) return findingsText();
  if (q.includes("optimize") || q.includes("bundle") || q.includes("payback")) return optimizeText();
  if (q.includes("maintain") || q.includes("macc") || q.includes("measure") || q.includes("leak") || q.includes("vsd") || q.includes("insulat")) {
    return maintenanceFor(hit);
  }
  if (q.includes("sec") || q.includes("benchmark")) {
    return {
      body: `Facility SEC is ${fmtInt(assessment.sec.value)} kWh/t against a cluster benchmark of ${fmtInt(assessment.sec.benchmark ?? 0)} (${fmtPct(assessment.sec.gamma)} above). Citation: ${assessment.sec.citation ?? "unreferenced"}.`,
      bullets: [`Recoverable ${fmtInt(assessment.sec.recoverableKwh)} kWh if the gap closes.`],
    };
  }
  if (q.includes("gap") || q.includes("closure") || q.includes("unattribut")) {
    const l = assessment.losses.find((x) => x.class === "L4");
    return { body: l?.detail ?? "Closure gap is on the assessment.", bullets: [`Gap ${fmtInt(assessment.closure.gapKwh)} kWh · ${fmtInr(assessment.closure.gapCostInr)} at tariff.`] };
  }
  if (q.includes("aluminium") || q.includes("scrap") || q.includes("ingot") || q.includes("material")) {
    const m = assessment.macc.find((x) => x.key === "secondary_aluminium");
    const l = assessment.losses.find((x) => x.class === "L1");
    return {
      body: l?.detail ?? "",
      bullets: m ? [`${m.label}: ${fmtT(m.t)} tCO₂e · ${fmtInr(m.annualSaving)} / yr · ${m.relation}`] : [],
    };
  }
  if (hit) {
    const g = graphicFor(hit);
    return { body: g.body, bullets: g.bullets, graphic: hit };
  }
  return {
    body: "I can only compose around the assessment: pick a unit, a ranked finding, a MACC measure, or the bundle. I will not invent a figure.",
    pickUnits: true,
  };
}

export { unitsFromAssessment };
