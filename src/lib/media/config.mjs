// Seed media pipeline configuration (ADR-0008, S2-006). Plain .mjs so the Node build script and the Astro/Vitest
// side share one source of truth. sharp is imported only by process.mjs, never by anything under src/components.

/** ADR-0008 ladder, widths in px. Never upscaled. */
export const LADDER = [320, 640, 828, 1080, 1440, 1920];

/** AVIF/WebP encoder quality. AVIF 60 at effort 4 is the chosen quality (see docs/technical/budget-validation.md). */
export const QUALITY = { avif: 60, webp: 72, jpeg: 80 };
export const AVIF_EFFORT = 4;

/** OG crop (ADR-0008). Pre-cropped around the focal point; the only focal-dependent encode. */
export const OG = { width: 1200, height: 630 };

/** Inline placeholder limit (ADR-0008): the data URI string must be <= 300 bytes. */
export const PLACEHOLDER_MAX_BYTES = 300;

/** Budgets (C-0008-5 / C-0014-4). 1 KB = 1000 bytes: the stricter reading; KiB values are also reported. */
export const KB = 1000;
export const BUDGETS = {
  hero828Avif: 100 * KB,
  thumb640Avif: 40 * KB,
  full1080Avif: 180 * KB,
};

/** Bump when encoder settings change so cached output is regenerated. */
export const PIPELINE_VERSION = 'seed-v2';

export const SOURCE_DIR = 'design/prototypes/_shared/assets';
export const LICENCES_FILE = 'design/prototypes/_shared/LICENCES.md';
export const OUT_DIR = 'public/media-seed';
export const PUBLIC_BASE = '/media-seed';

/** The five licensed `budget-test` photos (LICENCES.md). All five are measured; SEED_SET is what is shipped. */
export const BUDGET_TEST_FILES = [
  'demo-architecture-ranakpur-carved-dome.jpg',
  'demo-architecture-weathered-pots-window.jpg',
  'demo-texture-dark-leaves.jpg',
  'demo-texture-rippled-dunes-monochrome.jpg',
  'demo-texture-submerged-wood.jpg',
];

/**
 * Shipped seed images: the 3 hardest-to-compress budget-test photos (dome and pots are the heaviest; wood is a
 * grain-rich mid case). Focal points are x/y in 0..1 (CSS object-position), chosen by eye for placeholder use.
 */
export const SEED_SET = [
  { id: 'seed-ranakpur-dome', file: 'demo-architecture-ranakpur-carved-dome.jpg', focal: { x: 0.5, y: 0.5 } },
  { id: 'seed-weathered-pots', file: 'demo-architecture-weathered-pots-window.jpg', focal: { x: 0.5, y: 0.55 } },
  { id: 'seed-submerged-wood', file: 'demo-texture-submerged-wood.jpg', focal: { x: 0.5, y: 0.5 } },
];
