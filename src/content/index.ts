/**
 * Seed documents (S2-007): the static content that stands in for the CMS in sprints S2 to S4, in the same draft shape the
 * CMS stores. ONLY `src/lib/data/static/` may import this module. Renderers and routes consume `LiveSnapshot` through
 * `src/lib/data/types.ts` and never see these documents (a unit test walks the import graph).
 */
import type { SeedDocuments } from '../lib/data/types';
import { seedCategories } from './categories';
import { seedCollections } from './collections';
import { seedMedia } from './media';
import { seedPages } from './pages';
import { seedProjects } from './projects';
import { seedSite } from './site';

export { BRAND_FACTS } from './brand-facts';
export { PLACEHOLDER_TEXT } from './helpers';

export const seedDocuments: SeedDocuments = {
  media: seedMedia,
  categories: seedCategories,
  site: seedSite,
  pages: seedPages,
  collections: seedCollections,
  projects: seedProjects,
};
