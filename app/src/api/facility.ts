/**
 * The stored Facility in schema.py's own shape. The device form reads a
 * node's nameplate from here; the assessment carries only what the engine
 * derived from it.
 */
import { FACILITY_ID, get } from "./client";
import { createStore, useStore } from "./store";

export interface Measured {
  value: number;
  unit: string;
  tier: "T1" | "T2" | "T3" | "T4";
  source?: string | null;
}

/** schema.Node, verbatim. snake_case because it is the engine's contract, not a UI shape. */
export interface Node {
  id: string;
  name: string;
  role: "input" | "process" | "output";
  node_class: string;
  rated_kw?: number | null;
  hours_per_year?: number | null;
  load_factor?: number | null;
  fuel?: string | null;
  quantity?: Measured | null;
  destination?: string | null;
  factor_key?: string | null;
  temperature_c?: number | null;
  moisture_pct?: number | null;
  contamination?: "low" | "medium" | "high" | null;
  tier: "T1" | "T2" | "T3" | "T4";
}

export interface BillingPeriod {
  label: string;
  electricity?: Measured | null;
  fuel: Record<string, Measured>;
  amount?: Measured | null;
  extraction_confidence: number;
}

export interface Facility {
  id: string;
  name: string;
  sector: string;
  district: string | null;
  contract_demand_kva: number | null;
  product_unit: string;
  product_output: Measured | null;
  nodes: Node[];
  streams: unknown[];
  billing: BillingPeriod[];
  tariffInrPerKwh: number;
  meltedTotalT: number | null;
}

export const facilityStore = createStore<Facility | null>(null);   // null = not loaded (offline)
export const useFacility = () => useStore(facilityStore);

export async function refreshFacility(fid = FACILITY_ID): Promise<void> {
  facilityStore.set(await get<Facility>(`/facilities/${fid}`));
}

export function nodeOf(id: string): Node | undefined {
  return facilityStore.get()?.nodes.find((n) => n.id === id);
}
