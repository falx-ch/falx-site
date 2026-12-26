// The rendered pictures of the opening sequence. The folder name carries the
// render ("c1"), so a new render gets a new folder and no visitor sees a mix
// of old and new pictures from the browser cache.
export type Format = 'avif' | 'webp';
export type PictureSet = 'desktop' | 'phone';

export const FRAMES = 144;
export const SIZES: Record<PictureSet, [number, number]> = {
  desktop: [1920, 1080],
  phone: [780, 1560],
};

/** Upright windows use the upright pictures. The same query stands in ScrollSequence.astro. */
export const PORTRAIT = '(max-aspect-ratio: 4/5)';

/**
 * The pinned version runs only with motion allowed and enough room for its
 * copy. Small windows, strong zoom and large text (em counts all three) get
 * the still version.
 */
export const LIVE =
  '(prefers-reduced-motion: no-preference) and (min-aspect-ratio: 4/5) and (min-width: 35em) and (min-height: 20em), ' +
  '(prefers-reduced-motion: no-preference) and (max-aspect-ratio: 4/5) and (min-width: 20em) and (min-height: 34em)';

export const frameUrl = (format: Format, set: PictureSet, frame: number) =>
  `/scroll/c1/${format}/${set}/${String(frame).padStart(3, '0')}.${format}`;
