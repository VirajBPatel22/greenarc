/**
 * The assessment, live. docs/FRONTEND-WIRING.md § 2.
 *
 * The store's initial value is the committed fixture, so the first paint
 * is never empty, VITE_OFFLINE=1 is just "never fetch", and a backend that
 * dies mid-demo leaves the last good state on screen with the source pill
 * reading "offline snapshot".
 *
 * Events never carry documents. Every event means "refetch the resource".
 */
import raw from "@/data/assessment.json";
import type { Assessment } from "@/data/assessment";

import { API_BASE, FACILITY_ID, OFFLINE, get } from "./client";
import { createStore, useStore } from "./store";
import { refreshFacility } from "./facility";
import { refreshHistory } from "./history";
import { refreshLayout, refreshPipes } from "./layout";
import { refreshPlan } from "./plan";
import { refreshWorkspace } from "./workspace";

export type Source = "booting" | "live" | "offline";

export const assessmentStore = createStore<Assessment>(raw as unknown as Assessment);
export const sourceStore = createStore<Source>(OFFLINE ? "offline" : "booting");

export const useAssessment = () => useStore(assessmentStore);
export const useSource = () => useStore(sourceStore);

export async function refreshAssessment(fid = FACILITY_ID): Promise<void> {
  assessmentStore.set(await get<Assessment>(`/facilities/${fid}/assessment`));
  sourceStore.set("live");
}

/** One EventSource per tab, opened once at boot. */
export function connectEvents(fid = FACILITY_ID): () => void {
  const es = new EventSource(`${API_BASE}/facilities/${fid}/events`);
  es.addEventListener("assessment.updated", () => {
    void refreshAssessment(fid).catch(() => sourceStore.set("offline"));
    void refreshHistory(fid).catch(() => undefined);
    void refreshFacility(fid).catch(() => undefined);
    void refreshPlan(fid).catch(() => undefined);
  });
  es.addEventListener("layout.updated", () => void refreshLayout(fid).catch(() => undefined));
  es.addEventListener("pipes.updated", () => void refreshPipes(fid).catch(() => undefined));
  es.addEventListener("plan.updated", () => void refreshPlan(fid).catch(() => undefined));
  es.onopen = () => { if (sourceStore.get() === "offline") void refreshAssessment(fid).catch(() => undefined); };
  es.onerror = () => sourceStore.set("offline");   // EventSource reconnects on its own
  return () => es.close();
}

/** Called once from main.tsx. Nothing here runs when OFFLINE is set. */
export function boot(fid = FACILITY_ID): void {
  if (OFFLINE) return;
  void Promise.all([refreshAssessment(fid), refreshHistory(fid), refreshLayout(fid), refreshPipes(fid), refreshFacility(fid), refreshPlan(fid)])
    .catch(() => sourceStore.set("offline"));
  void refreshWorkspace().catch(() => undefined);
  connectEvents(fid);
}
