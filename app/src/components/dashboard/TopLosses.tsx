import { Card, CardContent, CardHeader, CardSubtitle, CardTitle } from "@/components/ui/card";
import { Pill, TierBadge, type PillTone } from "@/components/ui/pill";
import { assessment, fmtT } from "@/data/assessment";

/**
 * Replaces the kit's Alert Information list.
 *
 * The kit alerted on pressure excursions. These are ranked losses, and each one
 * exposes the four score components, so the ordering can be taken apart rather
 * than trusted.
 */
const CLASS_LABEL: Record<string, string> = {
  L1: "Direct",
  L2: "Efficiency",
  L3: "Circularity",
  L4: "Closure",
};

const CLASS_TONE: Record<string, PillTone> = {
  L1: "critical",
  L2: "leaking",
  L3: "info",
  L4: "critical",
};

export function TopLosses() {
  const { losses } = assessment;

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Ranked losses</CardTitle>
          <CardSubtitle>
            Scored on magnitude, benchmark gap, recoverability and actionability
          </CardSubtitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 pt-4">
        {losses.map((l, i) => (
          <article
            key={l.id}
            className="rounded-xl border border-neutral-300 bg-white p-4"
          >
            <div className="flex items-start gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-pill bg-neutral-100 font-body text-xs font-bold text-neutral-800">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-sm font-semibold text-neutral-1000">
                    {l.title}
                  </h4>
                  <Pill tone={CLASS_TONE[l.class]} dot={false}>
                    {l.class} {CLASS_LABEL[l.class]}
                  </Pill>
                  <TierBadge tier={l.tier} />
                </div>
                <p className="mt-1.5 font-body text-xs leading-relaxed text-neutral-700">
                  {l.detail}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-base font-bold tabular-nums text-neutral-1000">
                  {fmtT(l.t)}
                </p>
                <p className="font-body text-[10px] text-neutral-600">tCO₂e/yr</p>
              </div>
            </div>

            {/* The score is inspectable: every term is shown. */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-neutral-200 pt-2.5">
              <span className="font-body text-[10px] font-semibold uppercase tracking-wide text-neutral-600">
                score {l.score.toFixed(3)}
              </span>
              {Object.entries(l.components).map(([k, v]) => (
                <span key={k} className="inline-flex items-center gap-1.5">
                  <span className="font-body text-[10px] text-neutral-600">{k}</span>
                  <span className="h-1 w-10 overflow-hidden rounded-pill bg-neutral-200">
                    <span
                      className="block h-full rounded-pill bg-brand-400"
                      style={{ width: `${v * 100}%` }}
                    />
                  </span>
                </span>
              ))}
            </div>
          </article>
        ))}
      </CardContent>
    </Card>
  );
}
