import { AlertTriangle, IndianRupee, Leaf, ShieldCheck } from "lucide-react";

import { BenchmarkGauge } from "@/components/dashboard/BenchmarkGauge";
import { ClosureCard } from "@/components/dashboard/ClosureCard";
import { EmissionSplit } from "@/components/dashboard/EmissionSplit";
import { TopLosses } from "@/components/dashboard/TopLosses";
import { Topbar } from "@/components/layout/Topbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardSubtitle, CardTitle } from "@/components/ui/card";
import { Pill } from "@/components/ui/pill";
import { Stat } from "@/components/ui/stat";
import {
  assessment, fmtInr, fmtInt, fmtMonths, fmtPct, fmtT,
} from "@/data/assessment";

export default function Overview() {
  const { facility, emissions, bundle, losses } = assessment;

  return (
    <>
      {/* Computed from a bill, so it says so. Never "live", never "12s ago". */}
      <Topbar
        title={facility.name}
        updated={`${facility.sector.replace(/_/g, " ")} · ${facility.district} · computed from 12 months of billing`}
      />

      <div className="space-y-6 p-8">
        {/* Only three units appear at this level: tCO2e, rupees, % benchmark. */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat
            icon={Leaf}
            label="Annual emissions"
            value={fmtInt(emissions.baselineT)}
            unit="tCO₂e"
            hint="electricity and embodied material"
            tier="T1"
          />
          <Stat
            icon={IndianRupee}
            label="Abatement available"
            value={fmtInr(bundle.annualSaving)}
            unit="per year"
            hint={`${fmtT(bundle.abatementT)} tCO₂e, all self-financing`}
            tone="good"
          />
          <Stat
            icon={AlertTriangle}
            label="Ranked losses"
            value={String(losses.length)}
            hint={`largest is ${fmtT(losses[0].t)} tCO₂e`}
            tone="warn"
          />
          <Stat
            icon={ShieldCheck}
            label="Scheme eligibility"
            value={bundle.clearsThreshold ? "Qualifies" : "Short"}
            hint={`${fmtPct(bundle.energySavingFraction)} energy saving against a ${fmtPct(bundle.threshold, 0)} threshold`}
            tone={bundle.clearsThreshold ? "good" : "bad"}
            tier={bundle.tier}
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="space-y-6 xl:col-span-2">
            <EmissionSplit />
            <TopLosses />
          </div>
          <div className="space-y-6">
            <ClosureCard />
            <BenchmarkGauge />
          </div>
        </div>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Recommended bundle</CardTitle>
              <CardSubtitle>
                Selected from the cheap end of the abatement curve, then extended
                with every remaining measure that pays for itself
              </CardSubtitle>
            </div>
            <Button variant="primary" size="medium">Open advisor</Button>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Abatement", `${fmtT(bundle.abatementT)} tCO₂e`, `${fmtPct(bundle.emissionsSavingFraction)} of baseline`],
                ["Annual saving", fmtInr(bundle.annualSaving), `payback ${fmtMonths(bundle.paybackMonths)}`],
                ["Capital", fmtInr(bundle.capex), `${fmtInr(bundle.netCapex)} after support`],
                ["Energy saving", `${fmtInt(bundle.energySavedKwh)} kWh`, `${fmtPct(bundle.energySavingFraction)} of the bill`],
              ].map(([label, value, hint]) => (
                <div key={label} className="rounded-xl bg-neutral-50 p-4">
                  <p className="font-body text-xs text-neutral-600">{label}</p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-neutral-1000">
                    {value}
                  </p>
                  <p className="font-body text-xs text-neutral-600">{hint}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {bundle.eligible.map((s) => (
                <Pill key={s.key} tone="ok">
                  {s.key === "adeetie" ? "ADEETIE" :
                   s.key === "gujarat_aatmanirbhar" ? "Aatmanirbhar Gujarat" : "SIDBI 4E"}
                  {s.support > 0 && ` · ${fmtInr(s.support)}`}
                </Pill>
              ))}
            </div>

            {/* Surfaced, not hidden. Both are real qualifications on the result. */}
            <ul className="mt-4 space-y-2">
              {bundle.warnings.map((w) => (
                <li
                  key={w}
                  className="flex gap-2 rounded-xl bg-warning-50 p-3 font-body text-xs leading-relaxed text-warning-900"
                >
                  <AlertTriangle className="mt-0.5 size-3.5 shrink-0" strokeWidth={2} />
                  {w}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
