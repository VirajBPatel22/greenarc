/**
 * Snapshot history: one row per assessment, oldest first. This is what
 * Trend, Reports, the Gap History heatmap and the Events tab read. The
 * fixture has no history, so the store starts empty and the screens render
 * their empty state until the backend answers.
 */
import type { Tier } from "@/data/assessment";

import { FACILITY_ID, get } from "./client";
import { createStore, useStore } from "./store";

export type Trigger = "seed" | "node" | "billing" | "stream" | "facility" | "replay" | "manual";

export interface Snapshot {
  id: string;
  createdAt: string;
  trigger: Trigger;
  triggerRef: string | null;
  baselineT: number;
  closureRho: number;
  closureGapKwh: number;
  secValue: number;
  secGamma: number;
  bundleCapex: number;
  annualSaving: number;
  attributableKwh: number;
  billedKwh: number;
  perAsset: { nodeId: string; kwh: number }[];
}

export const historyStore = createStore<Snapshot[]>([]);
export const useHistory = () => useStore(historyStore);

export async function refreshHistory(fid = FACILITY_ID): Promise<void> {
  historyStore.set(await get<Snapshot[]>(`/facilities/${fid}/assessments?limit=500`));
}

/** A replayed point is shown as one. `tier` is the band the point is drawn with. */
export function pointTier(s: Snapshot): Tier {
  return s.trigger === "replay" ? "T3" : "T2";
}
