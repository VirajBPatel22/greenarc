import { useState } from 'react';

import SectionIntro, { TitleAccent } from '@/components/ui/section-intro';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';

import Map from './map';

interface Bento2Props {
  className?: string;
}

const bentoCardClass = cn(
  'group relative flex flex-col justify-between overflow-hidden rounded-card bg-card p-4 duration-300 antialiased lg:p-6',
  'shadow-bento',
);

/**
 * The clusters CEEW surveyed, as map pins.
 *
 * Portraits come from the project's own licensed kit (`design/assets`), cropped
 * to 144px — the pin renders at 36px, so anything larger is wasted bytes. The
 * cluster name rides along as the tooltip and the screen-reader label, so a pin
 * still says *where* it is and identity is never carried by the image alone.
 */
const clusters = [
  {
    name: 'Rajkot — foundry',
    img: '/clusters/rajkot.jpg',
    top: '10%',
    left: '15%',
    delay: 0,
  },
  {
    name: 'Morbi — ceramics',
    img: '/clusters/morbi.jpg',
    top: '35%',
    left: '35%',
    delay: 0.4,
  },
  {
    name: 'Surat — textiles',
    img: '/clusters/surat.jpg',
    top: '5%',
    left: '60%',
    delay: 0.2,
  },
  {
    name: 'Ludhiana — engineering',
    img: '/clusters/ludhiana.jpg',
    top: '25%',
    left: '85%',
    delay: 0.6,
  },
];

export default function Bento2({ className }: Bento2Props) {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  return (
    <section
      className={cn(
        'flex h-full w-full scroll-mt-header flex-col items-center justify-center px-7 pt-16 pb-section font-sans antialiased sm:px-12 lg:px-gutter',
        className,
      )}
      id="how-it-works"
    >
      <SectionIntro
        title={
          <>
            Answers you can <TitleAccent>take to a lender</TitleAccent>
          </>
        }
        lede="Costed interventions with real payback, a trust tier on every number, and scheme eligibility checked for you — built for the clusters where India's SMEs actually are."
      />

      <div className="mt-16 grid w-full max-w-6xl grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card 1: Top Left (Large) */}
        <div
          className={cn(
            bentoCardClass,
            'min-h-panel flex-col justify-end md:col-span-2',
          )}
          onMouseEnter={() => setHoveredCard(1)}
          onMouseLeave={() => setHoveredCard(null)}
        >
          {/* Visual Container */}
          <div className="relative z-10 flex w-full flex-1 items-start justify-center overflow-visible">
            <motion.div className="flex w-full flex-col">
              {/* Dashboard Header */}
              <div className="mb-8 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                    Annual saving identified
                  </span>
                  <span className="text-2xl font-bold tabular-nums">
                    ₹18.4L{' '}
                    <span className="text-sm font-medium text-muted-foreground">
                      per year
                    </span>
                  </span>
                </div>
              </div>

              {/* Bar Chart */}
              <div className="flex h-30 items-end gap-1.5 overflow-hidden">
                {[95, 88, 80, 72, 66, 58, 50, 43, 36, 28, 20, 12].map(
                  (height, i) => (
                    <motion.div
                      key={i}
                      className="w-full rounded-t-sm bg-primary"
                      initial={{ height: `${height}%` }}
                      animate={
                        hoveredCard === 1
                          ? {
                              height: [
                                `${height}%`,
                                `${Math.max(15, height - 30)}%`,
                                `${height}%`,
                              ],
                            }
                          : { height: `${height}%` }
                      }
                      transition={{
                        duration: 2,
                        repeat: hoveredCard === 1 ? Infinity : 0,
                        delay: i * 0.05,
                        ease: 'easeInOut',
                      }}
                    />
                  ),
                )}
              </div>
            </motion.div>
          </div>

          {/* Text Content (Bottom Left) */}
          <div className="relative z-10 flex flex-col gap-2 pt-4">
            <h3 className="text-xl font-semibold text-foreground">
              Costed Repair Plan
            </h3>
            <p className="max-w-sm text-sm text-pretty text-muted-foreground">
              Circular interventions ranked cheapest-first on a MACC curve, each
              with capex, payback and the subsidy paperwork pre-filled.
            </p>
          </div>
        </div>

        {/* Card 2: Top Right (Small) */}
        <div
          className={cn(
            bentoCardClass,
            'min-h-panel flex-col justify-start md:col-span-1',
          )}
          onMouseEnter={() => setHoveredCard(2)}
          onMouseLeave={() => setHoveredCard(null)}
        >
          {/* Text Content (Top Left) */}
          <div className="relative z-10 flex flex-col gap-2 pb-4">
            <h3 className="text-xl font-semibold text-foreground">
              Provenance
            </h3>
            <p className="max-w-[200px] text-sm text-pretty text-muted-foreground">
              Every number carries a trust tier and a source.
            </p>
          </div>

          {/* Visual Container */}
          <div className="relative z-10 flex w-full flex-1 items-end justify-center overflow-visible pt-6 pb-2">
            <motion.div className="relative z-10 flex w-full flex-col gap-3 overflow-hidden">
              <div className="flex items-center justify-between border-b border-border/50 pb-2">
                <span className="text-[9px] font-bold tracking-widest text-muted-foreground uppercase">
                  Trust tiers
                </span>
                <div className="flex items-center gap-1.5">
                  <motion.div
                    className="size-1.5 rounded-full bg-primary shadow-glow"
                    animate={
                      hoveredCard === 2
                        ? { opacity: [1, 0.3, 1] }
                        : { opacity: 1 }
                    }
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                  <span className="text-[9px] font-bold tracking-wider text-primary uppercase">
                    Audit-grade
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {[
                  { name: 'Documented', tolerance: '±5%', delay: 0.2 },
                  { name: 'Estimated', tolerance: '±15%', delay: 0.5 },
                  { name: 'Benchmarked', tolerance: '±30%', delay: 0.8 },
                ].map((service) => (
                  <div key={service.name} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-foreground">
                        {service.name}
                      </span>
                      <div className="flex items-center gap-2">
                        <motion.span
                          className="font-mono text-[9px] text-primary drop-shadow-glow"
                          initial={{ opacity: 0, x: -5 }}
                          animate={
                            hoveredCard === 2
                              ? { opacity: 1, x: 0 }
                              : { opacity: 0, x: -5 }
                          }
                          transition={{
                            type: 'spring',
                            delay: hoveredCard === 2 ? service.delay + 0.4 : 0,
                          }}
                        >
                          {service.tolerance}
                        </motion.span>
                        <div className="relative h-1 w-12 overflow-hidden rounded-full bg-muted">
                          <motion.div
                            className="absolute top-0 bottom-0 left-0 bg-primary shadow-glow"
                            initial={{ width: '0%' }}
                            animate={
                              hoveredCard === 2
                                ? { width: '100%' }
                                : { width: '0%' }
                            }
                            transition={{
                              duration: 0.6,
                              delay: hoveredCard === 2 ? service.delay : 0,
                              ease: 'easeOut',
                            }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(14)].map((_, j) => (
                        <motion.div
                          key={j}
                          className="h-2 flex-1 rounded-[1px] bg-primary"
                          initial={{ opacity: 0.2 }}
                          animate={
                            hoveredCard === 2
                              ? { opacity: [0.2, 0.9, 0.2] }
                              : { opacity: 0.2 }
                          }
                          transition={{
                            duration: 0.4,
                            delay:
                              hoveredCard === 2 ? service.delay + j * 0.03 : 0,
                            ease: 'easeOut',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Card 3: Bottom Left (Small) */}
        <div
          className={cn(
            bentoCardClass,
            'min-h-panel flex-col justify-end md:col-span-1',
          )}
          onMouseEnter={() => setHoveredCard(3)}
          onMouseLeave={() => setHoveredCard(null)}
        >
          {/* Visual Container */}
          <div className="relative z-10 flex w-full flex-1 items-start justify-center overflow-visible pt-8">
            <div className="relative flex w-full flex-col items-center">
              {/* Alert Bell */}
              <motion.div
                className="relative z-30 flex size-12 items-center justify-center rounded-2xl border border-border/50 bg-background/50 shadow-sm backdrop-blur-md"
                animate={hoveredCard === 3 ? { y: -10 } : { y: 0 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                <motion.svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-foreground"
                  animate={
                    hoveredCard === 3
                      ? { rotate: [0, -15, 15, -15, 15, 0] }
                      : { rotate: 0 }
                  }
                  transition={{ duration: 0.5, delay: 0.1 }}
                >
                  <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                  <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                </motion.svg>

                {/* Ping Dot */}
                <motion.div
                  className="absolute top-3 right-3 size-2 rounded-full bg-primary"
                  initial={{ scale: 0 }}
                  animate={hoveredCard === 3 ? { scale: 1 } : { scale: 0 }}
                  transition={{ type: 'spring', delay: 0.3 }}
                />
                <motion.div
                  className="absolute top-3 right-3 size-2 rounded-full bg-primary"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={
                    hoveredCard === 3
                      ? { scale: 2.5, opacity: 0 }
                      : { scale: 0, opacity: 0 }
                  }
                  transition={{
                    duration: 1,
                    delay: 0.3,
                    repeat: hoveredCard === 3 ? Infinity : 0,
                  }}
                />
              </motion.div>

              {/* Toast Stack Container */}
              <div className="absolute top-6 flex w-full flex-col items-center justify-center pt-8">
                {/* Primary Alert Toast */}
                <motion.div
                  className="relative z-20 flex w-[220px] items-center gap-3 rounded-xl border border-border/40 bg-background/80 p-3 shadow-lg backdrop-blur-md"
                  initial={{ opacity: 0, y: -20, scale: 0.95 }}
                  animate={
                    hoveredCard === 3
                      ? { opacity: 1, y: 0, scale: 1 }
                      : { opacity: 0, y: -20, scale: 0.95 }
                  }
                  transition={{
                    type: 'spring',
                    stiffness: 400,
                    damping: 25,
                    delay: 0.2,
                  }}
                >
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <div className="size-1.5 rounded-full bg-primary" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-semibold text-foreground">
                      ADEETIE eligible
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      ≥10% savings bundle qualifies
                    </span>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Text Content (Bottom Left) */}
          <div className="relative z-10 flex flex-col gap-2 pt-4">
            <h3 className="text-xl font-semibold text-foreground">
              Scheme Eligibility
            </h3>
            <p className="max-w-[200px] text-sm text-pretty text-muted-foreground">
              We flag the schemes your fix plan already qualifies for.
            </p>
          </div>
        </div>

        {/* Card 4: Bottom Right (Large) */}
        <div
          className={cn(
            bentoCardClass,
            'min-h-panel flex-col items-end justify-start text-right md:col-span-2',
          )}
          onMouseEnter={() => setHoveredCard(4)}
          onMouseLeave={() => setHoveredCard(null)}
        >
          {/* Text Content (Top Right) */}
          <div className="relative z-10 flex flex-col items-end gap-2 pb-4">
            <h3 className="text-xl font-semibold text-foreground">
              Calibrated by Cluster
            </h3>
            <p className="max-w-sm text-sm text-pretty text-muted-foreground">
              Foundry in Rajkot, ceramics in Morbi, textiles in Surat,
              engineering in Ludhiana — each read against its own cluster
              baseline, never a national average.
            </p>
          </div>

          {/* Visual Container */}
          <div className="relative z-10 flex min-h-[200px] w-full flex-1 items-end justify-center overflow-hidden">
            {/* World Map */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 flex items-center justify-center text-ink/25"
              style={{
                maskImage:
                  'radial-gradient(ellipse at center, black 30%, transparent 80%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse at center, black 30%, transparent 75%)',
              }}
            >
              <div className="mt-16 w-[140%] min-w-[800px]">
                <Map />
              </div>
            </div>

            <motion.div
              aria-hidden
              className="absolute inset-0 z-0"
              animate={hoveredCard === 4 ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="absolute bottom-0 left-1/2 h-[80px] w-[60%] -translate-x-1/2 rounded-[100%] bg-primary/15 blur-3xl" />
            </motion.div>

            {/* Pins */}
            <div className="absolute inset-0 h-full w-full">
              {clusters.map((cluster) => (
                <motion.div
                  key={cluster.name}
                  className="absolute flex flex-col items-center"
                  style={{ top: cluster.top, left: cluster.left }}
                  initial={{ y: 0 }}
                  animate={hoveredCard === 4 ? { y: [0, -6, 0] } : { y: 0 }}
                  transition={{
                    y:
                      hoveredCard === 4
                        ? {
                            duration: 3,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: cluster.delay,
                          }
                        : { duration: 0.5, ease: 'easeOut' },
                  }}
                >
                  <div
                    title={cluster.name}
                    className="relative z-10 flex size-9 items-center justify-center overflow-hidden rounded-full border border-border/80 bg-background shadow-sm"
                  >
                    <img
                      src={cluster.img}
                      alt={cluster.name}
                      width={36}
                      height={36}
                      loading="lazy"
                      decoding="async"
                      className="size-full rounded-full object-cover"
                    />
                    {/* Status Dot */}
                    <motion.div
                      className="absolute right-0 bottom-0 size-2.5 rounded-full border-[1.5px] border-background bg-primary"
                      animate={
                        hoveredCard === 4
                          ? { scale: [1, 1.2, 1] }
                          : { scale: 1 }
                      }
                      transition={
                        hoveredCard === 4
                          ? {
                              duration: 2,
                              repeat: Infinity,
                              delay: cluster.delay,
                            }
                          : { duration: 0.3 }
                      }
                    />
                  </div>
                  {/* Pin Tail */}
                  <svg
                    width="8"
                    height="10"
                    viewBox="0 0 8 10"
                    fill="none"
                    aria-hidden="true"
                    className="z-0 -mt-px text-border"
                  >
                    <path
                      d="M1 0L4 9L7 0"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
