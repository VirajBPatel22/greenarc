/**
 * The assessment the dashboard renders.
 *
 * `assessment.json` is produced by `tools/make_fixture.py`, which runs the real
 * engine over the worked example. Nothing here is typed by hand, so the numbers
 * on screen are the numbers the engine computes. When `POST /assess` exists,
 * this module is the only thing that changes.
 */
import raw from "./assessment.json";

export type Tier = "T1" | "T2" | "T3" | "T4";

export interface Assessment {
  facility: {
    id: string; name: string; sector: string; district: string | null;
    contractDemandKva: number;
    productOutput: { value: number; unit: string; tier: Tier };
    tariff: number;
  };
  closure: {
    attributableKwh: number; billedKwh: number; gapKwh: number; rho: number;
    isMaterial: boolean; gapCostInr: number; tier: Tier;
    perAsset: { nodeId: string; name: string; kwh: number; tier: Tier }[];
  };
  sec: {
    value: number; unit: string; benchmark: number | null;
    bestObserved: number | null; gamma: number; exceedsBenchmark: boolean;
    recoverableKwh: number; citation: string | null; tier: Tier;
  };
  emissions: {
    baselineT: number;
    lines: { source: string; t: number; share: number; quantity: number;
             unit: string; tier: Tier; citation: string }[];
  };
  losses: {
    id: string; class: "L1" | "L2" | "L3" | "L4"; title: string; detail: string;
    t: number; score: number; tier: Tier; nodeId: string | null;
    components: Record<string, number>;
    evidence: Record<string, string | number>;
  }[];
  macc: {
    key: string; label: string; family: "equipment" | "material" | "waste";
    nodeId: string; nodeName: string; t: number; mac: number; cumulative: number;
    energyKwh: number; capex: number; annualSaving: number;
    paybackMonths: number; lifeYears: number; paysForItself: boolean;
    relation: string; ceiling: string; constraints: string[]; tier: Tier;
    evidence: Record<string, string | number>;
  }[];
  bundle: {
    keys: string[]; qualifyingKeys: string[];
    energySavedKwh: number; energySavingFraction: number;
    abatementT: number; emissionsSavingFraction: number;
    capex: number; annualSaving: number; paybackMonths: number; netCapex: number;
    threshold: number; clearsThreshold: boolean; tier: Tier; warnings: string[];
    eligible: { key: string; name: string; authority: string; support: number;
                requires: string[]; note: string }[];
    ineligible: { key: string; name: string; reason: string }[];
  };
}

export const assessment = raw as unknown as Assessment;

/* ---------------------------------------------------------------- formatting
 * Indian digit grouping and scale words are used throughout, because the
 * audience reads lakh and crore, not millions.
 */

export const fmtInt = (n: number) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n);

export const fmtT = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: n < 100 ? 1 : 0,
  }).format(n);

export function fmtInr(n: number): string {
  const a = Math.abs(n);
  if (a >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (a >= 1e5) return `₹${(n / 1e5).toFixed(2)} L`;
  return `₹${fmtInt(n)}`;
}

export const fmtPct = (f: number, dp = 1) => `${(f * 100).toFixed(dp)}%`;

export const fmtMonths = (m: number) =>
  m < 12 ? `${m.toFixed(1)} mo` : `${(m / 12).toFixed(1)} yr`;
