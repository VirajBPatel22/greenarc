import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardSubtitle, CardTitle } from "@/components/ui/card";
import { Pill, TierBadge } from "@/components/ui/pill";
import {
  BUTTON_SIZES, BUTTON_STATES, BUTTON_TYPES, buttonSpec,
} from "@/design/specs";

function Section({ title, note, children }: {
  title: string; note?: string; children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-h4 font-semibold text-neutral-1000">{title}</h2>
        {note && <p className="font-body text-sm text-neutral-700">{note}</p>}
      </div>
      {children}
    </section>
  );
}

/**
 * The kit page. Every primitive is shown beside the measurement it was built
 * from, and beside the Figma render of the same component, so replication can
 * be checked rather than asserted.
 */
export default function Kit() {
  return (
    <div className="mx-auto max-w-[1200px] space-y-12 px-8 py-10">
      <header className="space-y-1">
        <div className="flex items-center gap-3">
          <img src="/mark.svg" alt="" className="size-8" />
          <h1 className="text-h3 font-bold text-neutral-1000">Component kit</h1>
        </div>
        <p className="font-body text-neutral-700">
          Built from measurements extracted from the Figma source, not from
          screenshots. Compare against the reference render at the bottom.
        </p>
      </header>

      <Section title="Button" note="4 types × 3 sizes × 4 states, all measured.">
        <Card>
          <CardContent className="space-y-8">
            {BUTTON_SIZES.map((size) => (
              <div key={size} className="space-y-3">
                <p className="font-body text-xs font-semibold uppercase tracking-wide text-neutral-600">
                  {size}
                </p>
                {BUTTON_STATES.map((state) => (
                  <div key={state} className="flex flex-wrap items-center gap-4">
                    <span className="w-20 font-body text-xs text-neutral-600">{state}</span>
                    {BUTTON_TYPES.map((type) => (
                      <Button key={type} variant={type} size={size} forceState={state}>
                        Button
                      </Button>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Measured values</CardTitle>
              <CardSubtitle>Straight from the component set. Nothing here was typed by hand.</CardSubtitle>
            </div>
          </CardHeader>
          <CardContent>
            <table className="w-full font-body text-xs">
              <thead className="text-left text-neutral-600">
                <tr className="border-b border-neutral-300">
                  <th className="py-2">variant</th><th>height</th><th>padding</th>
                  <th>gap</th><th>radius</th><th>border</th><th>type</th>
                </tr>
              </thead>
              <tbody className="text-neutral-800">
                {BUTTON_TYPES.flatMap((t) =>
                  BUTTON_SIZES.map((s) => {
                    const spec = buttonSpec(t, s);
                    return (
                      <tr key={`${t}-${s}`} className="border-b border-neutral-200">
                        <td className="py-1.5 font-medium">{t}/{s}</td>
                        <td>{spec.height}</td>
                        <td>{spec.paddingTop}/{spec.paddingRight}</td>
                        <td>{spec.gap}</td>
                        <td>{String(spec.radius)}</td>
                        <td>{spec.strokeWidth ?? "—"}</td>
                        <td>{spec.text?.size}/{spec.text?.weight}</td>
                      </tr>
                    );
                  }),
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </Section>

      <Section title="Status pills" note="The kit's Running / Warning / Offline, re-stated in the report's vocabulary.">
        <Card><CardContent className="flex flex-wrap gap-3">
          <Pill tone="ok">OK</Pill>
          <Pill tone="leaking">Leaking</Pill>
          <Pill tone="unmeasured">Unmeasured</Pill>
          <Pill tone="critical">Critical</Pill>
          <Pill tone="info">Benchmarked</Pill>
        </CardContent></Card>
      </Section>

      <Section
        title="Provenance badges"
        note="Sit beside the number they describe. T4 is deliberately an unfilled slot."
      >
        <Card><CardContent className="flex flex-wrap items-center gap-6">
          {(["T1", "T2", "T3", "T4"] as const).map((t) => (
            <span key={t} className="inline-flex items-baseline gap-2">
              <span className="text-h4 font-semibold tabular-nums text-neutral-1000">7,894</span>
              <span className="font-body text-sm text-neutral-600">tCO₂e</span>
              <TierBadge tier={t} />
            </span>
          ))}
        </CardContent></Card>
      </Section>

      <Section title="Reference" note="The Figma component set, rendered at 2×. Compare by eye.">
        <Card><CardContent>
          <img src="/figma/button-reference.png" alt="Figma button reference"
               className="w-full rounded-xl border border-neutral-200" />
        </CardContent></Card>
      </Section>
    </div>
  );
}
