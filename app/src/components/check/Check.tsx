import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/**
 * The acceptance page every chrome component gets.
 *
 * It used to assert the source file's exact boxes. It no longer does, because
 * the layout deliberately leaves some of those behind — the source gives one
 * kind of nav row three heights and three icon sizes, and reproducing that
 * faithfully produced a 966px sidebar that scrolled on any normal window. What
 * replaced it is a test of the thing we actually want:
 *
 * - **side / overlay / wipe** — the source render, for visual reference. Use it
 *   to check colour, type, weight and general proportion. Edges will not line
 *   up any more, and that is the point.
 * - **audit** — measured out of the live DOM. Two assertions:
 *   **heights** land on the 4px grid, and every group of repeating elements
 *   shares **one height and one gap**.
 *
 * Position and width are reported, not asserted, and deliberately so. A height
 * and a gap are decisions; an absolute offset is their consequence plus
 * whatever borders sit in between. A 1px border on a card with 16px padding
 * puts its contents at 17, which is arithmetic, not a spacing defect — and
 * width is fluid in components that stretch or right-align.
 */
export interface CheckSpec {
  /** Figma node id, so the reference is traceable. */
  node: string;
  /** Rendering box for the check, in px. */
  frame: [w: number, h: number];
  /** Where the component sits inside `render`, in px. */
  crop: [x: number, y: number];
  /** The screen export, 1:1. */
  render: string;
  renderSize: [w: number, h: number];
  /** Named single elements, listed with their measured box. */
  parts?: (root: HTMLElement) => Record<string, Element | null | undefined>;
  /** Named groups that must share one height and one pitch. */
  rhythm?: (root: HTMLElement) => Record<string, Element[]>;
}

/** The grid every edge has to land on. */
const GRID = 4;

const MODES = ["side", "overlay", "wipe", "audit"] as const;
type Mode = (typeof MODES)[number];

export function Check({ spec, children }: { spec: CheckSpec; children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("audit");
  const [x, setX] = useState(50);

  return (
    <div className="min-h-screen bg-neutral-100 p-6 font-sans">
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex gap-1 rounded-lg bg-white p-1">
          {MODES.map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={
                "rounded-md px-3 py-1.5 text-[13px] " +
                (mode === m ? "bg-[#2B6BE2] text-white" : "text-neutral-600 hover:bg-neutral-100")
              }
            >
              {m}
            </button>
          ))}
        </div>
        {mode === "wipe" && (
          <input
            type="range" min={0} max={100} value={x}
            onChange={(e) => setX(+e.target.value)}
            className="w-64"
          />
        )}
        <p className="text-[13px] text-neutral-500">
          Reference: Figma node {spec.node}. Geometry is ours — see
          {" "}<code className="rounded bg-white px-1">design/layout.ts</code>.
        </p>
      </div>

      {mode === "audit" ? (
        <Audit spec={spec}>{children}</Audit>
      ) : mode === "side" ? (
        <div className="flex flex-wrap gap-6">
          <Pane spec={spec} label="built">{children}</Pane>
          <Pane spec={spec} label="figma reference"><Render spec={spec} /></Pane>
        </div>
      ) : (
        <Pane spec={spec} label={mode}>
          <div className="relative" style={{ width: spec.frame[0], height: spec.frame[1] }}>
            {children}
            <div
              className="absolute inset-0"
              style={mode === "overlay"
                ? { opacity: 0.5 }
                : { clipPath: `inset(0 0 0 ${x}%)` }}
            >
              <Render spec={spec} />
            </div>
          </div>
        </Pane>
      )}
    </div>
  );
}

function Pane({
  spec, label, children,
}: { spec: CheckSpec; label: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-1 text-[12px] uppercase tracking-wide text-neutral-500">{label}</p>
      <div
        className="overflow-hidden bg-white ring-1 ring-neutral-300"
        style={{ width: spec.frame[0], height: spec.frame[1] }}
      >
        {children}
      </div>
    </div>
  );
}

/** The screen export, offset so the component's own box is in view. */
function Render({ spec }: { spec: CheckSpec }) {
  const [w, h] = spec.frame;
  const [cx, cy] = spec.crop;
  return (
    <div
      style={{
        width: w, height: h,
        backgroundImage: `url(${spec.render})`,
        backgroundSize: `${spec.renderSize[0]}px ${spec.renderSize[1]}px`,
        backgroundPosition: `-${cx}px -${cy}px`,
        backgroundRepeat: "no-repeat",
      }}
    />
  );
}

// ---------------------------------------------------------------------------
// audit
// ---------------------------------------------------------------------------

type Box = [x: number, y: number, w: number, h: number];
interface PartRow { name: string; box: Box | null; offGrid: boolean[] }
interface RhythmRow {
  name: string; count: number; axis: "row" | "column";
  heights: number[]; gaps: number[];
}

function Audit({ spec, children }: { spec: CheckSpec; children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const [parts, setParts] = useState<PartRow[]>([]);
  const [rhythm, setRhythm] = useState<RhythmRow[]>([]);

  useLayoutEffect(() => {
    const root = host.current;
    if (!root) return;
    const origin = root.getBoundingClientRect();
    const boxOf = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      return [
        Math.round(r.x - origin.x), Math.round(r.y - origin.y),
        Math.round(r.width), Math.round(r.height),
      ];
    };

    setParts(Object.entries(spec.parts?.(root) ?? {}).map(([name, el]) => {
      if (!el) return { name, box: null, offGrid: [] };
      const box = boxOf(el);
      // Height only. See the note above on why offsets are not asserted.
      const on = [false, false, false, true];
      return { name, box, offGrid: box.map((v, i) => on[i] && v % GRID !== 0) };
    }));

    setRhythm(Object.entries(spec.rhythm?.(root) ?? {}).map(([name, els]) => {
      const boxes = els.map(boxOf);
      // A group laid out side by side is measured across, not down. And the
      // measure is the gap between them: a row of differently sized controls
      // has no meaningful pitch, but it does have one gap.
      const axis = boxes.every((b) => b[1] === boxes[0][1]) ? "row" : "column";
      const [pos, size] = axis === "row" ? [0, 2] : [1, 3];
      return {
        name,
        count: els.length,
        axis: axis as "row" | "column",
        heights: [...new Set(boxes.map((b) => b[3]))],
        gaps: [...new Set(boxes.slice(1).map(
          (b, i) => b[pos] - (boxes[i][pos] + boxes[i][size])))],
      };
    }));
  }, [spec]);

  const gridFails = parts.filter((p) => !p.box || p.offGrid.some(Boolean));
  const rhythmFails = rhythm.filter((r) => r.heights.length > 1 || r.gaps.length > 1);
  const ok = gridFails.length === 0 && rhythmFails.length === 0;

  return (
    <div className="flex flex-wrap gap-6">
      <div
        ref={host}
        className="shrink-0 overflow-hidden bg-white ring-1 ring-neutral-300"
        style={{ width: spec.frame[0], height: spec.frame[1] }}
      >
        {children}
      </div>

      <div className="min-w-[440px] flex-1 space-y-6">
        <p className={
          "inline-block rounded-md px-3 py-1.5 text-[13px] font-medium " +
          (ok ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800")
        }>
          {ok
            ? `on the ${GRID}px grid, rhythm even`
            : `${gridFails.length} off grid, ${rhythmFails.length} uneven`}
        </p>

        {rhythm.length > 0 && (
          <section>
            <h2 className="mb-2 text-[13px] font-semibold text-neutral-700">
              Rhythm — one height and one gap per group
            </h2>
            <table className="w-full max-w-[680px] border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-neutral-300 text-left text-neutral-500">
                  <th className="py-1.5 font-normal">group</th>
                  <th className="py-1.5 font-normal">n</th>
                  <th className="py-1.5 font-normal">height</th>
                  <th className="py-1.5 font-normal">gap</th>
                </tr>
              </thead>
              <tbody>
                {rhythm.map((r) => (
                    <tr key={r.name} className="border-b border-neutral-200">
                      <td className="py-1.5">{r.name}</td>
                      <td className="py-1.5 tabular-nums text-neutral-500">
                        {r.count} {r.axis}
                      </td>
                      <td className={"py-1.5 tabular-nums " + (r.heights.length > 1 ? "text-red-700" : "text-emerald-700")}>
                        {r.heights.join(" / ")}
                      </td>
                      <td className={"py-1.5 tabular-nums " + (r.gaps.length > 1 ? "text-red-700" : "text-emerald-700")}>
                        {r.gaps.join(" / ") || "—"}
                      </td>
                    </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {parts.length > 0 && (
          <section>
            <h2 className="mb-2 text-[13px] font-semibold text-neutral-700">
              Heights on the {GRID}px grid
              <span className="ml-2 font-normal text-neutral-500">
                position and width reported only
              </span>
            </h2>
            <table className="w-full max-w-[680px] border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-neutral-300 text-left text-neutral-500">
                  <th className="py-1.5 font-normal">part</th>
                  <th className="py-1.5 font-normal">x, y, w, h</th>
                  <th className="py-1.5 font-normal">grid</th>
                </tr>
              </thead>
              <tbody>
                {parts.map(({ name, box, offGrid }) => (
                  <tr key={name} className="border-b border-neutral-200">
                    <td className="py-1.5">{name}</td>
                    <td className="py-1.5 tabular-nums text-neutral-500">
                      {box
                        ? box.map((v, i) => (
                            <span key={i} className={offGrid[i] ? "text-red-700" : undefined}>
                              {v}{i < 3 ? ", " : ""}
                            </span>
                          ))
                        : "not found"}
                    </td>
                    <td className={"py-1.5 " + (offGrid.some(Boolean) || !box ? "text-red-700" : "text-emerald-700")}>
                      {box ? (offGrid.some(Boolean) ? "off" : "ok") : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </div>
  );
}
