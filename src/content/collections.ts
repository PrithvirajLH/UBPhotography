/** One DEMO collection per demo category (content model 3.5; 1:1 with the category). */
import type { SeedEntry, CollectionDoc } from '../lib/data/types';
import type { z } from 'zod';
import { categoryIds } from './categories';
import { mediaRef, section } from './helpers';
import { seedId } from './ids';
import type { SeedMediaName } from './media';

export const collectionIds = {
  weddings: seedId('collection/weddings'),
  places: seedId('collection/places'),
  textures: seedId('collection/textures'),
} as const;

function collection(key: keyof typeof collectionIds, cover: SeedMediaName): SeedEntry<z.input<typeof CollectionDoc>> {
  return {
    status: 'published',
    published_at: '2026-12-30T00:30:00.000Z',
    doc: {
      id: collectionIds[key],
      category_id: categoryIds[key],
      cover: mediaRef(cover),
      project_order: [],
      body: [
        section('collection.projects', `collection/${key}/projects`, { heading: 'The stories', show_count: true }),
        section('contact.cta', `collection/${key}/cta`, {
          heading: 'Tell us about your day.',
          body: 'WhatsApp is usually quickest. Every channel reaches the photographer directly.',
          channels: ['whatsapp', 'call', 'inquiry', 'email'],
        }),
      ],
      provenance: { is_placeholder: true },
    },
  };
}

export const seedCollections: readonly SeedEntry<z.input<typeof CollectionDoc>>[] = [
  collection('weddings', 'handsHeld'),
  collection('places', 'weatheredPots'),
  collection('textures', 'submergedWood'),
];
