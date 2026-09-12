import { motion, type Variants } from 'motion/react';
import { sceneTexture } from '@/lib/tokens';

interface TexturedSurfaceProps {
  /** Override the shared scene for a one-off section. */
  src?: string;
  /** Optional entrance variants, orchestrated by a parent `motion` element. */
  variants?: Variants;
  className?: string;
}

/**
 * The hero illustration layer.
 *
 * Drop this as the first child of any `relative isolate` section and that
 * section gets the exact same backdrop as the hero — color from
 * `--color-surface`, image from `--surface-scene-image` / `sceneTexture`.
 *
 *   <section className="relative isolate overflow-hidden bg-surface">
 *     <TexturedSurface />
 *     ...
 *   </section>
 *
 * For inner pages you usually want the paper texture *without* the
 * illustration — use the `surface-grain` utility class instead. A static
 * illustration needs no component either: `surface-scene` does it in one class.
 */
export default function TexturedSurface({
  src = sceneTexture,
  variants,
  className = 'surface-scene-layer',
}: TexturedSurfaceProps) {
  return (
    <motion.img
      src={src}
      alt=""
      // Above the fold and full-bleed: this is the LCP element, so it is
      // fetched eagerly at high priority and never lazily.
      fetchPriority="high"
      decoding="async"
      className={className}
      variants={variants}
    />
  );
}
