import { FACILITY_ID, post } from "./client";

/** Questionnaire the ESG analysis asks. Mirrors backend EsgAnswers. */
export interface EsgAnswers {
  product: string;
  process: string;
  state: string;
  enterprise: "micro" | "small" | "medium" | "large" | "unsure";
  turnoverCr: number | null;
  investmentCr: number | null;
  exportsEu: boolean;
  energyAudit: "bee" | "walkthrough" | "none";
  udyam: boolean;
  listed: boolean;
  iso: "none" | "14001" | "50001" | "both";
  fuelUse: string;
}

export interface EsgPillar { key: string; label: string; score: number; basis: string[] }
export type SchemeStatus = "eligible" | "likely" | "opportunity" | "compliance" | "review" | "not_applicable";
export interface EsgScheme {
  key: string; name: string; authority: string;
  type: "grant" | "loan" | "compliance" | "market" | "incentive";
  status: SchemeStatus;
  supportInr: number | null; extraInr: number | null;
  supportText: string; window: string; why: string[]; requires: string[]; apply: string; source: string;
}
export interface EsgAnalysis {
  figures: Record<string, string | number | null>;
  scores: { overall: number; pillars: EsgPillar[] };
  schemes: EsgScheme[];
  best: EsgScheme | null;
  gaps: string[];
  summary: string;
  whyBest: string[];
  nextSteps: string[];
  source: "gemini" | "rules";
}

export function runEsgAnalysis(answers: EsgAnswers): Promise<EsgAnalysis> {
  return post<EsgAnalysis>("/advisor/esg-analysis", { facility_id: FACILITY_ID, answers });
}
