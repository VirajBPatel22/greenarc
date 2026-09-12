import {
  sceneTexture,
  sceneTextureFallback,
  sceneTextureMobile,
  sceneTextureMobileFallback,
} from '@/lib/tokens';

/** Matches the `md` breakpoint at which the hero switches layout. */
const MOBILE = '(max-width: 767px)';

interface TexturedSurfaceProps {
  src?: string;
  fallbackSrc?: string;
  mobileSrc?: string;
  mobileFallbackSrc?: string;
  /** Classes for the layout box (the <picture>). */
  className?: string;
  /** Classes for the image itself — fit and position. */
  imgClassName?: string;
  priority?: boolean;
}

/**
 * The scene layer, served as a <picture>: AVIF first, WebP behind it.
 *
 * AVIF only landed in Safari 16.4 and older Android WebViews still cannot
 * decode it. With a bare <img src="…avif"> those browsers render nothing where
 * the hero should be, which reads as a broken or cut-off hero. The <img>'s own
 * src is the WebP, so even a browser without <picture> gets something.
 *
 * Box and image are styled separately so the caller can put the art in normal
 * flow on small screens and make it full-bleed further up — one element, one
 * download.
 */
export default function TexturedSurface({
  src = sceneTexture,
  fallbackSrc = sceneTextureFallback,
  mobileSrc = sceneTextureMobile,
  mobileFallbackSrc = sceneTextureMobileFallback,
  className,
  imgClassName,
  priority = false,
}: TexturedSurfaceProps) {
  return (
    <picture aria-hidden className={className}>
      <source media={MOBILE} srcSet={mobileSrc} type="image/avif" />
      <source media={MOBILE} srcSet={mobileFallbackSrc} type="image/webp" />
      <source srcSet={src} type="image/avif" />
      <source srcSet={fallbackSrc} type="image/webp" />
      <img
        src={fallbackSrc}
        alt=""
        width={1000}
        height={833}
        fetchPriority={priority ? 'high' : undefined}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={imgClassName}
      />
    </picture>
  );
}
