/**
 * Seven DEMO projects in three DEMO categories (content model 3.4). Titles follow the approved S1-008 design where one
 * exists. Every project is labelled demo content (`provenance.is_placeholder = true`), uses a licensed demonstration
 * photograph, and carries no client name, date, location, award, price or testimonial (G-10; BRAND facts B18, B19).
 *
 * Catalogue numbers (PD-007) are assigned in first-publish order from 1 and never reassigned; project 7 was never published,
 * so it has none. Do not renumber: add new projects at the end with the next number.
 */
import type { SeedProjectEntry } from '../lib/data/types';
import type { SeedMediaName } from './media';
import { demoPhotographer } from './media';
import { categoryIds } from './categories';
import { mediaRef, para, section } from './helpers';
import { seedId } from './ids';

export const projectIds = {
  hands: seedId('project/hands-henna-and-gold'),
  offerings: seedId('project/offerings-and-henna'),
  rings: seedId('project/two-rings-one-morning'),
  pots: seedId('project/terracotta-in-the-afternoon'),
  water: seedId('project/light-through-still-water'),
  dunes: seedId('project/ripples-in-pale-sand'),
  draft: seedId('project/untitled-demo-draft'),
} as const;

/** The seed publishes everything at one instant; ascending minutes fix the first-publish order. */
const publishedAt = (n: number): string => `2026-12-30T00:${String(n).padStart(2, '0')}:00.000Z`;

const mediaItems = (names: readonly SeedMediaName[]) => names.map((name, position) => ({ ref: mediaRef(name), position }));

interface DemoProject {
  readonly key: string;
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly category: keyof typeof categoryIds;
  readonly cover: SeedMediaName;
  readonly gallery: readonly SeedMediaName[];
  readonly no: number;
}

const closing = (key: string) => [
  section('project.credits', `${key}/credits`, { heading: 'Credits' }),
  section('contact.cta', `${key}/cta`, {
    heading: 'Tell us about your day.',
    body: 'WhatsApp is usually quickest. Every channel reaches the photographer directly.',
    channels: ['whatsapp', 'call', 'inquiry', 'email'],
  }),
  section('project.next', `${key}/next`, { mode: 'auto' }),
];

function publishedProject(p: DemoProject, chapters?: readonly { id: string; label: string; anchor: string }[]): SeedProjectEntry {
  const [first, second] = chapters ?? [];
  return {
    status: 'published',
    published_at: publishedAt(p.no),
    catalogue_no: p.no,
    doc: {
      id: p.id,
      slug: p.slug,
      title: p.title,
      summary: 'A demo story built on a licensed demonstration photograph. The owner writes the real story.',
      primary_category_id: categoryIds[p.category],
      category_ids: [categoryIds[p.category]],
      credits: [{ role: 'Demonstration photograph', name: demoPhotographer(p.cover) }],
      cover: mediaRef(p.cover),
      media: mediaItems(p.gallery),
      show_in_films: false,
      position: p.no - 1,
      chapters: chapters ? [...chapters] : [],
      chapter_nav: 'auto',
      body: [
        section(
          'text.block',
          `${p.key}/text`,
          { heading: 'About this demo story', heading_level: 2, body: [para('Placeholder copy. The owner writes the real story of the day here, in their own words.')] },
          first ? { chapter_id: first.id } : {},
        ),
        section(
          'gallery.grid',
          `${p.key}/gallery`,
          { source: 'items', items: p.gallery.map(mediaRef), heading: '', viewer: true, caption_display: 'below' },
          second ? { chapter_id: second.id } : first ? { chapter_id: first.id } : {},
        ),
        ...closing(p.key),
      ],
      tag_ids: [],
      client_permission_confirmed: false,
      provenance: { is_placeholder: true },
    },
  };
}

const handsChapters = [
  { id: seedId('chapter/hands/morning'), label: 'Morning', anchor: 'morning' },
  { id: seedId('chapter/hands/ceremony'), label: 'Ceremony', anchor: 'ceremony' },
] as const;

export const seedProjects: readonly SeedProjectEntry[] = [
  publishedProject(
    { key: 'p1', id: projectIds.hands, slug: 'hands-henna-and-gold', title: 'Hands, henna and gold', category: 'weddings', cover: 'handsHeld', gallery: ['handsHeld', 'mehndiPlate'], no: 1 },
    handsChapters,
  ),
  publishedProject({ key: 'p2', id: projectIds.offerings, slug: 'offerings-and-henna', title: 'Offerings and henna', category: 'weddings', cover: 'mehndiPlate', gallery: ['mehndiPlate', 'handsHeld'], no: 2 }),
  publishedProject({ key: 'p3', id: projectIds.rings, slug: 'two-rings-one-morning', title: 'Two rings, one morning', category: 'weddings', cover: 'ringsSucculent', gallery: ['ringsSucculent', 'mehndiPlate'], no: 3 }),
  publishedProject({ key: 'p4', id: projectIds.pots, slug: 'terracotta-in-the-afternoon', title: 'Terracotta in the afternoon', category: 'places', cover: 'weatheredPots', gallery: ['weatheredPots'], no: 4 }),
  publishedProject({ key: 'p5', id: projectIds.water, slug: 'light-through-still-water', title: 'Light through still water', category: 'textures', cover: 'submergedWood', gallery: ['submergedWood'], no: 5 }),
  publishedProject({ key: 'p6', id: projectIds.dunes, slug: 'ripples-in-pale-sand', title: 'Ripples in pale sand', category: 'textures', cover: 'rippledDunes', gallery: ['rippledDunes'], no: 6 }),
  // Never published: a draft in progress, with no cover yet and no catalogue number.
  {
    status: 'draft_only',
    doc: {
      id: projectIds.draft,
      slug: 'untitled-demo-draft',
      title: 'Untitled demo draft',
      summary: 'A draft that has never been published, kept to show the draft state.',
      primary_category_id: categoryIds.places,
      category_ids: [categoryIds.places],
      show_in_films: false,
      position: 6,
      body: [],
      tag_ids: [],
      client_permission_confirmed: false,
      provenance: { is_placeholder: true },
    },
  },
];
