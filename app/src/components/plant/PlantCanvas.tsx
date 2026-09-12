import { useEffect, useMemo, useRef, useState } from "react";
import { Check, X } from "@phosphor-icons/react";

import { MAP_BOX, PLANT_VIEW, type Pipe, type PlantUnit, type Point } from "@/data/plant";
import { UnitSprite } from "./UnitSprite";

const GRID = 20;
const W = PLANT_VIEW.w;
const H = PLANT_VIEW.h;
const ENTRANCE = { x: 500, y: 640 };
const ENTRANCE_ID = "entrance";
const CHEVRON_GAP = 68;

function orthogonal(start: Point, end: Point): Point[] {
  if (start.x === end.x && start.y === end.y) return [];
  if (start.x === end.x || start.y === end.y) return [end];
  const dx = Math.abs(end.x - start.x);
  const dy = Math.abs(end.y - start.y);
  return dx > dy ? [{ x: end.x, y: start.y }, end] : [{ x: start.x, y: end.y }, end];
}

function smoothPath(points: Point[], radius = 18): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const next = points[i + 1];
    const d1 = { x: curr.x - prev.x, y: curr.y - prev.y };
    const d2 = { x: next.x - curr.x, y: next.y - curr.y };
    const len1 = Math.hypot(d1.x, d1.y);
    const len2 = Math.hypot(d2.x, d2.y);
    const r = Math.min(radius, len1 / 2, len2 / 2);
    if (r === 0) {
      d += ` L ${curr.x} ${curr.y}`;
      continue;
    }
    const n1 = { x: d1.x / len1, y: d1.y / len1 };
    const n2 = { x: d2.x / len2, y: d2.y / len2 };
    d += ` L ${curr.x - n1.x * r} ${curr.y - n1.y * r}`;
    d += ` Q ${curr.x} ${curr.y} ${curr.x + n2.x * r} ${curr.y + n2.y * r}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

function pipeLength(points: Point[]) {
  let len = 0;
  for (let i = 1; i < points.length; i++) {
    len += Math.abs(points[i].x - points[i - 1].x) + Math.abs(points[i].y - points[i - 1].y);
  }
  return len;
}

function snap(units: PlantUnit[], p: Point, hideEntrance: boolean = false) {
  const targets = hideEntrance ? [] : [{ id: ENTRANCE_ID, point: ENTRANCE }];
  for (const m of units) {
    targets.push({ id: m.id, point: { x: m.x, y: m.y - 40 } });
    targets.push({ id: m.id, point: { x: m.x, y: m.y + 40 } });
    targets.push({ id: m.id, point: { x: m.x - 40, y: m.y } });
    targets.push({ id: m.id, point: { x: m.x + 40, y: m.y } });
  }
  let best: { id: string; point: Point } | null = null;
  let min = 40;
  for (const t of targets) {
    const d = Math.abs(t.point.x - p.x) + Math.abs(t.point.y - p.y);
    if (d < min) {
      min = d;
      best = t;
    }
  }
  return best;
}

function chevronMarks(points: Point[]) {
  const marks: { x: number; y: number; angle: number; key: string }[] = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < 36) continue;
    const ux = dx / len;
    const uy = dy / len;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    const count = Math.max(1, Math.floor(len / CHEVRON_GAP));
    const start = (len - (count - 1) * CHEVRON_GAP) / 2;
    for (let k = 0; k < count; k++) {
      const t = start + k * CHEVRON_GAP;
      marks.push({
        x: a.x + ux * t,
        y: a.y + uy * t,
        angle,
        key: `${i}-${k}`,
      });
    }
  }
  return marks;
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

interface PlantCanvasProps {
  mode: "select" | "draw";
  units: PlantUnit[];
  pipes: Pipe[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onOpen: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onMoveEnd?: (id: string, x: number, y: number) => void;
  onPipesChange: (pipes: Pipe[]) => void;
  hideEntrance?: boolean;
}

export function PlantCanvas({
  mode, units, pipes, selectedId, onSelect, onOpen, onMove, onMoveEnd, onPipesChange, hideEntrance,
}: PlantCanvasProps) {
  const shell = useRef<HTMLDivElement>(null);
  const pathRef = useRef<Point[]>([]);
  const sourceRef = useRef<string | null>(null);
  const dragMoved = useRef(false);
  const [scale, setScale] = useState({ s: 1, ox: 0, oy: 0 });
  const [dragging, setDragging] = useState<string | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [path, setPath] = useState<Point[]>([]);
  const [mouse, setMouse] = useState<Point | null>(null);
  const [source, setSource] = useState<string | null>(null);
  const [pipeId, setPipeId] = useState<string | null>(null);

  pathRef.current = path;
  sourceRef.current = source;

  useEffect(() => {
    const el = shell.current;
    if (!el) return;
    const fit = () => {
      const r = el.getBoundingClientRect();
      const s = r.width / W;
      setScale({
        s: s > 0 ? s : 1,
        ox: 0,
        oy: 0,
      });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const toLocal = (e: { clientX: number; clientY: number }) => {
    const rect = shell.current!.getBoundingClientRect();
    const x = (e.clientX - rect.left - scale.ox) / scale.s;
    const y = (e.clientY - rect.top - scale.oy) / scale.s;
    return {
      x: Math.round(x / GRID) * GRID,
      y: Math.round(y / GRID) * GRID,
    };
  };

  const finish = (e?: { stopPropagation(): void; preventDefault(): void }) => {
    e?.stopPropagation();
    e?.preventDefault();
    const pts = pathRef.current;
    if (pts.length > 1) {
      onPipesChange([...pipes, {
        id: `pipe-${Date.now()}`,
        points: pts,
        length: pipeLength(pts),
        connectedTo: sourceRef.current ? [sourceRef.current] : [],
      }]);
    }
    setPath([]);
    setSource(null);
    setMouse(null);
  };

  const cancel = (e?: { stopPropagation(): void; preventDefault(): void }) => {
    e?.stopPropagation();
    e?.preventDefault();
    setPath([]);
    setSource(null);
    setMouse(null);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") cancel();
      if (e.key === "Enter") finish();
      if ((e.key === "Backspace" || e.key === "Delete") && pipeId && mode === "select") {
        e.preventDefault();
        onPipesChange(pipes.filter((p) => p.id !== pipeId));
        setPipeId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const onDown = (e: React.PointerEvent, id?: string) => {
    if (mode === "select") {
      if (id) {
        e.stopPropagation();
        onSelect(id);
        setPipeId(null);
        dragMoved.current = false;
        const unit = units.find((u) => u.id === id);
        const local = toLocal(e);
        setOffset({ x: local.x - (unit?.x ?? 0), y: local.y - (unit?.y ?? 0) });
        setDragging(id);
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } else {
        onSelect(null);
        setPipeId(null);
      }
      return;
    }
    if ((e.target as HTMLElement).closest(".draw-ui")) return;
    const p = toLocal(e);
    const hit = snap(units, p, !!hideEntrance);
    if (path.length === 0) {
      setPath([hit ? hit.point : p]);
      setSource(hit?.id ?? null);
      return;
    }
    const last = path[path.length - 1];
    const finalP = hit ? hit.point : p;
    const add = orthogonal(last, finalP);
    if (add.length === 0) return;
    const next = [...path, ...add];
    setPath(next);
    if (hit) {
      onPipesChange([...pipes, {
        id: `pipe-${Date.now()}`,
        points: next,
        length: pipeLength(next),
        connectedTo: source ? [source, hit.id] : [hit.id],
      }]);
      setPath([]);
      setSource(null);
      setMouse(null);
    }
  };

  const onMovePtr = (e: React.PointerEvent) => {
    if (mode === "select" && dragging) {
      const local = toLocal(e);
      const x = clamp(local.x - offset.x, 40, W - 80);
      const y = clamp(local.y - offset.y, 40, H - 50);
      const snapped = { x: Math.round(x / GRID) * GRID, y: Math.round(y / GRID) * GRID };
      const old = units.find((u) => u.id === dragging);
      if (old && (old.x !== snapped.x || old.y !== snapped.y)) dragMoved.current = true;
      onMove(dragging, snapped.x, snapped.y);
      if (old) {
        const dx = snapped.x - old.x;
        const dy = snapped.y - old.y;
        if (dx || dy) {
          onPipesChange(pipes.map((p) => {
            if (!p.connectedTo?.includes(dragging)) return p;
            return {
              ...p,
              points: p.points.map((pt, i) => {
                const end = i === 0 || i === p.points.length - 1;
                if (!end) return pt;
                if (Math.abs(pt.x - old.x) + Math.abs(pt.y - old.y) < 90) {
                  return { x: pt.x + dx, y: pt.y + dy };
                }
                return pt;
              }),
            };
          }));
        }
      }
    } else if (mode === "draw" && path.length > 0) {
      const p = toLocal(e);
      const hit = snap(units, p, !!hideEntrance);
      setMouse(hit ? hit.point : p);
    }
  };

  const onUp = (e: React.PointerEvent) => {
    if (mode === "select" && dragging) {
      const unit = units.find((u) => u.id === dragging);
      if (unit) onMoveEnd?.(dragging, unit.x, unit.y);
      try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch { /* already released */ }
      setDragging(null);
    }
  };

  const preview = useMemo(() => {
    if (path.length === 0 || !mouse) return "";
    return smoothPath([...path, ...orthogonal(path[path.length - 1], mouse)]);
  }, [path, mouse]);

  return (
    <div
      ref={shell}
      className="relative w-full overflow-hidden rounded-xl bg-neutral-100"
      style={{ aspectRatio: `${W} / ${H}`, cursor: mode === "draw" ? "crosshair" : "default" }}
    >
      {mode === "draw" && (
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage: "radial-gradient(#DFE1E7 1.2px, transparent 1.2px)",
            backgroundSize: `${GRID * scale.s}px ${GRID * scale.s}px`,
            backgroundPosition: `${scale.ox}px ${scale.oy}px`,
          }}
        />
      )}
      <div
        className="absolute origin-top-left touch-none"
        style={{
          width: W,
          height: H,
          left: scale.ox,
          top: scale.oy,
          transform: `scale(${scale.s})`,
        }}
        onPointerDown={(e) => onDown(e)}
        onPointerMove={onMovePtr}
        onPointerUp={onUp}
        onContextMenu={(e) => { e.preventDefault(); cancel(e); }}
      >
        <svg className="absolute inset-0 size-full" viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <filter id="pipe-glow" x="-12%" y="-12%" width="124%" height="124%">
              <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#2B6BE2" floodOpacity="0.18" />
            </filter>
          </defs>
          {pipes.map((pipe) => {
            const d = smoothPath(pipe.points);
            const selected = pipeId === pipe.id;
            return (
              <g key={pipe.id}>
                <path
                  d={d}
                  fill="none"
                  stroke={selected ? "#2B6BE2" : "#80A6EE"}
                  strokeWidth="28"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={d}
                  fill="none"
                  stroke={selected ? "#2B6BE2" : "#5589E8"}
                  strokeWidth="22"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#pipe-glow)"
                />
                {chevronMarks(pipe.points).map((m) => (
                  <g key={`${pipe.id}-${m.key}`} transform={`translate(${m.x} ${m.y}) rotate(${m.angle})`}>
                    <g className="fig-chevron">
                      <path d="M-4 -4.5 L0.5 0 L-4 4.5" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M-1 -4.5 L3.5 0 L-1 4.5" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  </g>
                ))}
                {mode === "select" && (
                  <path
                    d={d}
                    fill="none"
                    stroke="transparent"
                    strokeWidth="36"
                    strokeLinecap="round"
                    className="cursor-pointer"
                    pointerEvents="stroke"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setPipeId(pipe.id);
                      onSelect(null);
                    }}
                  />
                )}
              </g>
            );
          })}
          {preview && (
            <path d={preview} fill="none" stroke="#2B6BE2" strokeWidth="22" strokeLinecap="round" opacity="0.45" />
          )}
        </svg>

        {!hideEntrance && (
          <div
            className="absolute rounded-lg bg-brand-100 px-2 py-4"
            style={{ left: ENTRANCE.x + 16, top: ENTRANCE.y - 40 }}
          >
            <span className="text-[12px] font-medium text-brand-600" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}>
              Entrance
            </span>
          </div>
        )}

        {path.length > 0 && mouse && (
          <div
            className="draw-ui absolute z-20 flex items-center gap-1 rounded-full border border-neutral-300 bg-white p-1 shadow-lg"
            style={{ left: path[path.length - 1].x + 12, top: path[path.length - 1].y - 36 }}
          >
            <button type="button" onClick={finish} className="grid size-8 place-items-center rounded-full bg-success-500 text-white" aria-label="Finish pipe">
              <Check size={16} />
            </button>
            <button type="button" onClick={cancel} className="grid size-8 place-items-center rounded-full bg-danger text-white" aria-label="Cancel pipe">
              <X size={14} />
            </button>
          </div>
        )}

        {units.map((u) => {
          const reverse = u.callout === "left";
          const stacked = u.callout === "none";
          const box = MAP_BOX[u.sprite];
          return (
            <div
              key={u.id}
              className="absolute flex items-center gap-2 select-none"
              style={{
                left: u.x,
                top: u.y,
                flexDirection: stacked ? "column" : reverse ? "row-reverse" : "row",
                transform: `translate(-${box.w / 2}px, -${box.h / 2}px)`,
                zIndex: selectedId === u.id || dragging === u.id ? 10 : 2,
                pointerEvents: mode === "draw" ? "none" : "auto",
              }}
              onPointerDown={(e) => onDown(e, u.id)}
              onPointerUp={(e) => {
                onUp(e);
                if (!dragMoved.current && (e.target as HTMLElement).closest("[data-callout]")) {
                  onOpen(u.id);
                }
              }}
              onDoubleClick={() => onOpen(u.id)}
            >
              <span style={{ cursor: mode === "select" ? (dragging === u.id ? "grabbing" : "grab") : "default" }}>
                <UnitSprite kind={u.sprite} size="map" selected={selectedId === u.id} />
              </span>
              {stacked ? (
                <button
                  type="button"
                  data-callout
                  onClick={() => onOpen(u.id)}
                  className="rounded-md bg-white/90 px-1.5 py-0.5 text-[11px] font-medium text-black shadow-sm"
                >
                  {u.label}
                </button>
              ) : (
                <button
                  type="button"
                  data-callout
                  onClick={() => onOpen(u.id)}
                  className="w-[148px] rounded-lg border border-neutral-300 bg-white px-2.5 py-[7px] text-left shadow-[0px_20px_24px_-4px_rgba(16,24,40,0.08),0px_8px_8px_-4px_rgba(16,24,40,0.03)]"
                >
                  <p className="mb-1.5 text-[14px] font-medium leading-[1.4] text-black">{u.label}</p>
                  <div className="flex items-center justify-between gap-2 text-[12px] leading-[1.55]">
                    <span className="text-ui-muted">Demand</span>
                    <span className="shrink-0 font-medium tabular-nums text-brand-600">{u.kwhDisplay.replace(" kWh", "")}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[12px] leading-[1.55]">
                    <span className="text-ui-muted">Share</span>
                    <span className="shrink-0 font-medium tabular-nums text-brand-600">{u.share}</span>
                  </div>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
