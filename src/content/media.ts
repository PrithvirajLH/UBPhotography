/**
 * Seed media assets (draft shape). Every asset is a licensed DEMONSTRATION photograph (is_placeholder = true) taken from the
 * S1-001 licence log through the S2-006 rendition manifest. None is UB Photography's work (G-10, PRODUCT section 6).
 *
 * Alt text, credit and licence are copied from the manifest, which copies them from `design/prototypes/_shared/LICENCES.md`,
 * so there is one source for each fact.
 */
import manifestJson from '../lib/media/seed-manifest.json';
import { canonicaliseUrl } from '../lib/security/sanitise/url';
import type { MediaAssetDraft } from '../lib/data/types';
import { seedId } from './ids';

interface ManifestProvenance {
  source_url: string;
  author: string;
  licence: string;
  licence_url: string;
  attribution: string;
}
interface ManifestImage {
  alt: string;
  provenance: ManifestProvenance;
}
const images = (manifestJson as unknown as { images: Record<string, ManifestImage> }).images;

/** Manifest key -> stable media id. Order is the library order. */
export const SEED_MEDIA_KEYS = {
  rippledDunes: 'seed-rippled-dunes',
  handsHeld: 'seed-hands-held-ceremony',
  mehndiPlate: 'seed-mehndi-ritual-plate',
  ringsSucculent: 'seed-rings-succulent',
  weatheredPots: 'seed-weathered-pots',
  submergedWood: 'seed-submerged-wood',
} as const;
export type SeedMediaName = keyof typeof SEED_MEDIA_KEYS;

/** Focal points, x/y in 0..1 (CSS object-position), chosen by eye for placeholder use. */
const FOCAL: Record<SeedMediaName, { x: number; y: number }> = {
  rippledDunes: { x: 0.5, y: 0.5 },
  handsHeld: { x: 0.5, y: 0.5 },
  mehndiPlate: { x: 0.5, y: 0.5 },
  ringsSucculent: { x: 0.5, y: 0.5 },
  weatheredPots: { x: 0.5, y: 0.55 },
  submergedWood: { x: 0.5, y: 0.5 },
};

/** The demonstration photographer named in the licence log (a real, attributable person, NOT the studio). */
export function demoPhotographer(name: SeedMediaName): string {
  const image = images[SEED_MEDIA_KEYS[name]];
  return (image?.provenance.author ?? '').replace(/ \(via.*$/, '').trim();
}

export const mediaId = (name: SeedMediaName): string => seedId(`media/${name}`);

function build(name: SeedMediaName): MediaAssetDraft {
  const key = SEED_MEDIA_KEYS[name];
  const image = images[key];
  if (!image) throw new Error(`Seed media "${key}" is missing from src/lib/media/seed-manifest.json (run npm run media:seed)`);
  const p = image.provenance;
  const original = /original: (https:\/\/\S+)/.exec(p.source_url)?.[1];
  if (!original) throw new Error(`Seed media "${key}": no original source URL in the licence row`);
  const credit = /credit appreciated: "([^"]+)"/.exec(p.attribution)?.[1];
  return {
    id: mediaId(name),
    kind: 'image',
    status: 'ready',
    seed_key: key,
    alt_text: image.alt,
    ...(credit ? { credit } : {}),
    focal_point: FOCAL[name],
    provenance: {
      is_placeholder: true,
      licence: {
        source_url: canonicaliseUrl(original),
        licence_name: p.licence.replace(/ \(Public Domain Dedication\)$/, ''),
        licence_url: canonicaliseUrl(p.licence_url),
        attribution: credit ?? `Photo: ${p.author}`.slice(0, 200),
      },
    },
  };
}

export const seedMedia: readonly MediaAssetDraft[] = (Object.keys(SEED_MEDIA_KEYS) as SeedMediaName[]).map(build);
