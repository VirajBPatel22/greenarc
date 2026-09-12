import type { ReactNode } from 'react';

import { Card, CardContent } from '@/components/base-ui/card';
import SectionIntro, { TitleAccent } from '@/components/ui/section-intro';
import { cn } from '@/lib/utils';
import { HiExclamationTriangle } from 'react-icons/hi2';

/** Shared shell for the raised panel inside each card. */
const panelClass =
  'flex min-h-panel flex-col justify-between gap-7 rounded-panel bg-background p-5 shadow-panel';

/** What the panel plots, and which engine module produced it. */
function PanelHead({ label, tag }: { label: string; tag: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/50 pb-3">
      <span className="text-caption font-medium text-muted-foreground">
        {label}
      </span>
      <span className="font-mono text-[0.62rem] tracking-eyebrow text-muted-foreground/70">
        {tag}
      </span>
    </div>
  );
}

/**
 * A stat-tile value.
 *
 * Proportional figures on purpose: `tabular-nums` gives every digit the width of
 * a zero, which makes a large number read loose. Tabular is for columns, below.
 */
function Stat({
  value,
  unit,
  note,
  tone = 'ink',
}: {
  value: string;
  unit?: string;
  note: ReactNode;
  tone?: 'ink' | 'bad';
}) {
  return (
    <div>
      <p className="flex items-baseline gap-1.5">
        <span
          className={cn(
            'text-[2.5rem] leading-none font-semibold tracking-[-0.035em]',
            tone === 'bad' ? 'text-destructive' : 'text-foreground',
          )}
        >
          {value}
        </span>
        {unit && (
          <span className="text-sm font-medium text-muted-foreground">
            {unit}
          </span>
        )}
      </p>
      <p className="mt-2.5 text-caption leading-snug text-muted-foreground">
        {note}
      </p>
    </div>
  );
}

/**
 * One row of a ranked bar set.
 *
 * Two tones, two jobs. A single-series magnitude chart (the equipment draw) is
 * one hue for every bar — colouring bars darker-where-bigger would burn the
 * only free channel on information the length already carries. The de-emphasis
 * neutral is for *context* series only: the benchmarks you are measured
 * against. Either way the value is written out, so the bar is never the only
 * way to read it.
 */
function BarRow({
  name,
  value,
  pct,
  tone = 'accent',
}: {
  name: string;
  value: string;
  pct: number;
  tone?: 'accent' | 'context';
}) {
  const accent = tone === 'accent';
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span
          className={cn(
            'text-caption',
            accent ? 'font-medium text-foreground' : 'text-muted-foreground',
          )}
        >
          {name}
        </span>
        <span className="font-mono text-caption tabular-nums text-foreground">
          {value}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 w-full rounded-[2px] bg-mark-track">
        <div
          className={cn(
            'h-full rounded-r-[3px]',
            accent ? 'bg-mark' : 'bg-mark-muted',
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

const equipment = [
  { name: 'Melting furnace', kwh: 475_200 },
  { name: 'Holding furnace', kwh: 108_000 },
  { name: 'Compressor', kwh: 81_744 },
  { name: 'Auxiliary', kwh: 15_000 },
];

const ATTRIBUTED = 731_808;
const UNACCOUNTED = 156_192;

const leakClasses = [
  { code: 'L2', name: 'Efficiency', pct: 28.7 },
  { code: 'L4', name: 'Closure', pct: 17.6, emphasis: true },
  { code: 'L3', name: 'Circularity', pct: 11.2 },
];

export default function Features4() {
  return (
    <section
      id="features"
      className="flex w-full scroll-mt-header flex-col items-center justify-center px-7 pt-section pb-16 sm:px-12 lg:px-gutter"
    >
      <SectionIntro
        title={
          <>
            Diagnostic depth that <TitleAccent>actually matters</TitleAccent>
          </>
        }
        lede="Five modules that together do what no carbon calculator has: find the gap between what you consume and what you pay for."
      />

      <div className="mt-16 grid w-full max-w-6xl items-stretch gap-6 md:grid-cols-3">
        {/* --- F3 · closure gap — leads with a part-to-whole ------------- */}
        <Card className="flex h-full flex-col rounded-card bg-card p-0 shadow-hairline">
          <CardContent className="flex h-full flex-col gap-8 p-4">
            <div className="px-2 pt-4">
              <h3 className="text-2xl font-semibold tracking-[-0.02em] text-foreground">
                Energy Balance Closure
              </h3>
              <p className="mt-2.5 text-md/6 text-pretty text-muted-foreground">
                We compute what your equipment should draw, then reconcile it
                against the meter. The gap is a leak — found without a sensor.
              </p>
            </div>

            <div className={panelClass}>
              <PanelHead label="Attributed vs billed" tag="F3" />

              <Stat
                value="17.6%"
                note="of the July bill is unaccounted for"
                tone="bad"
              />

              {/* Two steps of one hue, split by a 2px surface gap. Absence is
                  a lighter step, not a rival colour — and both ends are
                  labelled, so the bar is never the only way to read it. */}
              <div>
                <div
                  className="flex h-2.5 gap-[2px]"
                  role="img"
                  aria-label={`Billed 888,000 kWh: ${ATTRIBUTED.toLocaleString()} attributed, ${UNACCOUNTED.toLocaleString()} unaccounted`}
                >
                  <div
                    className="rounded-l-[3px] bg-mark"
                    style={{ flexGrow: ATTRIBUTED }}
                  />
                  <div
                    className="rounded-r-[3px] bg-mark-soft"
                    style={{ flexGrow: UNACCOUNTED }}
                  />
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-3 text-caption">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span
                      aria-hidden
                      className="size-2 shrink-0 rounded-[2px] bg-mark"
                    />
                    Attributed
                    <span className="font-mono tabular-nums text-foreground">
                      731,808
                    </span>
                  </span>
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span
                      aria-hidden
                      className="size-2 shrink-0 rounded-[2px] bg-mark-soft"
                    />
                    Unaccounted
                    <span className="font-mono tabular-nums text-foreground">
                      156,192
                    </span>
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                {equipment.map((item) => (
                  <BarRow
                    key={item.name}
                    name={item.name}
                    value={item.kwh.toLocaleString()}
                    pct={(item.kwh / equipment[0].kwh) * 100}
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* --- F4 · benchmark — emphasis: yours vs context --------------- */}
        <Card className="flex h-full flex-col rounded-card bg-card p-0 shadow-hairline">
          <CardContent className="flex h-full flex-col gap-8 p-4">
            <div className="px-2 pt-4">
              <h3 className="text-2xl font-semibold tracking-[-0.02em] text-foreground">
                SEC Benchmark Gap
              </h3>
              <p className="mt-2.5 text-md/6 text-pretty text-muted-foreground">
                Specific Energy Consumption per tonne of good castings, set
                against BEE cluster data for your sector.
              </p>
            </div>

            <div className={panelClass}>
              <PanelHead label="SEC vs sector norm" tag="F4" />

              <Stat
                value="+28.7%"
                note="above the norm for your cluster"
                tone="bad"
              />

              {/* Emphasis, not categorical: your bar carries the accent, the
                  two benchmarks are context. */}
              <div className="space-y-4">
                <BarRow name="Your SEC" value="1,480" pct={100} />
                <BarRow
                  name="Sector norm"
                  value="1,150"
                  pct={77.7}
                  tone="context"
                />
                <BarRow
                  name="Best-in-class"
                  value="550"
                  pct={37.2}
                  tone="context"
                />
              </div>

              <p className="text-caption text-muted-foreground">
                kWh per tonne of good castings
              </p>
            </div>
          </CardContent>
        </Card>

        {/* --- F5 · taxonomy — a table, not another hero number ---------- */}
        <Card className="flex h-full flex-col rounded-card bg-card p-0 shadow-hairline">
          <CardContent className="flex h-full flex-col gap-8 p-4">
            <div className="px-2 pt-4">
              <h3 className="text-2xl font-semibold tracking-[-0.02em] text-foreground">
                Leak Taxonomy
              </h3>
              <p className="mt-2.5 text-md/6 text-pretty text-muted-foreground">
                Every loss is classified, scored and ranked, so you know which
                gap is worth closing first.
              </p>
            </div>

            <div className={panelClass}>
              <PanelHead label="Classified losses" tag="F5" />

              <ul className="space-y-2">
                {leakClasses.map((leak) => (
                  <li
                    key={leak.code}
                    className={cn(
                      'rounded-[0.6rem] px-3 py-3',
                      leak.emphasis && 'bg-muted',
                    )}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="flex items-baseline gap-2">
                        <span className="font-mono text-[0.62rem] tracking-eyebrow text-muted-foreground">
                          {leak.code}
                        </span>
                        <span
                          className={cn(
                            'text-caption',
                            leak.emphasis
                              ? 'font-medium text-foreground'
                              : 'text-muted-foreground',
                          )}
                        >
                          {leak.name}
                        </span>
                      </span>
                      <span className="font-mono text-caption tabular-nums text-foreground">
                        {leak.pct}%
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full rounded-[2px] bg-mark-track">
                      <div
                        className={cn(
                          'h-full rounded-r-[3px]',
                          leak.emphasis ? 'bg-mark' : 'bg-mark-muted',
                        )}
                        style={{ width: `${(leak.pct / 28.7) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>

              <p className="flex items-start gap-2 text-caption leading-snug text-muted-foreground">
                <HiExclamationTriangle
                  aria-hidden
                  className="mt-px h-3.5 w-3.5 shrink-0 text-destructive"
                />
                <span>
                  <span className="font-medium text-foreground">
                    L4 closure
                  </span>{' '}
                  is the class no calculator reports — and it needs no
                  instrumentation.
                </span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
