import type { CategoryDoc } from '../lib/data/types';
import { seedId } from './ids';

/**
 * Three DEMO categories (content model 3.2). The names follow the approved S1-008 design and group the demonstration
 * photographs only; the owner's real categories are brand fact B8 and stay `PLACEHOLDER — owner to supply`.
 */
export const categoryIds = {
  weddings: seedId('category/weddings'),
  places: seedId('category/places'),
  textures: seedId('category/textures'),
} as const;

export const seedCategories: readonly CategoryDoc[] = [
  { id: categoryIds.weddings, name: 'Weddings and ceremonies', slug: 'weddings-and-ceremonies', position: 0, provenance: { is_placeholder: true } },
  { id: categoryIds.places, name: 'Places and spaces', slug: 'places-and-spaces', position: 1, provenance: { is_placeholder: true } },
  { id: categoryIds.textures, name: 'Textures and landscapes', slug: 'textures-and-landscapes', position: 2, provenance: { is_placeholder: true } },
];
