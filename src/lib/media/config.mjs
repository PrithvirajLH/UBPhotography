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
export const PIPELINE_VERSION = 'seed-v3';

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

/** OD-001: per-image AVIF quality overrides are allowed only down to this floor, and only where a budget needs them. */
export const QUALITY_FLOOR = 58;

/** OD-001 overrides, keyed by seed id then AVIF width. Every entry is pinned in tests and listed in budget-validation.md. */
export const AVIF_QUALITY_OVERRIDES = {
  'seed-weathered-pots': { 640: 59 }, // 640 w thumbnail is 40,871 B at q60 (> 40 KB); fits at q59
};

/** AVIF quality for a seed image and width: override if present, else the global quality. */
export function avifQualityFor(id, width) {
  const q = AVIF_QUALITY_OVERRIDES[id]?.[width] ?? QUALITY.avif;
  if (q < QUALITY_FLOOR) throw new Error(`${id} ${width}w: AVIF quality ${q} is below the floor q${QUALITY_FLOOR} (OD-001)`);
  return q;
}

/**
 * Shipped seed images (OD-001): the ranakpur dome is NOT shipped (over budget at q60) but stays in BUDGET_TEST_FILES
 * as a documented heavy-photo sample. Rippled dunes (monochrome, 3:2 landscape, cinematic) is the lighter hero photo
 * chosen in its place. Focal points are x/y in 0..1 (CSS object-position), chosen by eye for placeholder use.
 */
export const SEED_SET = [
  { id: 'seed-rippled-dunes', file: 'demo-texture-rippled-dunes-monochrome.jpg', focal: { x: 0.5, y: 0.5 } },
  { id: 'seed-weathered-pots', file: 'demo-architecture-weathered-pots-window.jpg', focal: { x: 0.5, y: 0.55 } },
  { id: 'seed-submerged-wood', file: 'demo-texture-submerged-wood.jpg', focal: { x: 0.5, y: 0.5 } },
  // S2-007 (PD-011): three wedding photographs so the seed home page can show the Easel and the featured work with no repeats.
  { id: 'seed-hands-held-ceremony', file: 'demo-wedding-hands-held-ceremony.jpg', focal: { x: 0.5, y: 0.5 } },
  { id: 'seed-mehndi-ritual-plate', file: 'demo-wedding-mehndi-hands-ritual-plate.jpg', focal: { x: 0.5, y: 0.5 } },
  { id: 'seed-rings-succulent', file: 'demo-wedding-rings-succulent.jpg', focal: { x: 0.5, y: 0.5 } },
];
