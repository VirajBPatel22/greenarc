import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

/**
 * `reducedMotion="user"` makes every motion component on the page honour the
 * OS "reduce motion" setting — transforms and springs are skipped, opacity is
 * kept. CSS transitions are covered separately in globals.css.
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
