import TexturedSurface from '@/components/ui/textured-surface';
import { sceneTexture } from '@/lib/tokens';
import { spring } from '@/lib/tokens';
import { ArrowRight } from 'lucide-react';
import { motion, type Variants } from 'motion/react';

interface Hero22Props {
  headingLine1?: string;
  headingLine2Prefix?: string;
  headingHighlight?: string;
  description?: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  backgroundImage?: string;
}

const sectionVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.13,
      delayChildren: 0.1,
    },
  },
};

const copyVariants: Variants = {
  hidden: { opacity: 0, scale: 0.94, filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    scale: 1,
    filter: 'blur(0px)',
    transition: spring.copy,
  },
};

/**
 * The hero.
 *
 * The copy sits centred in the frame rather than pinned to the top: the
 * illustration keeps its open sky above and its ground line below.
 * `hero-scrim` keeps a soft paper wash under the text so it stays legible
 * however the artwork crops.
 *
 * Below `md` the art is not a backdrop at all. A 3:2 illustration covering a
 * 375×812 viewport shows only the middle fifth of its width — the building and
 * the figure are cropped away and the headline ends up printed over whatever
 * survives. So on phones the art drops below the copy in normal flow, at its
 * own aspect ratio: nothing overlaps and nothing is cropped.
 *
 * Navigation lives in <SiteHeader>, which floats over this section.
 */
export default function Hero22({
  headingLine1 = 'The Best Ideas Begin',
  headingLine2Prefix = 'When',
  headingHighlight = 'You Pause',
  description = 'From quiet moments to meaningful direction, we discover ideas that truly matter most.',
  primaryCtaLabel = 'Start for Free',
  primaryCtaHref = '#',
  secondaryCtaLabel = 'See how it works',
  secondaryCtaHref = '#',
  backgroundImage = sceneTexture,
}: Hero22Props) {
  return (
    <section className="relative isolate flex min-h-viewport flex-col overflow-hidden bg-surface font-sans text-ink antialiased">
      <motion.div
        className="relative z-10 flex flex-1 flex-col justify-center px-7 pt-header pb-12 sm:px-12 sm:pb-24 lg:px-gutter"
        initial="hidden"
        animate="visible"
        variants={sectionVariants}
      >
        <div className="max-w-4xl">
          <motion.h1
            variants={copyVariants}
            className="max-w-4xl text-display font-normal text-balance text-ink"
          >
            <span className="block">{headingLine1}</span>
            <span className="block">
              {headingLine2Prefix}{' '}
              <span className="font-display text-[0.95em] font-normal tracking-accent italic">
                {headingHighlight}
              </span>
            </span>
          </motion.h1>

          <motion.p
            variants={copyVariants}
            className="mt-7 max-w-lg text-md leading-[1.42] font-medium text-pretty text-ink/80"
          >
            {description}
          </motion.p>

          <motion.div
            variants={copyVariants}
            className="mt-8 flex flex-wrap items-center gap-5"
          >
            <a
              href={primaryCtaHref}
              className="group focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-brand px-5 text-sm font-normal text-white shadow-control outline outline-edge transition-[background-color,box-shadow,transform] duration-control ease-out text-shadow-2xs hover:bg-brand-hover active:scale-[0.96]"
            >
              {primaryCtaLabel}
              <ArrowRight className="size-4 -rotate-45 transition-transform duration-control ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <a
              href={secondaryCtaHref}
              className="focus-ring inline-flex min-h-11 items-center justify-center rounded-control px-7 text-control font-semibold text-copy shadow-hairline backdrop-blur-sm transition-[background-color,box-shadow,transform] duration-control ease-out hover:bg-glass-hover hover:shadow-hairline-strong active:scale-[0.96]"
            >
              {secondaryCtaLabel}
            </a>
          </motion.div>
        </div>
      </motion.div>

      <TexturedSurface
        src={backgroundImage}
        priority
        className="relative block w-full shrink-0 md:absolute md:inset-0 md:h-full md:w-full"
        imgClassName="block h-auto w-full md:h-full md:w-full md:object-cover md:object-bottom"
      />

      {/* Only needed where the copy is printed over the art. */}
      <div aria-hidden className="hero-scrim hidden md:block" />
    </section>
  );
}
