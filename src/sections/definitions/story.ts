/** Story and project-body section definitions (content model 4.3 rows 8-13). Rows 8-11 are chapterable (UD-004 F1). */
import { z } from 'zod';
import { Id, MediaRef, plainBlock, plainLine, richText } from '../../lib/content/types';
import { CAPTION_DISPLAY, CURRENT_SECTION_VERSION as version, THEMES_INK_SMOKE, THEMES_WALL_FIRST, UPCASTERS_V2, mediaRefs } from './common';
import { defineSection } from './define';

export const textBlock = defineSection({
  type: 'text.block',
  version,
  schema: z.strictObject({
    heading: plainLine(120),
    heading_level: z.literal([2, 3]),
    body: richText({ maxBlocks: 20, maxChars: 4000 }),
  }),
  layoutVariants: ['narrow', 'standard', 'two-column'],
  motionVariants: ['none', 'reveal.fade'],
  themeOptions: THEMES_WALL_FIRST,
  defaults: { layout: 'narrow', motion: 'none', theme: 'surface.wall', content: { heading: '', heading_level: 2, body: [] } },
  allowedIn: ['home', 'work', 'films', 'about', 'services', 'contact', 'legal', 'not_found', 'project', 'collection'],
  chapterable: true,
  mediaSlots: [],
  publishRequired: [{ path: 'body', minItems: 1 }],
  editor: { label: 'Text', help: 'A heading and formatted text.', fieldOrder: ['heading', 'heading_level', 'body'] },
  upcasters: UPCASTERS_V2,
});

export const storyMedia = defineSection({
  type: 'story.media',
  version,
  schema: z.strictObject({
    items: mediaRefs(3),
    // PD-008: `overlay` removed; stored `overlay` is upcast to `below`.
    caption_display: z.enum(CAPTION_DISPLAY),
  }),
  layoutVariants: ['full-bleed', 'inset', 'offset-left', 'offset-right', 'pair', 'triptych'],
  motionVariants: ['none', 'reveal.exposure', 'drift.depth'],
  themeOptions: THEMES_WALL_FIRST,
  defaults: { layout: 'full-bleed', motion: 'none', theme: 'surface.wall', content: { items: [], caption_display: 'below' } },
  allowedIn: ['project', 'collection', 'about', 'home'],
  chapterable: true,
  mediaSlots: [{ path: 'items[]', kinds: ['image', 'video'], videoRole: 'film' }],
  publishRequired: [{ path: 'items', minItems: 1 }],
  editor: { label: 'Story media', help: 'One to three prints or a film frame, with captions below.', fieldOrder: ['items', 'caption_display'] },
  upcasters: UPCASTERS_V2,
});

export const galleryGrid = defineSection({
  type: 'gallery.grid',
  version,
  schema: z.strictObject({
    source: z.enum(['project', 'items']),
    items: mediaRefs(60),
    heading: plainLine(80),
    viewer: z.boolean(),
    caption_display: z.enum(CAPTION_DISPLAY),
  }),
  layoutVariants: ['masonry', 'uniform', 'filmstrip', 'editorial'],
  motionVariants: ['none', 'reveal.stagger'],
  themeOptions: THEMES_WALL_FIRST,
  defaults: {
    layout: 'masonry',
    motion: 'none',
    theme: 'surface.wall',
    content: { source: 'project', items: [], heading: '', viewer: true, caption_display: 'below' },
  },
  allowedIn: ['project', 'collection', 'about', 'home'],
  chapterable: true,
  mediaSlots: [{ path: 'items[]', kinds: ['image', 'video'] }],
  publishRequired: [{ path: 'items', minItems: 1 }],
  editor: {
    label: 'Gallery',
    help: 'The project media set, or a hand-picked set of up to 60 items.',
    fieldOrder: ['source', 'items', 'heading', 'viewer', 'caption_display'],
    fieldHints: { items: 'Required when source is "items".' },
  },
  upcasters: UPCASTERS_V2,
});

export const filmFeature = defineSection({
  type: 'film.feature',
  version,
  schema: z.strictObject({
    video: MediaRef.optional(),
    title: plainLine(100),
    synopsis: plainBlock(400, 6),
    credits_ref: z.enum(['project', 'none']),
  }),
  layoutVariants: ['full-bleed', 'inset'],
  motionVariants: ['none', 'reveal.fade'],
  themeOptions: THEMES_INK_SMOKE,
  defaults: { layout: 'full-bleed', motion: 'none', theme: 'surface.ink', content: { title: '', synopsis: '', credits_ref: 'none' } },
  allowedIn: ['project', 'films', 'home'],
  chapterable: true,
  mediaSlots: [{ path: 'video', kinds: ['video'], videoRole: 'film' }],
  publishRequired: [{ path: 'video' }, { path: 'title' }],
  editor: { label: 'Film feature', help: 'A featured film with poster, title and synopsis.', fieldOrder: ['video', 'title', 'synopsis', 'credits_ref'] },
  upcasters: UPCASTERS_V2,
});

export const projectCredits = defineSection({
  type: 'project.credits',
  version,
  schema: z.strictObject({ heading: plainLine(60) }),
  layoutVariants: ['list', 'columns'],
  motionVariants: ['none', 'reveal.fade'],
  themeOptions: THEMES_WALL_FIRST,
  defaults: { layout: 'list', motion: 'none', theme: 'surface.wall', content: { heading: '' } },
  allowedIn: ['project'],
  maxPerDoc: 1,
  chapterable: false,
  mediaSlots: [],
  publishRequired: [],
  editor: { label: 'Project credits', help: 'Renders the project credits, date, location and permitted client.', fieldOrder: ['heading'] },
  upcasters: UPCASTERS_V2,
});

export const projectNext = defineSection({
  type: 'project.next',
  version,
  schema: z.strictObject({ mode: z.enum(['auto', 'manual']), project_id: Id.optional() }),
  layoutVariants: ['banner', 'card'],
  motionVariants: ['none', 'reveal.exposure'],
  themeOptions: THEMES_WALL_FIRST,
  defaults: { layout: 'banner', motion: 'none', theme: 'surface.wall', content: { mode: 'auto' } },
  allowedIn: ['project'],
  maxPerDoc: 1,
  chapterable: false,
  mediaSlots: [],
  publishRequired: [],
  editor: { label: 'Next project', help: 'Links to the next project, automatically or by choice.', fieldOrder: ['mode', 'project_id'] },
  upcasters: UPCASTERS_V2,
});
