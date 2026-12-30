/**
 * The nine fixed pages (content model 3.6, 4.4) in draft shape. Page text is clearly placeholder copy: each document carries
 * `provenance.is_placeholder = true`, brand facts are the literal `PLACEHOLDER — owner to supply`, and the testimonials and
 * recognition sections are seeded hidden with zero items (UD-002 D9, UD-005 interpretation in planning/DECISIONS.md).
 */
import type { z } from 'zod';
import type { PageDoc, SeedEntry } from '../lib/data/types';
import { PLACEHOLDER_TEXT, mediaRef, pageRef, para, section } from './helpers';
import { projectIds } from './projects';
import { seedId } from './ids';

type PageEntry = SeedEntry<z.input<typeof PageDoc>>;

const PUBLISHED_AT = '2026-12-30T00:10:00.000Z';
const page = (kind: z.input<typeof PageDoc>['kind'], title: string, sections: z.input<typeof PageDoc>['sections']): PageEntry => ({
  status: 'published',
  published_at: PUBLISHED_AT,
  doc: { id: seedId(`page/${kind}`), kind, title, sections, provenance: { is_placeholder: true } },
});

const contactCta = (key: string) =>
  section('contact.cta', `${key}/cta`, {
    heading: 'Tell us about your day.',
    body: 'WhatsApp is usually quickest. Every channel reaches the photographer directly.',
    channels: ['whatsapp', 'call', 'inquiry', 'email'],
  });

const legal = (kind: 'privacy' | 'copyright', heading: string): PageEntry =>
  page(kind, heading, [
    section('legal.document', `${kind}/document`, {
      heading,
      last_updated: '2026-12-30',
      body: [para(PLACEHOLDER_TEXT)],
      review_state: 'draft_for_owner_review',
    }),
  ]);

export const seedPages: readonly PageEntry[] = [
  page('home', 'Home', [
    // The Easel leads the page (PR-13). Its prints are the covers of projects 1 to 3; the featured work below is projects 4 to 6,
    // so no photograph appears twice on the page (PD-011, featured.work.md 1.2). Hero.cinematic is not used on this page.
    section('signature.experience', 'home/signature', {
      source_media: [mediaRef('handsHeld'), mediaRef('mehndiPlate'), mediaRef('ringsSucculent')],
      fallback_media: mediaRef('handsHeld'),
      title: 'Photographs that keep the feeling of the day.',
      caption: 'Weddings, celebrations, places and objects, hung like an exhibition.',
      link: pageRef('work'),
      concept: 'easel',
    }),
    section('featured.work', 'home/featured', {
      heading: 'On the wall',
      intro: 'A few stories from the studio. These are demonstration stories on licensed demonstration photographs.',
      project_ids: [projectIds.pots, projectIds.water, projectIds.dunes],
      cta: { label: 'See all work', action: 'link', link: pageRef('work') },
    }),
    section('collections.strip', 'home/collections', { heading: 'Collections', source: 'all', collection_ids: [] }),
    section(
      'teaser.link',
      'home/teaser-services',
      {
        heading: 'Commissions',
        body: 'Weddings and ceremonies, events and celebrations, places, spaces and products. Scope and inclusions are written by the owner.',
        target: pageRef('services'),
        cta_label: 'See the services',
      },
      { layout: 'text-only' },
    ),
    section(
      'teaser.link',
      'home/teaser-about',
      {
        heading: 'The photographer',
        body: 'A short introduction in the owner’s own words. No portrait, client names or awards appear until the owner supplies them.',
        target: pageRef('about'),
        cta_label: 'Read more',
      },
      { layout: 'text-only' },
    ),
    // UD-002 D9: hidden with zero items until the owner supplies real, permissioned quotes.
    section('testimonials', 'home/testimonials', { heading: 'From the visitors’ book', items: [] }, { hidden: true }),
    contactCta('home'),
  ]),
  page('work', 'Work', [
    section('collections.strip', 'work/collections', { heading: 'Collections', source: 'all', collection_ids: [] }),
    section('work.index', 'work/index', {
      heading: 'All work',
      intro: 'Every published story, in the studio’s order.',
      show_category_filter: true,
      page_size: 24,
      order: 'manual',
    }),
    contactCta('work'),
  ]),
  page('films', 'Films', [
    section('films.index', 'films/index', { heading: 'Films', intro: 'Films from weddings and celebrations appear here once the owner adds them.', limit: 50 }),
    contactCta('films'),
  ]),
  page('about', 'About', [
    section('about.profile', 'about/profile', {
      name: PLACEHOLDER_TEXT,
      role_line: PLACEHOLDER_TEXT,
      bio: [para(PLACEHOLDER_TEXT)],
      languages: [],
    }),
    section('testimonials', 'about/testimonials', { heading: 'From the visitors’ book', items: [] }, { hidden: true }),
    section('recognition.list', 'about/recognition', { heading: 'Recognition', items: [] }, { hidden: true }),
    section('social.links', 'about/social', { heading: 'Elsewhere' }),
    contactCta('about'),
  ]),
  page('services', 'Services', [
    section('services.list', 'services/list', {
      heading: 'Commissions',
      mode: 'full',
      items: [{ key: 'placeholder-service', name: PLACEHOLDER_TEXT, summary: PLACEHOLDER_TEXT, details: [], inclusions: [] }],
    }),
    section('testimonials', 'services/testimonials', { heading: 'From the visitors’ book', items: [] }, { hidden: true }),
    contactCta('services'),
  ]),
  page('contact', 'Contact', [
    section('contact.channels', 'contact/channels', {
      heading: 'Contact',
      intro: 'WhatsApp is usually quickest. Every channel reaches the photographer directly.',
      show_region: true,
      show_response_note: true,
      show_call_hours: true,
    }),
    section('inquiry.form', 'contact/form', {
      heading: 'Tell us about your day',
      intro: 'Share a few details and we will reply.',
      success_message: 'Thank you. Your message has been received.',
      show_event_date: true,
      show_city: true,
      submit_label: 'Send inquiry',
    }),
    section('social.links', 'contact/social', { heading: 'Elsewhere' }),
  ]),
  legal('privacy', 'Privacy'),
  legal('copyright', 'Image copyright'),
  page('not_found', 'Page not found', [
    section('notfound.recovery', 'not-found/recovery', { heading: 'This page is not on the wall.', body: 'Try the work, the films or get in touch.' }),
    section('contact.channels', 'not-found/channels', {
      heading: 'Contact',
      intro: '',
      show_region: true,
      show_response_note: true,
      show_call_hours: true,
    }),
  ]),
];

