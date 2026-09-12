/**
 * The action-plan board. The server seeds it from the latest assessment the
 * first time it is asked for; after that the client owns it and every
 * change is a whole-document PUT.
 */
import type { PlanTask } from "@/data/plan";

import { FACILITY_ID, get, put } from "./client";
import { createStore, useStore } from "./store";

export const planStore = createStore<PlanTask[] | null>(null);   // null = not loaded
export const usePlan = () => useStore(planStore);

export async function refreshPlan(fid = FACILITY_ID): Promise<void> {
  planStore.set(await get<PlanTask[]>(`/facilities/${fid}/plan`));
}

export function putPlan(next: PlanTask[], fid = FACILITY_ID): void {
  planStore.set(next);
  void put<PlanTask[]>(`/facilities/${fid}/plan`, next)
    .then((saved) => planStore.set(saved))
    .catch(() => undefined);
}
