/**
 * Canvas layout and drawn pipes — UI state the server keeps so two tabs
 * agree. Neither carries a figure. Writes are optimistic: the store moves
 * first, the PUT follows, and a failed PUT is put back by the next refetch.
 */
import type { Pipe } from "@/data/plant";

import { FACILITY_ID, get, put } from "./client";
import { createStore, useStore } from "./store";

export interface LayoutEntry {
  x: number;
  y: number;
  label?: string;
  sprite?: "beige" | "blue" | "cooler" | "dryer" | "tank";
  callout?: "left" | "right" | "none";
  location?: string;
  typeLabel?: string;
}

export type Layout = Record<string, LayoutEntry>;

export const layoutStore = createStore<Layout>({});
export const pipesStore = createStore<Pipe[] | null>(null);   // null = not loaded; the canvas uses INIT_PIPES

export const useLayout = () => useStore(layoutStore);
export const usePipes = () => useStore(pipesStore);

export async function refreshLayout(fid = FACILITY_ID): Promise<void> {
  layoutStore.set(await get<Layout>(`/facilities/${fid}/layout`));
}

export async function refreshPipes(fid = FACILITY_ID): Promise<void> {
  pipesStore.set(await get<Pipe[]>(`/facilities/${fid}/pipes`));
}

let layoutTimer: ReturnType<typeof setTimeout> | null = null;

/** Replace the layout. Debounced, because a drag fires this on every frame. */
export function putLayout(next: Layout, fid = FACILITY_ID): void {
  layoutStore.set(next);
  if (layoutTimer) clearTimeout(layoutTimer);
  layoutTimer = setTimeout(() => {
    layoutTimer = null;
    void put<Layout>(`/facilities/${fid}/layout`, next).catch(() => undefined);
  }, 300);
}

export function patchLayout(nodeId: string, patch: Partial<LayoutEntry>, fid = FACILITY_ID): void {
  const cur = layoutStore.get();
  const prev = cur[nodeId] ?? { x: 0, y: 0 };
  putLayout({ ...cur, [nodeId]: { ...prev, ...patch } }, fid);
}

export function putPipes(next: Pipe[], fid = FACILITY_ID): void {
  pipesStore.set(next);
  void put<Pipe[]>(`/facilities/${fid}/pipes`, next).catch(() => undefined);
}
