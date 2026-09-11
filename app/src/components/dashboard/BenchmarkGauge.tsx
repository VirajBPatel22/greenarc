import { Card, CardContent, CardHeader, CardSubtitle, CardTitle } from "@/components/ui/card";
import { TierBadge } from "@/components/ui/pill";
import { assessment, fmtInt, fmtPct } from "@/data/assessment";

/**
 * Replaces the kit's pressure gauge. A pressure reading is an instrument
 * output; the gap to sector good practice is a statement that justifies
 * investment.
 */
export function BenchmarkGauge() {
  const { sec } = assessment;
  const max = Math.max(sec.value, sec.benchmark ?? 0) * 1.18;
  const pct = (v: number) => `${(v / max) * 100}%`;

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Specific energy consumption</CardTitle>
          <CardSubtitle>Against published good practice for the sector</CardSubtitle>
        </div>
        <TierBadge tier={sec.tier} />
      </CardHeader>
      <CardContent className="pt-4">
        <p className="flex flex-wrap items-baseline gap-2">
          <span className="text-h2 font-bold tabular-nums tracking-tight text-neutral-1000">
            {fmtInt(sec.value)}
          </span>
          <span className="font-body text-sm text-neutral-600">{sec.unit}</span>
          <span className="ml-auto rounded-pill bg-danger-50 px-2.5 py-1 text-xs font-semibold text-danger-700 ring-1 ring-inset ring-danger-200">
            {fmtPct(sec.gamma)} above benchmark
          </span>
        </p>

        <div className="relative mt-6 h-3 rounded-pill bg-neutral-200">
          <div
            className="absolute inset-y-0 left-0 rounded-pill bg-danger/80"
            style={{ width: pct(sec.value) }}
          />
          {sec.benchmark != null && (
            <div
              className="absolute inset-y-[-6px] w-0.5 bg-neutral-1000"
              style={{ left: pct(sec.benchmark) }}
            />
          )}
          {sec.bestObserved != null && (
            <div
              className="absolute inset-y-[-6px] w-0.5 bg-success"
              style={{ left: pct(sec.bestObserved) }}
            />
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 font-body text-xs text-neutral-700">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-pill bg-danger/80" /> this facility
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-0.5 bg-neutral-1000" /> good practice{" "}
            {fmtInt(sec.benchmark ?? 0)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-0.5 bg-success" /> best observed{" "}
            {fmtInt(sec.bestObserved ?? 0)}
          </span>
        </div>

        <p className="mt-4 rounded-xl bg-neutral-50 p-3 font-body text-xs leading-relaxed text-neutral-700">
          Reaching good practice would recover about{" "}
          <strong className="font-semibold text-neutral-1000">
            {fmtInt(sec.recoverableKwh)} kWh
          </strong>{" "}
          a year. Benchmark: {sec.citation}.
        </p>
      </CardContent>
    </Card>
  );
}
