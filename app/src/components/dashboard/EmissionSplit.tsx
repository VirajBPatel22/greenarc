import { Card, CardContent, CardHeader, CardSubtitle, CardTitle } from "@/components/ui/card";
import { TierBadge } from "@/components/ui/pill";
import { assessment, fmtInt, fmtPct, fmtT } from "@/data/assessment";

const TONE = ["bg-brand-500", "bg-danger/70", "bg-warning", "bg-info"];

/**
 * Where the emissions actually sit.
 *
 * This is the single most important chart in the product. Everything the plant
 * switches on is the narrow band; the wide band arrived through the gate as
 * purchased material. It is the reason the brief asks for circular
 * alternatives rather than efficiency measures.
 */
export function EmissionSplit() {
  const { emissions } = assessment;

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Where the emissions are</CardTitle>
          <CardSubtitle>Total {fmtInt(emissions.baselineT)} tCO₂e per annum</CardSubtitle>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="flex h-10 overflow-hidden rounded-xl">
          {emissions.lines.map((l, i) => (
            <div
              key={l.source}
              className={`flex items-center justify-center ${TONE[i % TONE.length]}`}
              style={{ width: `${l.share * 100}%` }}
              title={`${l.source}: ${fmtT(l.t)} tCO₂e`}
            >
              <span className="font-body text-xs font-bold text-white">
                {fmtPct(l.share, 0)}
              </span>
            </div>
          ))}
        </div>

        <ul className="mt-5 space-y-3">
          {emissions.lines.map((l, i) => (
            <li key={l.source} className="flex items-start gap-3">
              <span
                className={`mt-1 size-2.5 shrink-0 rounded-pill ${TONE[i % TONE.length]}`}
              />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-sm font-medium text-neutral-1000">
                  {l.source}
                  <TierBadge tier={l.tier} />
                </p>
                <p className="font-body text-xs text-neutral-600">
                  {fmtInt(l.quantity)} {l.unit} · {l.citation}
                </p>
              </div>
              <p className="shrink-0 text-sm font-bold tabular-nums text-neutral-1000">
                {fmtT(l.t)}
                <span className="ml-1 font-body text-xs font-normal text-neutral-600">
                  tCO₂e
                </span>
              </p>
            </li>
          ))}
        </ul>

        <p className="mt-5 rounded-xl bg-brand-50 p-3 font-body text-xs leading-relaxed text-neutral-800">
          Every motor, compressor and furnace in this facility accounts together
          for{" "}
          <strong className="font-semibold">
            {fmtPct(emissions.lines[emissions.lines.length - 1].share, 0)}
          </strong>{" "}
          of the footprint. The rest arrived through the gate as purchased
          material, which is why intake treats materials as a first-class entity.
        </p>
      </CardContent>
    </Card>
  );
}
