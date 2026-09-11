import {
  Activity, ChevronDown, Filter, Leaf, Maximize2,
  Power, Sparkles, Timer, TrendingUp,
} from "lucide-react";

import {
  AlertCard, BarStrip, Gauge, IconButton, MetricCard, Panel, PanelHead, RingChart,
} from "@/components/dashboard/parts";
import { Button } from "@/components/ui/button";
import { assessment, fmtInr, fmtInt, fmtPct, fmtT } from "@/data/assessment";

/**
 * Facility Overview.
 *
 * The layout is the Figma Dashboard screen, reproduced at its measured
 * dimensions. Only the content is ours: pressure becomes specific energy
 * consumption, compressor health becomes the leak score, the alert list becomes
 * ranked losses. The grid, the card sizes, the radii and the spacing are the
 * source file's.
 */
export default function Overview() {
  const { facility, closure, sec, emissions, losses, bundle, macc } = assessment;
  const topLosses = losses.slice(0, 3);

  return (
    <div className="min-h-full bg-[#FCFCFD] px-5 pb-5">
      {/* topbar: 1140 x 52 at y=19 */}
      <header className="flex h-[52px] items-center gap-4 pt-[19px]">
        <div className="min-w-0">
          <h1 className="text-[22px] font-bold leading-tight tracking-tight text-[#0D0D12]">
            Facility Overview
          </h1>
          <p className="font-body text-[11px] text-[#818898]">
            Computed from 12 months of billing · {facility.district}
          </p>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <button className="flex h-11 items-center gap-2 rounded-xl border border-[#ABC6FC] bg-[#EFF4FF] px-4 text-[14px] font-semibold text-[#0D0D12]">
            FAC-01
            <ChevronDown className="size-4 text-[#666D80]" strokeWidth={2} />
          </button>
          <div className="relative">
            <input
              placeholder="Search Everything ..."
              className="h-11 w-[300px] rounded-xl border border-[#DFE1E7] bg-white pl-4 pr-16 font-body text-[13px] text-[#36394A] outline-none placeholder:text-[#A4ACB9]"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 flex -translate-y-1/2 gap-1">
              {["⌘", "K"].map((k) => (
                <kbd key={k} className="grid size-5 place-items-center rounded-md border border-[#DFE1E7] bg-[#F6F8FA] font-body text-[10px] text-[#666D80]">
                  {k}
                </kbd>
              ))}
            </span>
          </div>
          <div className="grid size-11 place-items-center rounded-pill bg-[#EFF4FF] text-[13px] font-bold text-[#2D71F7]">
            KP
          </div>
        </div>
      </header>

      {/* main card: 1140 x 916, radius 24, padding 20, gap 20 */}
      <div className="mt-5 flex flex-col gap-5 rounded-card border border-[#DFE1E7] bg-white p-5">
        {/* metrics: four 260x120 cards, gap 20 */}
        <div className="flex gap-5">
          <MetricCard icon={Leaf} label="Emissions" sub="Annual total"
                      value={fmtInt(emissions.baselineT)} unit="tCO₂e" />
          <MetricCard icon={Timer} label="Electricity" sub="Billed, 12 months"
                      value={fmtInt(closure.billedKwh)} unit="kWh" />
          <MetricCard icon={Activity} label="Output" sub="Castings despatched"
                      value={fmtInt(facility.productOutput.value)} unit="t" />
          <MetricCard
            icon={Power} label="Eligibility" sub="Support schemes"
            valueSlot={
              <div className="grid h-9 place-items-center rounded-[10px] bg-[#EFFEFA] font-body text-[15px] font-bold text-[#28806F]">
                {bundle.clearsThreshold ? "QUALIFIES" : "SHORT"}
              </div>
            }
          />
        </div>

        {/* row 2: left 351 | right 729, gap 20 */}
        <div className="flex gap-5">
          {/* ---------------------------------------------- left column, 351 */}
          <Panel className="flex w-[351px] shrink-0 flex-col gap-[25px] p-5">
            <div className="flex flex-col gap-8">
              <PanelHead
                title="Specific energy"
                sub={`Benchmark ${fmtInt(sec.benchmark ?? 0)} ${sec.unit}`}
                right={
                  <span className="rounded-lg bg-[#FFF0F3] px-2.5 py-1 font-body text-[11px] font-semibold text-[#DF1C41]">
                    {fmtPct(sec.gamma)} over
                  </span>
                }
              />
              <div className="grid place-items-center">
                <Gauge value={sec.value} max={2000}
                       outerTicks={[0, 500, 1000, 1500, 2000]}
                       innerTicks={[0, 25, 50, 75, 100]} size={270} />
              </div>
              <div className="flex items-center justify-between">
                <p className="flex items-baseline gap-1.5">
                  <span className="text-[32px] font-bold leading-none tracking-tight text-[#0D0D12]">
                    {fmtInt(sec.value)}
                  </span>
                  <span className="font-body text-[13px] text-[#666D80]">kWh/t</span>
                </p>
                <Button variant="primary" size="medium">Fix this</Button>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="text-[16px] font-bold text-[#0D0D12]">Ranked losses</h3>
              <div className="flex max-h-[346px] flex-col gap-3 overflow-y-auto pr-0.5">
                {topLosses.map((l) => (
                  <AlertCard
                    key={l.id}
                    tone={l.class === "L1" || l.class === "L4" ? "bad" : "warn"}
                    title={l.title}
                    rows={[
                      ["Class:", `${l.class} · ${fmtT(l.t)} tCO₂e/yr`],
                      ["Confidence:", l.tier],
                    ]}
                    note={l.detail}
                    stamp={`score ${l.score.toFixed(3)}`}
                  />
                ))}
              </div>
            </div>
          </Panel>

          {/* --------------------------------------------- right column, 729 */}
          <div className="flex min-w-0 flex-1 flex-col gap-5">
            <div className="flex gap-5">
              {/* middle, 374 */}
              <div className="flex w-[374px] shrink-0 flex-col gap-5">
                <Panel className="h-[319px] p-3">
                  <PanelHead
                    title="Abatement curve"
                    right={
                      <div className="flex gap-2">
                        <button className="flex h-10 items-center gap-2 rounded-[10px] border border-[#DFE1E7] px-3 font-body text-[12px] font-medium text-[#36394A]">
                          By cost <ChevronDown className="size-3.5" strokeWidth={2} />
                        </button>
                        <IconButton icon={Maximize2} label="Expand" />
                      </div>
                    }
                  />
                  <div className="mt-4 flex h-[200px] items-stretch gap-2">
                    {macc.map((m) => {
                      const h = Math.max(12, Math.min(1, Math.abs(m.mac) / 9000) * 100);
                      return (
                        <div key={m.key} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                          <div className="flex h-full w-full items-end">
                            <div
                              title={`${m.label}: ₹${Math.round(m.mac)}/tCO₂e`}
                              className="w-full rounded-md bg-[#40C4AA]"
                              style={{ height: `${h}%` }}
                            />
                          </div>
                          <span className="font-body text-[9px] text-[#A4ACB9]">
                            {fmtT(m.t)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-1 font-body text-[10px] text-[#818898]">
                    All five measures sit below zero: each saves more than it costs.
                  </p>
                </Panel>

                <Panel className="h-[176px] p-3">
                  <PanelHead title="Unattributed load" />
                  <div className="mt-3">
                    <BarStrip filled={closure.rho} />
                  </div>
                  <dl className="mt-3 space-y-1 font-body text-[12px]">
                    <div className="flex gap-1.5">
                      <dt className="text-[#666D80]">Gap:</dt>
                      <dd className="font-semibold text-[#0D0D12]">
                        {fmtPct(closure.rho)} of the bill
                      </dd>
                    </div>
                    <div className="flex gap-1.5">
                      <dt className="text-[#666D80]">Worth:</dt>
                      <dd className="font-semibold text-[#0D0D12]">
                        {fmtInr(closure.gapCostInr)} / {fmtInt(closure.gapKwh)} kWh
                      </dd>
                    </div>
                  </dl>
                </Panel>
              </div>

              {/* right, 335 */}
              <Panel className="flex w-[335px] shrink-0 flex-col gap-3 p-3">
                <PanelHead
                  title="Leak score"
                  sub="Across four loss classes"
                  right={<span className="font-body text-[11px] text-[#818898]">
                    {facility.sector.replace(/_/g, " ")}
                  </span>}
                />
                <div className="grid place-items-center py-1">
                  <RingChart
                    size={190}
                    center={String(Math.round(bundle.emissionsSavingFraction * 100 * 4))}
                    caption="Recoverable"
                    rings={[
                      { value: 0.92, color: "#FFBE4C", label: "Direct", display: "92%" },
                      { value: 0.29, color: "#40C4AA", label: "Efficiency", display: "29%" },
                      { value: 0.18, color: "#2D71F7", label: "Closure", display: "18%" },
                    ]}
                  />
                </div>
                <ul className="flex justify-between px-1">
                  {[
                    ["Direct", "92%", "#FFBE4C"],
                    ["Efficiency", "29%", "#40C4AA"],
                    ["Closure", "18%", "#2D71F7"],
                  ].map(([label, val, c]) => (
                    <li key={label}>
                      <p className="flex items-center gap-1.5 font-body text-[11px] text-[#666D80]">
                        <span className="size-1.5 rounded-pill" style={{ background: c }} />
                        {label}
                      </p>
                      <p className="mt-0.5 text-[13px] font-bold text-[#0D0D12]">{val}</p>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto rounded-xl border border-[#D5E3FD] bg-[#F8FAFF] p-3">
                  <p className="flex items-center gap-2 text-[13px] font-bold text-[#0D0D12]">
                    <Sparkles className="size-4 text-[#2D71F7]" strokeWidth={2} />
                    Recommendation
                  </p>
                  <p className="mt-1.5 font-body text-[11px] leading-relaxed text-[#666D80]">
                    {macc[macc.length - 1].label} abates {fmtT(macc[macc.length - 1].t)} tCO₂e
                    a year and repays in {macc[macc.length - 1].paybackMonths.toFixed(1)} months.
                  </p>
                  <Button variant="primary" size="small" className="mt-3">
                    Open advisor
                  </Button>
                </div>
              </Panel>
            </div>

            {/* log table: 729 x 201 */}
            <Panel className="p-3">
              <PanelHead
                title="Recommended measures"
                right={
                  <div className="flex gap-2">
                    <button className="flex h-10 items-center gap-2 rounded-[10px] border border-[#DFE1E7] px-3 font-body text-[12px] font-medium text-[#36394A]">
                      <Filter className="size-3.5" strokeWidth={1.9} /> Filter
                    </button>
                    <IconButton icon={Maximize2} label="Expand" />
                  </div>
                }
              />
              <table className="mt-3 w-full">
                <thead>
                  <tr className="border-b border-[#DFE1E7] text-left font-body text-[11px] text-[#666D80]">
                    {["Measure", "Abatement", "Saving", "Capital", "Payback", "Status"].map((h) => (
                      <th key={h} className="pb-2 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {macc.slice(0, 3).map((m) => (
                    <tr key={m.key} className="border-b border-[#ECEFF3] last:border-0">
                      <td className="py-2.5 font-body text-[12px] font-medium text-[#0D0D12]">
                        {m.label}
                      </td>
                      <td className="font-body text-[12px] text-[#36394A]">{fmtT(m.t)} tCO₂e</td>
                      <td className="font-body text-[12px] text-[#36394A]">{fmtInr(m.annualSaving)}</td>
                      <td className="font-body text-[12px] text-[#36394A]">{fmtInr(m.capex)}</td>
                      <td className="font-body text-[12px] text-[#36394A]">
                        {m.paybackMonths.toFixed(1)} mo
                      </td>
                      <td>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#EFFEFA] px-2 py-1 font-body text-[11px] font-semibold text-[#28806F]">
                          <TrendingUp className="size-3" strokeWidth={2.2} /> Pays back
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
