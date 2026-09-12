/**
 * Operator roster overlay. Nameplate, layout, and extra undeclared units
 * live here. Demand kWh always comes back from the assessment — this file
 * never stores a figure.
 */
import { useEffect, useState } from "react";

import { unitsFromAssessment, type PlantUnit } from "./plant";

export type Nameplate = Pick<PlantUnit, "label" | "name" | "type" | "location" | "sprite" | "x" | "y" | "callout">;

interface RosterStore {
  patches: Record<string, Partial<Nameplate>>;
  extras: PlantUnit[];
}

const KEY = "greenarc.roster";
const EVENT = "greenarc-roster";

function empty(): RosterStore {
  return { patches: {}, extras: [] };
}

function read(): RosterStore {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as RosterStore;
    return {
      patches: parsed.patches ?? {},
      extras: Array.isArray(parsed.extras) ? parsed.extras : [],
    };
  } catch {
    return empty();
  }
}

function write(store: RosterStore) {
  localStorage.setItem(KEY, JSON.stringify(store));
  window.dispatchEvent(new Event(EVENT));
}

function applyPatch(unit: PlantUnit, patch?: Partial<Nameplate>): PlantUnit {
  if (!patch) return unit;
  const next = { ...unit, ...patch };
  if (unit.kwh > 0) {
    next.kwh = unit.kwh;
    next.kwhDisplay = unit.kwhDisplay;
    next.share = unit.share;
    next.tier = unit.tier;
    next.status = unit.status;
    next.measures = unit.measures;
  }
  return next;
}

/** Assessment units plus declared extras, with nameplate overlays. */
export function liveUnits(): PlantUnit[] {
  const { patches, extras } = read();
  const billed = unitsFromAssessment().map((u) => applyPatch(u, patches[u.id]));
  const extra = extras.map((u) => applyPatch(u, patches[u.id]));
  const billedIds = new Set(billed.map((u) => u.id));
  return [...billed, ...extra.filter((u) => !billedIds.has(u.id))];
}

export function patchUnit(id: string, patch: Partial<Nameplate>) {
  const store = read();
  const next: Partial<Nameplate> = { ...store.patches[id] };
  (["label", "name", "type", "location", "sprite", "x", "y", "callout"] as const).forEach((k) => {
    if (patch[k] !== undefined) next[k] = patch[k] as never;
  });
  store.patches[id] = next;
  store.extras = store.extras.map((u) => (u.id === id ? applyPatch(u, next) : u));
  write(store);
}

export function addUnit(unit: PlantUnit) {
  const store = read();
  if (store.extras.some((u) => u.id === unit.id) || unitsFromAssessment().some((u) => u.id === unit.id)) {
    patchUnit(unit.id, unit);
    return;
  }
  store.extras = [...store.extras, { ...unit, kwh: 0, kwhDisplay: "unmeasured", share: "—", tier: "T4", status: "Unmeasured", measures: [] }];
  write(store);
}

export function removeUnit(id: string) {
  if (unitsFromAssessment().some((u) => u.id === id)) return false;
  const store = read();
  store.extras = store.extras.filter((u) => u.id !== id);
  delete store.patches[id];
  write(store);
  return true;
}

/** True when the unit was added by an operator, not the assessment. */
export function isExtra(id: string) {
  return !unitsFromAssessment().some((u) => u.id === id);
}

export function resetLayout() {
  const store = read();
  const next: Record<string, Partial<Nameplate>> = {};
  for (const [id, p] of Object.entries(store.patches)) {
    const { x: _x, y: _y, ...rest } = p;
    if (Object.keys(rest).length) next[id] = rest;
  }
  store.patches = next;
  store.extras = store.extras.map((u, i) => ({ ...u, x: 280, y: 180 + (i % 4) * 80 }));
  write(store);
}

export function useRoster() {
  const [units, setUnits] = useState(liveUnits);
  useEffect(() => {
    const sync = () => setUnits(liveUnits());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return units;
}
