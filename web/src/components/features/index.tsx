import { Card, CardContent } from '@/components/base-ui/card';
import { cn } from '@/lib/utils';
import SectionIntro, { TitleAccent } from '@/components/ui/section-intro';

import {
  HiSignal,
  HiUsers,
  HiChartBar,
  HiArrowTrendingUp,
  HiClock,
  HiExclamationTriangle,
} from 'react-icons/hi2';

/** Shared shell for the raised panel inside each card. */
const panelClass =
  'flex min-h-panel flex-col justify-between gap-6 rounded-panel bg-background p-5 shadow-panel';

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
        {/* --- F3 Energy balance closure --------------------------------- */}
        <Card className="flex h-full flex-col rounded-card bg-card p-0 shadow-hairline">
          <CardContent className="flex h-full flex-col gap-8 p-4">
            <div className="px-2 pt-4 text-center">
              <h3 className="text-2xl font-semibold text-foreground">
                Energy Balance Closure
              </h3>
              <p className="mt-2 text-md/6 text-pretty text-muted-foreground">
                We compute what your equipment should draw, then reconcile it
                against the meter. The gap is a leak — found without a sensor.
              </p>
            </div>

            <div className={panelClass}>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <HiSignal className="h-4 w-4 text-primary" />
                  Equipment draw vs meter
                </span>
                <span className="text-xs text-primary">F3</span>
              </div>

              <div className="flex items-end justify-between">
                <div className="text-4xl font-semibold tabular-nums text-foreground">
                  888,000
                </div>
                <div className="text-sm text-destructive">17.6% gap</div>
              </div>

              <div className="flex h-24 items-end gap-2">
                {[
                  { label: 'Melting furnace', kwh: 475_200 },
                  { label: 'Holding furnace', kwh: 108_000 },
                  { label: 'Compressor', kwh: 81_744 },
                  { label: 'Auxiliary', kwh: 15_000 },
                  { label: 'Unaccounted', kwh: 156_192 },
                ].map((bar) => (
                  <div
                    key={bar.label}
                    title={`${bar.label}: ${bar.kwh.toLocaleString()} kWh`}
                    className={cn(
                      'min-h-[3px] w-full rounded-md',
                      bar.label === 'Unaccounted'
                        ? 'bg-destructive/70'
                        : 'bg-primary',
                    )}
                    style={{ height: `${(bar.kwh / 475_200) * 100}%` }}
                  />
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-muted p-3">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <HiClock className="h-3 w-3" />
                    Attributed
                  </div>
                  <div className="mt-1 text-lg font-medium tabular-nums text-foreground">
                    731,808
                  </div>
                </div>
                <div className="rounded-lg bg-muted p-3">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <HiExclamationTriangle className="h-3 w-3" />
                    Unaccounted
                  </div>
                  <div className="mt-1 text-lg font-medium tabular-nums text-destructive">
                    156,192
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* --- F4 Benchmark gap ------------------------------------------ */}
        <Card className="flex h-full flex-col rounded-card bg-card p-0 shadow-hairline">
          <CardContent className="flex h-full flex-col gap-8 p-4">
            <div className="px-2 pt-4 text-center">
              <h3 className="text-2xl font-semibold text-foreground">
                SEC Benchmark Gap
              </h3>
              <p className="mt-2 text-md/6 text-pretty text-muted-foreground">
                Specific Energy Consumption per tonne of good castings, set
                against BEE cluster data for your sector.
              </p>
            </div>

            <div className={panelClass}>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <HiUsers className="h-4 w-4 text-primary" />
                  SEC vs sector norm
                </span>
                <span className="text-xs text-muted-foreground">
                  kWh / tonne
                </span>
              </div>

              <div className="flex items-center justify-center">
                <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-8 border-primary/20">
                  <div className="absolute h-full w-full rotate-45 rounded-full border-8 border-primary border-t-transparent" />
                  <span className="text-xl font-semibold tabular-nums text-foreground">
                    28.7%
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { name: 'Your SEC', value: '1,480' },
                  { name: 'Sector norm', value: '1,150' },
                  { name: 'Best-in-class', value: '550' },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-muted-foreground">{item.name}</span>
                    <span className="font-medium tabular-nums text-foreground">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <div className="h-2 flex-1 rounded-full bg-primary" />
                <div className="h-2 flex-1 rounded-full bg-primary/60" />
                <div className="h-2 flex-1 rounded-full bg-primary/30" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* --- F5 Leak taxonomy ------------------------------------------ */}
        <Card className="flex h-full flex-col rounded-card bg-card p-0 shadow-hairline">
          <CardContent className="flex h-full flex-col gap-8 p-4">
            <div className="px-2 pt-4 text-center">
              <h3 className="text-2xl font-semibold text-foreground">
                Leak Taxonomy
              </h3>
              <p className="mt-2 text-md/6 text-pretty text-muted-foreground">
                Every loss is classified, scored and ranked, so you know which
                gap is worth closing first.
              </p>
            </div>

            <div className={panelClass}>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <HiChartBar className="h-4 w-4 text-primary" />
                  Leak classes
                </span>
                <span className="rounded-3xl border border-primary/20 bg-primary/5 px-2 py-0.5 text-xs text-primary">
                  F5
                </span>
              </div>

              <div className="text-5xl font-semibold text-foreground">L4</div>

              <div className="space-y-4">
                {[
                  { label: 'L2 Efficiency', value: 28.7 },
                  { label: 'L4 Closure', value: 17.6 },
                  { label: 'L3 Circularity', value: 11.2 },
                ].map((item, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{item.label}</span>
                      <span>{item.value}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted">
                      <div
                        className="h-2 rounded-full bg-primary"
                        style={{ width: `${item.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between rounded-lg bg-muted p-3 text-sm">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <HiArrowTrendingUp className="h-4 w-4" />
                  Differentiator
                </span>
                <span className="font-medium text-primary">Zero sensors</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
