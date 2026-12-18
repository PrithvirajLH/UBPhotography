/** Page-specific section definitions (content model 4.3 rows 15, 16, 18-19, 21-24). */
import { z } from 'zod';
import { DateOnly, ExternalUrl, MediaRef, plainBlock, plainLine, richText, slug } from '../../lib/content/types';
import {
  CURRENT_SECTION_VERSION as version,
  THEMES_WALL_FIRST,
  THEMES_WALL_INK,
  UPCASTERS_V2,
} from './common';
import { defineSection } from './define';

export const aboutProfile = defineSection({
  type: 'about.profile',
  version,
  schema: z.strictObject({
    portrait: MediaRef.optional(),
    name: plainLine(80),
    role_line: plainLine(120),
    bio: richText({ maxBlocks: 20, maxChars: 4000 }),
    languages: z.array(plainLine(40)).max(10),
  }),
  layoutVariants: ['portrait-left', 'portrait-top', 'text-only'],
  motionVariants: ['none', 'reveal.fade', 'reveal.exposure'],
  themeOptions: THEMES_WALL_FIRST,
  defaults: { layout: 'portrait-left', motion: 'none', theme: 'surface.wall', content: { name: '', role_line: '', bio: [], languages: [] } },
  allowedIn: ['about', 'home'],
  pinnedIn: ['about'],
  chapterable: false,
  mediaSlots: [{ path: 'portrait', kinds: ['image'] }],
  publishRequired: [{ path: 'name' }, { path: 'bio', minItems: 1 }],
  editor: { label: 'About profile', help: 'Portrait, name and biography. Only with the owner\'s permission.', fieldOrder: ['portrait', 'name', 'role_line', 'bio', 'languages'] },
  upcasters: UPCASTERS_V2,
});

const SERVICE_ITEM = z.strictObject({
  /** Anchor key (`#key`); a Slug, not a path. */
  key: slug(80),
  name: plainLine(60),
  summary: plainBlock(300, 4),
  details: richText({ maxBlocks: 12, maxChars: 2500 }),
  inclusions: z.array(plainLine(120)).max(12),
  media: MediaRef.optional(),
});

export const servicesList = defineSection({
  type: 'services.list',
  version,
  schema: z.strictObject({
    heading: plainLine(80),
    mode: z.enum(['full', 'teaser']),
    items: z
      .array(SERVICE_ITEM)
      .max(20)
      .refine((items) => new Set(items.map((i) => i.key)).size === items.length, { message: 'Service keys must be unique' }),
  }),
  layoutVariants: ['stacked', 'alternating', 'cards'],
  motionVariants: ['none', 'reveal.stagger'],
  themeOptions: THEMES_WALL_FIRST,
  defaults: { layout: 'stacked', motion: 'none', theme: 'surface.wall', content: { heading: '', mode: 'full', items: [] } },
  allowedIn: ['services', 'home'],
  pinnedIn: ['services'],
  maxPerDoc: 1,
  chapterable: false,
  mediaSlots: [{ path: 'items[].media', kinds: ['image'] }],
  publishRequired: [{ path: 'items', minItems: 1 }, { path: 'items[].name' }, { path: 'items[].summary' }],
  editor: { label: 'Services', help: 'What the studio offers. No prices in v1.', fieldOrder: ['heading', 'mode', 'items'] },
  upcasters: UPCASTERS_V2,
});

export const contactChannels = defineSection({
  type: 'contact.channels',
  version,
  schema: z.strictObject({
    heading: plainLine(80),
    intro: plainBlock(300, 4),
    show_region: z.boolean(),
    show_response_note: z.boolean(),
    show_call_hours: z.boolean(),
  }),
  layoutVariants: ['list', 'grid'],
  motionVariants: ['none'],
  themeOptions: THEMES_WALL_FIRST,
  defaults: {
    layout: 'list',
    motion: 'none',
    theme: 'surface.wall',
    content: { heading: '', intro: '', show_region: true, show_response_note: true, show_call_hours: true },
  },
  allowedIn: ['contact', 'not_found'],
  pinnedIn: ['contact', 'not_found'],
  chapterable: false,
  mediaSlots: [],
  publishRequired: [],
  editor: { label: 'Contact channels', help: 'Every channel, from site settings.', fieldOrder: ['heading', 'intro', 'show_region', 'show_response_note', 'show_call_hours'] },
  upcasters: UPCASTERS_V2,
});

export const inquiryForm = defineSection({
  type: 'inquiry.form',
  version,
  schema: z.strictObject({
    heading: plainLine(80),
    intro: plainBlock(300, 4),
    success_message: plainBlock(300, 4),
    show_event_date: z.boolean(),
    show_city: z.boolean(),
    submit_label: plainLine(30),
  }),
  layoutVariants: ['single-column', 'two-column'],
  motionVariants: ['none'],
  themeOptions: THEMES_WALL_INK,
  defaults: {
    layout: 'single-column',
    motion: 'none',
    theme: 'surface.wall',
    content: { heading: '', intro: '', success_message: '', show_event_date: true, show_city: true, submit_label: '' },
  },
  allowedIn: ['contact'],
  pinnedIn: ['contact'],
  maxPerDoc: 1,
  chapterable: false,
  mediaSlots: [],
  publishRequired: [{ path: 'success_message' }],
  editor: { label: 'Inquiry form', help: 'Field labels and errors are fixed in code.', fieldOrder: ['heading', 'intro', 'success_message', 'show_event_date', 'show_city', 'submit_label'] },
  upcasters: UPCASTERS_V2,
});

const RECOGNITION_ITEM = z.strictObject({
  title: plainLine(120),
  issuer: plainLine(120),
  year: z.number().int().min(1900).max(2200).optional(),
  url: ExternalUrl.optional(),
  verified_by_owner: z.boolean(),
});

export const recognitionList = defineSection({
  type: 'recognition.list',
  version,
  schema: z.strictObject({ heading: plainLine(80), items: z.array(RECOGNITION_ITEM).max(20) }),
  layoutVariants: ['list', 'logos-text'],
  motionVariants: ['none', 'reveal.stagger'],
  themeOptions: THEMES_WALL_FIRST,
  defaults: { layout: 'list', motion: 'none', theme: 'surface.wall', content: { heading: '', items: [] } },
  allowedIn: ['about', 'home'],
  chapterable: false,
  mediaSlots: [],
  publishRequired: [{ path: 'items', minItems: 1 }, { path: 'items[].title' }, { path: 'items[].issuer' }, { path: 'items[].verified_by_owner' }],
  editor: { label: 'Recognition', help: 'Only awards and press the owner has verified.', fieldOrder: ['heading', 'items'] },
  upcasters: UPCASTERS_V2,
});

export const socialLinks = defineSection({
  type: 'social.links',
  version,
  schema: z.strictObject({ heading: plainLine(60) }),
  layoutVariants: ['inline', 'list'],
  motionVariants: ['none'],
  themeOptions: THEMES_WALL_FIRST,
  defaults: { layout: 'inline', motion: 'none', theme: 'surface.wall', content: { heading: '' } },
  allowedIn: ['about', 'contact', 'home'],
  chapterable: false,
  mediaSlots: [],
  publishRequired: [],
  editor: { label: 'Social links', help: 'Renders the social links from site settings.', fieldOrder: ['heading'] },
  upcasters: UPCASTERS_V2,
});

export const legalDocument = defineSection({
  type: 'legal.document',
  version,
  schema: z.strictObject({
    heading: plainLine(120),
    last_updated: DateOnly.optional(),
    body: richText({ maxBlocks: 120, maxChars: 30000 }),
    review_state: z.enum(['draft_for_owner_review', 'owner_approved']),
  }),
  layoutVariants: ['document'],
  motionVariants: ['none'],
  themeOptions: THEMES_WALL_INK,
  defaults: { layout: 'document', motion: 'none', theme: 'surface.wall', content: { heading: '', body: [], review_state: 'draft_for_owner_review' } },
  allowedIn: ['legal'],
  pinnedIn: ['legal'],
  maxPerDoc: 1,
  chapterable: false,
  mediaSlots: [],
  publishRequired: [{ path: 'heading' }, { path: 'last_updated' }, { path: 'body', minItems: 1 }],
  editor: { label: 'Legal document', help: 'Shows a pending-review label until approved by the owner.', fieldOrder: ['heading', 'last_updated', 'body', 'review_state'] },
  upcasters: UPCASTERS_V2,
});

export const notfoundRecovery = defineSection({
  type: 'notfound.recovery',
  version,
  schema: z.strictObject({ heading: plainLine(80), body: plainBlock(300, 4) }),
  layoutVariants: ['centered'],
  motionVariants: ['none', 'reveal.fade'],
  themeOptions: THEMES_WALL_INK,
  defaults: { layout: 'centered', motion: 'none', theme: 'surface.wall', content: { heading: '', body: '' } },
  allowedIn: ['not_found'],
  pinnedIn: ['not_found'],
  chapterable: false,
  mediaSlots: [],
  publishRequired: [{ path: 'heading' }],
  editor: { label: 'Not found', help: 'Links to Work, Films and Contact are fixed in code.', fieldOrder: ['heading', 'body'] },
  upcasters: UPCASTERS_V2,
});

