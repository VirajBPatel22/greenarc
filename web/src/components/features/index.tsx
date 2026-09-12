'use client';

import { Card, CardContent } from '@/components/base-ui/card';
import { motion, type Variants } from 'motion/react';

import {
  HiSignal,
  HiUsers,
  HiChartBar,
  HiArrowTrendingUp,
  HiClock,
  HiExclamationTriangle,
} from 'react-icons/hi2';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 32, filter: 'blur(6px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 200, damping: 26 } },
};

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.14, delayChildren: 0.1 } },
};

export default function Features4() {
  return (
    <motion.section
      className="flex w-full flex-col items-center justify-center px-6 py-16 bg-[#F5F1E8]"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={stagger}
    >
      <motion.h1 variants={fadeUp} className="text-foreground text-center text-4xl font-semibold tracking-tight md:text-5xl">
        Diagnose faster, act smarter
      </motion.h1>

      <motion.p variants={fadeUp} className="text-muted-foreground mt-4 max-w-2xl text-center">
        Get clarity on where energy leaks, uncover the closure gap, and take action
        with a costed intervention plan — all from your utility bills.
      </motion.p>

      <motion.div variants={stagger} className="mt-12 grid w-full max-w-7xl items-stretch gap-6 md:grid-cols-3">

        {/* Card 1 — Energy Balance Stream */}
        <motion.div variants={fadeUp}>
          <Card className="bg-muted/40 flex h-full flex-col rounded-[40px] p-0">
            <CardContent className="flex h-full flex-col gap-8 p-4">
              <div className="text-center">
                <h3 className="text-foreground text-2xl font-semibold">
                  Energy balance stream
                </h3>
                <p className="text-muted-foreground text-md/6">
                  Track energy attribution vs. billing in real time, helping
                  you quantify the closure gap without a single sensor.
                </p>
              </div>

              <div className="bg-background dark:bg-background/60 flex min-h-[350px] flex-col justify-between rounded-4xl p-4 shadow-[0px_3px_8px_-1px_rgba(0,0,0,0.03),0px_1px_2px_-1px_rgba(0,0,0,0.04),0px_2px_4px_0px_rgba(0,0,0,0.04)] dark:shadow-[0px_3px_8px_-1px_rgba(0,0,0,0.06),0px_1px_2px_-1px_rgba(0,0,0,0.04),0px_2px_4px_0px_rgba(0,0,0,0.04),inset_0px_2px_0px_0px_rgba(255,255,255,0.05)]">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground flex items-center gap-1 text-sm">
                    <HiSignal className="text-primary h-4 w-4" />
                    Live attribution
                  </span>
                  <span className="text-primary text-xs">● live</span>
                </div>

                <div className="flex items-end justify-between">
                  <div className="text-foreground text-4xl font-semibold">
                    156,192
                  </div>
                  <div className="text-primary text-sm">kWh gap</div>
                </div>

                <div className="flex h-24 items-end gap-2">
                  {[40, 60, 35, 80, 55, 90, 70].map((h, i) => (
                    <motion.div
                      key={i}
                      className="bg-primary/80 w-full rounded-md"
                      initial={{ height: 0 }}
                      whileInView={{ height: `${h}%` }}
                      transition={{ type: "spring", stiffness: 100, damping: 15, delay: i * 0.1 }}
                      viewport={{ once: true }}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-muted rounded-lg p-3">
                    <div className="text-muted-foreground flex items-center gap-1 text-xs">
                      <HiClock className="h-3 w-3" />
                      Closure gap
                    </div>
                    <div className="text-foreground text-lg font-medium">
                      17.6%
                    </div>
                  </div>
                  <div className="bg-muted rounded-lg p-3">
                    <div className="text-muted-foreground flex items-center gap-1 text-xs">
                      <HiExclamationTriangle className="h-3 w-3" />
                      Sensors used
                    </div>
                    <div className="text-destructive text-lg font-medium">
                      Zero
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Card 2 — Plant sectors */}
        <motion.div variants={fadeUp}>
          <Card className="bg-muted/40 flex h-full flex-col rounded-4xl p-0">
            <CardContent className="flex h-full flex-col gap-8 p-4">
              <div className="text-center">
                <h3 className="text-foreground text-2xl font-semibold">
                  Plant sectors
                </h3>
                <p className="text-muted-foreground text-md/6">
                  Understand how different industrial clusters compare on SEC
                  benchmarks and identify high-impact plant types quickly.
                </p>
              </div>

              <div className="bg-background dark:bg-background/60 flex min-h-[350px] flex-col justify-between rounded-4xl p-4 shadow-[0px_3px_8px_-1px_rgba(0,0,0,0.03),0px_1px_2px_-1px_rgba(0,0,0,0.04),0px_2px_4px_0px_rgba(0,0,0,0.04)] dark:shadow-[0px_3px_8px_-1px_rgba(0,0,0,0.06),0px_1px_2px_-1px_rgba(0,0,0,0.04),0px_2px_4px_0px_rgba(0,0,0,0.04),inset_0px_2px_0px_0px_rgba(255,255,255,0.05)]">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground flex items-center gap-1 text-sm">
                    <HiUsers className="text-primary h-4 w-4" />
                    Active sectors
                  </span>
                  <span className="text-muted-foreground text-xs">4 clusters</span>
                </div>

                <div className="flex flex-col items-center justify-center gap-2">
                  <div className="border-primary/20 relative flex h-28 w-28 items-center justify-center rounded-full border-8">
                    <motion.div 
                      className="border-primary absolute h-full w-full rotate-45 rounded-full border-8 border-t-transparent border-l-transparent"
                      initial={{ rotate: 45, opacity: 0 }}
                      whileInView={{ rotate: 225, opacity: 1 }}
                      transition={{ duration: 1.5, type: "spring" }}
                      viewport={{ once: true }}
                    />
                    <span className="text-foreground text-xl font-semibold">
                      82%
                    </span>
                  </div>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Efficiency Index</span>
                </div>

                <div className="space-y-3">
                  {[
                    { name: 'Foundry (Rajkot)', value: 48 },
                    { name: 'Ceramics (Morbi)', value: 32 },
                    { name: 'Textile (Surat)', value: 47 },
                  ].map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-muted-foreground">{item.name}</span>
                      <span className="text-foreground font-medium">
                        {item.value}%
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <div className="bg-primary h-2 flex-1 rounded-full" />
                  <div className="bg-primary/60 h-2 flex-1 rounded-full" />
                  <div className="bg-primary/30 h-2 flex-1 rounded-full" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Card 3 — Audit momentum */}
        <motion.div variants={fadeUp}>
          <Card className="bg-muted/40 flex h-full flex-col rounded-4xl p-0">
            <CardContent className="flex h-full flex-col gap-8 p-4">
              <div className="text-center">
                <h3 className="text-foreground text-2xl font-semibold">
                  Audit momentum
                </h3>
                <p className="text-muted-foreground text-md/6">
                  Monitor savings across key diagnostic modules with a unified
                  audit score, revealing efficiency trends at a glance.
                </p>
              </div>

              <div className="bg-background dark:bg-background/60 flex min-h-[350px] flex-col justify-between rounded-4xl p-4 shadow-[0px_3px_8px_-1px_rgba(0,0,0,0.03),0px_1px_2px_-1px_rgba(0,0,0,0.04),0px_2px_4px_0px_rgba(0,0,0,0.04)] dark:shadow-[0px_3px_8px_-1px_rgba(0,0,0,0.06),0px_1px_2px_-1px_rgba(0,0,0,0.04),0px_2px_4px_0px_rgba(0,0,0,0.04),inset_0px_2px_0px_0px_rgba(255,255,255,0.05)]">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground flex items-center gap-1 text-sm">
                    <HiChartBar className="text-primary h-4 w-4" />
                    Audit score
                  </span>
                  <span className="text-primary border-primary/20 bg-primary/5 rounded-3xl border px-2 text-xs">
                    +12.5%
                  </span>
                </div>

                <div className="text-foreground text-5xl font-semibold">83</div>

                <div className="space-y-4">
                  {[
                    { label: 'Closure gap found', value: 82 },
                    { label: 'SEC benchmarked', value: 68 },
                    { label: 'Circularity scored', value: 74 },
                  ].map((item, i) => (
                    <div key={i} className="space-y-1">
                      <div className="text-muted-foreground flex justify-between text-xs">
                        <span>{item.label}</span>
                        <span>{item.value}%</span>
                      </div>
                      <div className="bg-muted h-2 w-full overflow-hidden rounded-full">
                        <motion.div
                          className="bg-primary h-2 rounded-full"
                          initial={{ width: 0 }}
                          whileInView={{ width: `${item.value}%` }}
                          transition={{ duration: 1.2, delay: i * 0.2, type: "spring" }}
                          viewport={{ once: true }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-muted flex justify-between rounded-lg p-3 text-sm">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <HiArrowTrendingUp className="h-4 w-4" />
                    Savings trend
                  </span>
                  <span className="text-primary font-medium">Accelerating</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

      </motion.div>
    </motion.section>
  );
}
