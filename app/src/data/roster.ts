/**
 * The units a screen lists: the assessment's nodes with the server-kept
 * layout applied. Nothing here stores a figure, and nothing here stores
 * anything at all any more — the localStorage overlay is gone. Presentation
 * edits go to the layout endpoint; nameplate edits go through
 * app/src/api/nodes.ts and come back as a new assessment.
 */
import { useMemo } from "react";

import { useAssessment } from "@/api/assessment";
import { layoutStore, patchLayout, putLayout, useLayout, type Layout } from "@/api/layout";

import { current, type Assessment } from "./assessment";
import { unitsFromAssessment, type PlantUnit } from "./plant";

export type Nameplate = Pick<PlantUnit, "label" | "name" | "type" | "location" | "sprite" | "x" | "y" | "callout">;

export function liveUnits(a: Assessment = current(), layout: Layout = layoutStore.get()): PlantUnit[] {
  return unitsFromAssessment(a, layout);
}

/** True when the engine computes a demand for this id — i.e. it is a node, not the air train. */
export function isEngineNode(id: string, a: Assessment = current()): boolean {
  return a.closure.perAsset.some((x) => x.nodeId === id);
}

/** Presentation only: position, code, sprite, callout, location, type label. */
export function patchUnit(id: string, patch: Partial<Nameplate>): void {
  patchLayout(id, {
    ...(patch.x !== undefined && patch.y !== undefined ? { x: patch.x, y: patch.y } : {}),
    ...(patch.label !== undefined ? { label: patch.label } : {}),
    ...(patch.sprite !== undefined ? { sprite: patch.sprite } : {}),
    ...(patch.callout !== undefined ? { callout: patch.callout } : {}),
    ...(patch.location !== undefined ? { location: patch.location } : {}),
    ...(patch.type !== undefined ? { typeLabel: patch.type } : {}),
  });
}

/** Back to the Figma positions: an empty layout means every default applies. */
export function resetLayout(): void {
  putLayout({});
}

export function useRoster(): PlantUnit[] {
  const a = useAssessment();
  const layout = useLayout();
  return useMemo(() => unitsFromAssessment(a, layout), [a, layout]);
}
