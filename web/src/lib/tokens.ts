/**
 * Design tokens that need to be readable from TypeScript.
 *
 * Everything visual lives in `app/globals.css` under `@theme`. This file only
 * mirrors the handful of values that components pass around as props (asset
 * paths, motion timings) so they stay in one place too.
 */

/** Full hero illustration. Pairs with `--surface-scene-image`. */
export const sceneTexture = '/textures/hero-bg.avif';
/** WebP twin: AVIF only reached Safari 16.4, and older Android cannot decode it. */
export const sceneTextureFallback = '/textures/hero-bg.webp';

/** Paper texture only, seamless tile. Pairs with `--surface-grain-image`. */
export const grainTexture = '/textures/paper-grain.png';

/** Footer illustration. Pairs with `--surface-footer-image`. */
export const footerArt = '/textures/footer-art.avif';
/** WebP twin of the footer art, for the same reason. */
export const footerArtFallback = '/textures/footer-art.webp';

/** Spring presets used across entrance animations. */
export const spring = {
  nav: { type: 'spring', stiffness: 260, damping: 22, mass: 0.9 },
  copy: { type: 'spring', stiffness: 200, damping: 26, mass: 1 },
  image: { type: 'spring', stiffness: 60, damping: 20, mass: 1.2 },
  feature: { type: 'spring', stiffness: 240, damping: 28, mass: 0.8 },
} as const;
