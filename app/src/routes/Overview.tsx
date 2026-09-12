import { ChartLineDown, Leaf, SealCheck, Sparkle } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import {
  MetricCard, MetricPill, MetricRow, MetricValue,
} from "@/components/dashboard/MetricCard";
import { assessment, fmtInr, fmtPct, fmtT } from "@/data/assessment";

/**
 * Facility Overview — the card from Figma node `20165:34889`, on the sizes in
 * `design/layout.ts`.
 *
 * Components land here one at a time as each passes its check route, so what is
 * on screen is always what has been audited.
 *
 * Built: the metric row (`/check/metrics`), inside the sidebar and header
 * (`/check/sidebar`, `/check/topbar`).
 *
 * Next: the gauge, the cycle grid, the ring chart and the log table.
 */
export default function Overview() {
  return (
    <main className="flex min-h-[560px] flex-1 flex-col gap-5 rounded-2xl bg-white p-5">
      <Metrics />
      <Pending />
    </main>
  );
}

/**
 * The source's four cards are Temperature, Runtime, Output and Status. These
 * are the four figures that decide whether anything gets done, in the only
 * units allowed at this level: tCO₂e, rupees, and a percentage against a
 * benchmark. Every one is real engine output and carries its provenance tier.
 *
 * The fourth keeps the source's shape — a label with no subtitle over a
 * full-width tinted pill — because the answer there is a verdict, not a number.
 */
function Metrics() {
  const { emissions, sec, bundle } = assessment;
  const schemes = bundle.eligible.length;

  return (
    <MetricRow>
      <MetricCard icon={Leaf} label="Emissions" sub="Electricity and material">
        <MetricValue value={fmtT(emissions.baselineT)} unit="tCO₂e / yr" tier="T1" />
      </MetricCard>

      <MetricCard
        icon={ChartLineDown}
        label="Specific energy"
        sub={`${sec.value.toLocaleString("en-IN")} vs ${sec.benchmark?.toLocaleString("en-IN")} ${sec.unit}`}
      >
        <MetricValue value={fmtPct(sec.gamma)} unit="over benchmark" tier={sec.tier} />
      </MetricCard>

      <MetricCard
        icon={Sparkle}
        label="Identified saving"
        sub={`${bundle.qualifyingKeys.length} of ${bundle.keys.length} measures qualify`}
      >
        <MetricValue value={fmtInr(bundle.annualSaving)} unit="per yr" tier={bundle.tier} />
      </MetricCard>

      <MetricCard icon={SealCheck} label="Scheme support">
        <MetricPill tone={schemes > 0 ? "good" : "warn"}>
          {schemes > 0 ? "QUALIFIES" : "NOT ELIGIBLE"}
        </MetricPill>
      </MetricCard>
    </MetricRow>
  );
}

function Pending() {
  return (
    <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[#DFE1E7]">
      <div className="max-w-[380px] px-6 py-10 text-center">
        <p className="text-[14px] font-semibold leading-6 text-[#0D0D12]">
          The rest is still to come
        </p>
        <p className="mt-1 text-[13px] leading-5 text-[#6F6F6F]">
          The gauge, the cycle grid, the ring chart and the log table go in one
          at a time, each audited before the next starts.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {[
            ["/check/sidebar", "Sidebar"],
            ["/check/topbar", "Header"],
            ["/check/metrics", "Metrics"],
          ].map(([to, label]) => (
            <Link
              key={to} to={to}
              className="rounded-md border border-[#DFE1E7] px-2.5 py-1.5 text-[12px] text-[#43485A] hover:bg-[#F6F8FA]"
            >
              {label} check
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
