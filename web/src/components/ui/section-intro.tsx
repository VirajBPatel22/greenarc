import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface SectionIntroProps {
  /** Short label above the title, e.g. "Clarity". */
  eyebrow?: string;
  title: ReactNode;
  lede?: string;
  align?: 'center' | 'left';
  className?: string;
}

/**
 * The standard way a section introduces itself: eyebrow, title, lede.
 *
 * Every section on the page uses it, so headings share one voice instead of
 * each component inventing its own heading scale.
 */
export default function SectionIntro({
  eyebrow,
  title,
  lede,
  align = 'center',
  className,
}: SectionIntroProps) {
  const centered = align === 'center';

  return (
    <div
      className={cn(
        'flex flex-col',
        centered ? 'items-center text-center' : 'items-start text-left',
        className,
      )}
    >
      {eyebrow && (
        <p className="flex items-center gap-3 text-eyebrow font-semibold tracking-eyebrow text-muted-foreground uppercase">
          <span aria-hidden className="h-px w-8 bg-edge-soft" />
          {eyebrow}
          {centered && <span aria-hidden className="h-px w-8 bg-edge-soft" />}
        </p>
      )}

      <h2 className="mt-5 max-w-3xl text-section font-semibold text-balance text-foreground">
        {title}
      </h2>

      {lede && (
        <p className="mt-5 max-w-2xl text-md/6 text-pretty text-muted-foreground">{lede}</p>
      )}
    </div>
  );
}

/** The Georgia italic accent the hero uses, for one phrase inside a title. */
export function TitleAccent({ children }: { children: ReactNode }) {
  return (
    <span className="font-display text-[0.95em] font-normal tracking-accent italic">
      {children}
    </span>
  );
}
