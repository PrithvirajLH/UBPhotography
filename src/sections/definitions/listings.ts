/** Listing and pinned-index section definitions (content model 4.3 rows 5, 6, 7). */
import { z } from 'zod';
import { plainBlock, plainLine } from '../../lib/content/types';
import { CURRENT_SECTION_VERSION as version, THEMES_INK_SMOKE, THEMES_WALL_FIRST, UPCASTERS_V2 } from './common';
import { defineSection } from './define';

export const workIndex = defineSection({
  type: 'work.index',
  version,
  schema: z.strictObject({
    heading: plainLine(80),
    intro: plainBlock(400, 6),
    show_category_filter: z.boolean(),
    page_size: z.number().int().min(12).max(48),
    order: z.enum(['manual', 'date_desc']),
  }),
  layoutVariants: ['grid', 'list'],
  motionVariants: ['none', 'reveal.stagger'],
  themeOptions: THEMES_WALL_FIRST,
  defaults: {
    layout: 'grid',
    motion: 'none',
    theme: 'surface.wall',
    content: { heading: '', intro: '', show_category_filter: true, page_size: 24, order: 'manual' },
  },
  allowedIn: ['work'],
  pinnedIn: ['work'],
  maxPerDoc: 1,
  chapterable: false,
  mediaSlots: [],
  publishRequired: [],
  editor: { label: 'Work index', help: 'Lists every published project.', fieldOrder: ['heading', 'intro', 'show_category_filter', 'page_size', 'order'] },
  upcasters: UPCASTERS_V2,
});

export const collectionProjects = defineSection({
  type: 'collection.projects',
  version,
  schema: z.strictObject({ heading: plainLine(80), show_count: z.boolean() }),
  layoutVariants: ['grid', 'list', 'mosaic'],
  motionVariants: ['none', 'reveal.stagger'],
  themeOptions: THEMES_WALL_FIRST,
  defaults: { layout: 'grid', motion: 'none', theme: 'surface.wall', content: { heading: '', show_count: true } },
  allowedIn: ['collection'],
  pinnedIn: ['collection'],
  maxPerDoc: 1,
  chapterable: false,
  mediaSlots: [],
  publishRequired: [],
  editor: { label: 'Collection projects', help: 'The projects of this collection.', fieldOrder: ['heading', 'show_count'] },
  upcasters: UPCASTERS_V2,
});

export const filmsIndex = defineSection({
  type: 'films.index',
  version,
  schema: z.strictObject({
    heading: plainLine(80),
    intro: plainBlock(400, 6),
    limit: z.number().int().min(1).max(50),
  }),
  layoutVariants: ['grid', 'list', 'feature-first'],
  motionVariants: ['none', 'reveal.stagger'],
  themeOptions: THEMES_INK_SMOKE,
  defaults: { layout: 'grid', motion: 'none', theme: 'surface.ink', content: { heading: '', intro: '', limit: 50 } },
  allowedIn: ['films', 'home'],
  pinnedIn: ['films'],
  maxPerDoc: 1,
  chapterable: false,
  mediaSlots: [],
  publishRequired: [],
  editor: { label: 'Films index', help: 'Lists projects that have film.', fieldOrder: ['heading', 'intro', 'limit'] },
  upcasters: UPCASTERS_V2,
});
