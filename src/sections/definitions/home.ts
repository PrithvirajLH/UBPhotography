/**
 * Home slice section definitions (content model 4.3 rows 1-4, 14, 17, 20), bound to ADR-0017 part F.
 * Layout order follows the approved section specs (design/ui/sections/README.md, default first).
 * Motion lists come from design/motion/variants.md section 3 at bff462f (PD-014), never from design/ui/sections/*.md.
 */
import { z } from 'zod';
import { CONCEPTS, CTA, LinkTarget, MediaRef, plainBlock, plainLine, Id } from '../../lib/content/types';
import {
  CURRENT_SECTION_VERSION as version,
  THEMES_CONTACT_CTA,
  THEMES_WALL_FIRST,
  UPCASTERS_V2,
  contactChannelList,
  ctaList,
  idList,
  mediaRefs,
} from './common';
import { defineSection } from './define';

export const heroCinematic = defineSection({
  type: 'hero.cinematic',
  version,
  schema: z.strictObject({
    media: MediaRef.optional(),
    ambient_video: MediaRef.optional(),
    kicker: plainLine(60),
    headline: plainLine(90),
    subhead: plainLine(200),
    ctas: ctaList(2),
  }),
  layoutVariants: ['framed', 'split', 'full-bleed'],
  motionVariants: ['none', 'entrance.hang', 'reveal.exposure', 'drift.depth'],
  themeOptions: THEMES_WALL_FIRST,
  defaults: {
    layout: 'framed',
    motion: 'none',
    theme: 'surface.wall',
    content: { kicker: '', headline: '', subhead: '', ctas: [] },
  },
  allowedIn: ['home', 'about', 'services', 'contact', 'project', 'collection', 'work', 'films'],
  chapterable: false,
  mediaSlots: [
    { path: 'media', kinds: ['image'], lcpCandidate: true },
    { path: 'ambient_video', kinds: ['video'], videoRole: 'ambient_loop' },
  ],
  publishRequired: [{ path: 'media' }, { path: 'headline' }],
  editor: {
    label: 'Hero',
    help: 'The opening print of a page. Exactly one hero or signature section may lead a page.',
    fieldOrder: ['media', 'ambient_video', 'kicker', 'headline', 'subhead', 'ctas'],
  },
  upcasters: UPCASTERS_V2,
});

export const signatureExperience = defineSection({
  type: 'signature.experience',
  version,
  schema: z.strictObject({
    source_media: mediaRefs(12),
    fallback_media: MediaRef.optional(),
    title: plainLine(60),
    caption: plainLine(200),
    link: LinkTarget.optional(),
    // ADR-0017 part F: `easel` is the only enabled concept; `tray` is reserved and fails validation.
    concept: z.enum(CONCEPTS),
  }),
  layoutVariants: ['stage-full', 'stage-inset'],
  motionVariants: ['signature.stage', 'none'],
  themeOptions: THEMES_WALL_FIRST,
  defaults: {
    layout: 'stage-full',
    motion: 'signature.stage',
    theme: 'surface.wall',
    content: { source_media: [], title: '', caption: '', concept: 'easel' },
  },
  allowedIn: ['home', 'project'],
  maxPerDoc: 1,
  chapterable: false,
  mediaSlots: [
    { path: 'source_media[]', kinds: ['image'] },
    { path: 'fallback_media', kinds: ['image'], lcpCandidate: true },
  ],
  publishRequired: [{ path: 'source_media', minItems: 3 }, { path: 'fallback_media' }, { path: 'concept' }],
  editor: {
    label: 'Signature experience',
    help: 'The Easel: three to twelve prints, with a still fallback for every device.',
    fieldOrder: ['source_media', 'fallback_media', 'title', 'caption', 'link', 'concept'],
  },
  upcasters: UPCASTERS_V2,
});

export const featuredWork = defineSection({
  type: 'featured.work',
  version,
  schema: z.strictObject({
    heading: plainLine(80),
    intro: plainBlock(300, 4),
    project_ids: idList(12),
    cta: CTA.optional(),
  }),
  layoutVariants: ['stacked', 'mosaic', 'carousel'],
  motionVariants: ['none', 'reveal.stagger', 'reveal.exposure'],
  themeOptions: THEMES_WALL_FIRST,
  defaults: { layout: 'stacked', motion: 'none', theme: 'surface.wall', content: { heading: '', intro: '', project_ids: [] } },
  allowedIn: ['home', 'work'],
  chapterable: false,
  mediaSlots: [],
  publishRequired: [{ path: 'project_ids', minItems: 1 }],
  editor: {
    label: 'Featured work',
    help: 'Ordered projects shown on this page. This is the source of truth for what is featured.',
    fieldOrder: ['heading', 'intro', 'project_ids', 'cta'],
  },
  upcasters: UPCASTERS_V2,
});

export const collectionsStrip = defineSection({
  type: 'collections.strip',
  version,
  schema: z.strictObject({
    heading: plainLine(80),
    source: z.enum(['all', 'manual']),
    collection_ids: idList(20),
  }),
  layoutVariants: ['strip', 'grid'],
  motionVariants: ['none', 'reveal.stagger'],
  themeOptions: THEMES_WALL_FIRST,
  defaults: { layout: 'strip', motion: 'none', theme: 'surface.wall', content: { heading: '', source: 'all', collection_ids: [] } },
  allowedIn: ['home', 'work'],
  chapterable: false,
  mediaSlots: [],
  publishRequired: [],
  editor: {
    label: 'Collections strip',
    help: 'Every collection, or a hand-picked set.',
    fieldOrder: ['heading', 'source', 'collection_ids'],
  },
  upcasters: UPCASTERS_V2,
});

export const teaserLink = defineSection({
  type: 'teaser.link',
  version,
  schema: z.strictObject({
    heading: plainLine(80),
    body: plainBlock(300, 4),
    media: MediaRef.optional(),
    target: LinkTarget.optional(),
    cta_label: plainLine(40),
  }),
  // PD-008: `overlay` removed (text over a photograph); stored `overlay` is upcast to `media-left`.
  layoutVariants: ['media-left', 'media-right', 'text-only'],
  motionVariants: ['none', 'reveal.fade', 'reveal.exposure'],
  themeOptions: THEMES_WALL_FIRST,
  defaults: { layout: 'media-left', motion: 'none', theme: 'surface.wall', content: { heading: '', body: '', cta_label: '' } },
  allowedIn: ['home', 'about', 'services', 'work', 'films'],
  chapterable: false,
  mediaSlots: [{ path: 'media', kinds: ['image'] }],
  publishRequired: [{ path: 'heading' }, { path: 'target' }],
  editor: {
    label: 'Teaser link',
    help: 'A short pointer to another page, project or collection.',
    fieldOrder: ['heading', 'body', 'media', 'target', 'cta_label'],
  },
  upcasters: UPCASTERS_V2,
});

export const contactCta = defineSection({
  type: 'contact.cta',
  version,
  schema: z.strictObject({
    heading: plainLine(80),
    body: plainBlock(200, 3),
    channels: contactChannelList,
  }),
  layoutVariants: ['panel', 'banner', 'inline'],
  motionVariants: ['none', 'reveal.fade'],
  themeOptions: THEMES_CONTACT_CTA,
  defaults: {
    layout: 'panel',
    motion: 'none',
    theme: 'surface.ink',
    content: { heading: '', body: '', channels: ['whatsapp', 'call', 'inquiry', 'email'] },
  },
  allowedIn: ['home', 'work', 'films', 'about', 'services', 'legal', 'not_found', 'project', 'collection'],
  chapterable: false,
  mediaSlots: [],
  publishRequired: [],
  editor: {
    label: 'Contact call to action',
    help: 'Chooses which channels to show. Numbers and addresses come from site settings.',
    fieldOrder: ['heading', 'body', 'channels'],
  },
  upcasters: UPCASTERS_V2,
});

const TESTIMONIAL_ITEM = z.strictObject({
  quote: plainBlock(600, 8),
  attribution_name: plainLine(80),
  attribution_context: plainLine(100),
  project_id: Id.optional(),
  permission_confirmed: z.boolean(),
  /** Admin only; stripped from the snapshot. */
  permission_note: plainLine(200),
});

export const testimonials = defineSection({
  type: 'testimonials',
  version,
  schema: z.strictObject({
    heading: plainLine(80),
    items: z.array(TESTIMONIAL_ITEM).max(12),
  }),
  layoutVariants: ['stack', 'single', 'carousel'],
  motionVariants: ['none', 'reveal.fade'],
  themeOptions: THEMES_WALL_FIRST,
  defaults: { layout: 'stack', motion: 'none', theme: 'surface.wall', content: { heading: '', items: [] } },
  allowedIn: ['home', 'about', 'services', 'project', 'contact'],
  chapterable: false,
  mediaSlots: [],
  publishRequired: [
    { path: 'items', minItems: 1 },
    { path: 'items[].quote' },
    { path: 'items[].attribution_name' },
    { path: 'items[].permission_confirmed' },
  ],
  editor: {
    label: 'Testimonials',
    help: 'Only quotes the client has given permission to publish.',
    fieldOrder: ['heading', 'items'],
  },
  upcasters: UPCASTERS_V2,
});
