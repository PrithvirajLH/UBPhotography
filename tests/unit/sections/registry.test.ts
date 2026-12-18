import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  ACCENTS,
  CONCEPTS,
  DOC_KINDS,
  MOTION_VARIANTS,
  PALETTES,
  THEME_OPTIONS,
  plainLine,
  slug,
  type DocKind,
} from '../../../src/lib/content/types';
import { SECTION_TYPES, sectionDefinitions, sectionInstanceSchema, type AnySectionDefinition } from '../../../src/sections';
import { nonStrictObjects, pathStringLinkFields, untaggedStrings } from './support/invariants';
import { collect, pathExists } from './support/walk';

const defs = sectionDefinitions as readonly AnySectionDefinition[];

// Expected tables are written out independently of the definitions (content model 4.3/4.4/14.5, variants.md 3).
const ALL: DocKind[] = ['home', 'work', 'films', 'about', 'services', 'contact', 'legal', 'not_found', 'project', 'collection'];
const EXPECTED_ALLOWED: Record<string, DocKind[]> = {
  'hero.cinematic': ['home', 'about', 'services', 'contact', 'project', 'collection', 'work', 'films'],
  'signature.experience': ['home', 'project'],
  'featured.work': ['home', 'work'],
  'collections.strip': ['home', 'work'],
  'work.index': ['work'],
  'collection.projects': ['collection'],
  'films.index': ['films', 'home'],
  'text.block': ALL,
  'story.media': ['project', 'collection', 'about', 'home'],
  'gallery.grid': ['project', 'collection', 'about', 'home'],
  'film.feature': ['project', 'films', 'home'],
  'project.credits': ['project'],
  'project.next': ['project'],
  'teaser.link': ['home', 'about', 'services', 'work', 'films'],
  'about.profile': ['about', 'home'],
  'services.list': ['services', 'home'],
  'contact.cta': ALL.filter((k) => k !== 'contact'),
  'contact.channels': ['contact', 'not_found'],
  'inquiry.form': ['contact'],
  testimonials: ['home', 'about', 'services', 'project', 'contact'],
  'recognition.list': ['about', 'home'],
  'social.links': ['about', 'contact', 'home'],
  'legal.document': ['legal'],
  'notfound.recovery': ['not_found'],
};
const EXPECTED_PINNED: Record<string, DocKind[]> = {
  'work.index': ['work'],
  'collection.projects': ['collection'],
  'films.index': ['films'],
  'about.profile': ['about'],
  'services.list': ['services'],
  'contact.channels': ['contact', 'not_found'],
  'inquiry.form': ['contact'],
  'legal.document': ['legal'],
  'notfound.recovery': ['not_found'],
};
const EXPECTED_MAX: Record<string, number> = {
  'signature.experience': 1,
  'work.index': 1,
  'collection.projects': 1,
  'films.index': 1,
  'project.credits': 1,
  'project.next': 1,
  'services.list': 1,
  'inquiry.form': 1,
  'legal.document': 1,
};
// design/motion/variants.md section 3 at bff462f (PD-014). NOT design/ui/sections/*.md.
const EXPECTED_MOTION: Record<string, string[]> = {
  'hero.cinematic': ['none', 'entrance.hang', 'reveal.exposure', 'drift.depth'],
  'signature.experience': ['signature.stage', 'none'],
  'featured.work': ['none', 'reveal.stagger', 'reveal.exposure'],
  'collections.strip': ['none', 'reveal.stagger'],
  'work.index': ['none', 'reveal.stagger'],
  'collection.projects': ['none', 'reveal.stagger'],
  'films.index': ['none', 'reveal.stagger'],
  'gallery.grid': ['none', 'reveal.stagger'],
  'services.list': ['none', 'reveal.stagger'],
  'recognition.list': ['none', 'reveal.stagger'],
  'text.block': ['none', 'reveal.fade'],
  'film.feature': ['none', 'reveal.fade'],
  'project.credits': ['none', 'reveal.fade'],
  'contact.cta': ['none', 'reveal.fade'],
  testimonials: ['none', 'reveal.fade'],
  'notfound.recovery': ['none', 'reveal.fade'],
  'story.media': ['none', 'reveal.exposure', 'drift.depth'],
  'project.next': ['none', 'reveal.exposure'],
  'teaser.link': ['none', 'reveal.fade', 'reveal.exposure'],
  'about.profile': ['none', 'reveal.fade', 'reveal.exposure'],
  'contact.channels': ['none'],
  'inquiry.form': ['none'],
  'social.links': ['none'],
  'legal.document': ['none'],
};
// content model 14.5 (default first).
const WALL3 = ['surface.wall', 'surface.smoke', 'surface.ink'];
const EXPECTED_THEMES: Record<string, string[]> = Object.fromEntries([
  ...[
    'hero.cinematic', 'signature.experience', 'featured.work', 'collections.strip', 'work.index', 'collection.projects', 'text.block',
    'story.media', 'gallery.grid', 'project.credits', 'project.next', 'teaser.link', 'about.profile', 'services.list', 'contact.channels',
    'testimonials', 'recognition.list', 'social.links',
  ].map((t) => [t, WALL3]),
  ['films.index', ['surface.ink', 'surface.smoke']],
  ['film.feature', ['surface.ink', 'surface.smoke']],
  ['contact.cta', ['surface.ink', 'surface.wall', 'surface.smoke']],
  ...['inquiry.form', 'legal.document', 'notfound.recovery'].map((t) => [t, ['surface.wall', 'surface.ink']]),
]);
// design/ui/sections/README.md (approved layouts of the seven home types, as sets).
const EXPECTED_HOME_LAYOUTS: Record<string, string[]> = {
  'hero.cinematic': ['framed', 'split', 'full-bleed'],
  'signature.experience': ['stage-full', 'stage-inset'],
  'featured.work': ['stacked', 'mosaic', 'carousel'],
  'collections.strip': ['strip', 'grid'],
  'teaser.link': ['media-left', 'media-right', 'text-only'],
  'contact.cta': ['panel', 'banner', 'inline'],
  testimonials: ['stack', 'single', 'carousel'],
};

const byType = (type: string) => defs.find((d) => d.type === type)!;
const sorted = (a: readonly string[]) => [...a].sort();

describe('registry catalogue', () => {
  it('has exactly the 24 types of content model 4.3, each once', () => {
    expect(SECTION_TYPES).toHaveLength(24);
    expect(new Set(SECTION_TYPES).size).toBe(24);
    expect(sorted(SECTION_TYPES)).toEqual(sorted(Object.keys(EXPECTED_ALLOWED)));
  });

  it('builds a discriminated union that covers all 24 types', () => {
    const options = (sectionInstanceSchema as unknown as { options: unknown[] }).options;
    expect(options).toHaveLength(24);
  });
});

describe('defaults (AC: every definition defaults parse against its schema)', () => {
  it.each(defs.map((d) => [d.type, d] as const))('%s defaults parse, in a full instance too', (_type, def) => {
    expect(def.schema.safeParse(def.defaults.content).success).toBe(true);
    const instance = {
      id: crypto.randomUUID(),
      type: def.type,
      version: def.version,
      hidden: false,
      layout: def.defaults.layout,
      motion: def.defaults.motion,
      theme: def.defaults.theme,
      content: def.defaults.content,
    };
    const parsed = sectionInstanceSchema.safeParse(instance);
    expect(parsed.success, JSON.stringify(parsed.error?.issues)).toBe(true);
  });

  it.each(defs.map((d) => [d.type, d] as const))('%s default layout/motion/theme are members of their own lists', (_t, def) => {
    expect(def.layoutVariants).toContain(def.defaults.layout);
    expect(def.motionVariants).toContain(def.defaults.motion);
    expect(def.themeOptions).toContain(def.defaults.theme);
    expect(def.layoutVariants[0]).toBe(def.defaults.layout); // first = default (content model 4.1)
    expect(def.themeOptions[0]).toBe(def.defaults.theme);
  });
});

describe('sanitisation classes (AC: every string field declares one)', () => {
  it.each(defs.map((d) => [d.type, d] as const))('%s has no untagged string field', (_t, def) => {
    expect(untaggedStrings(def.schema)).toEqual([]);
  });

  it('the checker flags a fixture with an untagged string (the check can fail)', () => {
    const fixture = z.strictObject({ ok: plainLine(10), bad: z.string(), nested: z.array(z.strictObject({ alsoBad: z.string() })) });
    expect(untaggedStrings(fixture).sort()).toEqual(['bad', 'nested[].alsoBad']);
  });

  it('survives optional, array and union wrappers', () => {
    expect(untaggedStrings(z.strictObject({ a: plainLine(5).optional(), b: z.array(slug(10)) }))).toEqual([]);
  });
});

describe('closed vocabularies (AC: motion lists, ADR-0017 lists)', () => {
  it.each(defs.map((d) => [d.type, d] as const))('%s: motion list contains none and only ADR-0017 variants', (_t, def) => {
    expect(def.motionVariants).toContain('none');
    for (const m of def.motionVariants) expect(MOTION_VARIANTS).toContain(m);
    expect(new Set(def.motionVariants).size).toBe(def.motionVariants.length);
  });

  it.each(defs.map((d) => [d.type, d] as const))('%s: theme options are ADR-0017 values, layouts closed and non-empty', (_t, def) => {
    for (const t of def.themeOptions) expect(THEME_OPTIONS).toContain(t);
    expect(def.layoutVariants.length).toBeGreaterThan(0);
    expect(new Set(def.layoutVariants).size).toBe(def.layoutVariants.length);
  });

  it('removed and provisional names appear nowhere in the vocabularies', () => {
    for (const removed of ['transition.shutter', 'surface.paper', 'concept.s1', 'overlay']) {
      expect(MOTION_VARIANTS as readonly string[]).not.toContain(removed);
      expect(THEME_OPTIONS as readonly string[]).not.toContain(removed);
      expect(CONCEPTS as readonly string[]).not.toContain(removed);
      for (const d of defs) expect(d.layoutVariants as readonly string[]).not.toContain(removed);
    }
    expect(CONCEPTS).toEqual(['easel']); // `tray` reserved, disabled
  });

  it('ADR-0017 part F palette and accent enums keep salon.stone and neel', () => {
    expect(PALETTES).toEqual(['salon', 'salon.stone']);
    expect(ACCENTS).toEqual(['sindoor', 'neel']);
  });

  it('MOTION_VARIANTS is exactly the seven final names', () => {
    expect(sorted(MOTION_VARIANTS)).toEqual(sorted(['none', 'reveal.fade', 'reveal.exposure', 'reveal.stagger', 'drift.depth', 'entrance.hang', 'signature.stage']));
  });

  // PD-014: exact-set test per type, bound to variants.md section 3, never to design/ui/sections/*.md.
  it.each(Object.entries(EXPECTED_MOTION))('%s motion list equals variants.md section 3 exactly', (type, expected) => {
    expect(sorted(byType(type).motionVariants)).toEqual(sorted(expected));
  });

  it('PD-014 named lists: featured.work, collections.strip, teaser.link, hero.cinematic', () => {
    expect(sorted(byType('featured.work').motionVariants)).toEqual(['none', 'reveal.exposure', 'reveal.stagger']);
    expect(sorted(byType('collections.strip').motionVariants)).toEqual(['none', 'reveal.stagger']);
    expect(sorted(byType('teaser.link').motionVariants)).toEqual(['none', 'reveal.exposure', 'reveal.fade']);
    expect(sorted(byType('hero.cinematic').motionVariants)).toEqual(['drift.depth', 'entrance.hang', 'none', 'reveal.exposure']);
    expect(Object.keys(EXPECTED_MOTION)).toHaveLength(24);
  });

  it.each(Object.entries(EXPECTED_THEMES))('%s theme list equals content model 14.5 (default first)', (type, expected) => {
    expect([...byType(type).themeOptions]).toEqual(expected);
  });

  it.each(Object.entries(EXPECTED_HOME_LAYOUTS))('%s layouts equal the approved section spec set', (type, expected) => {
    expect(sorted(byType(type).layoutVariants)).toEqual(sorted(expected));
  });

  it('PD-008: teaser.link layout and every caption_display enum', () => {
    expect([...byType('teaser.link').layoutVariants]).toEqual(['media-left', 'media-right', 'text-only']);
    expect(byType('hero.cinematic').layoutVariants).toContain('full-bleed'); // kept
    const captioned = defs.filter((d) => pathExists(d.schema, 'caption_display'));
    expect(captioned.map((d) => d.type).sort()).toEqual(['gallery.grid', 'story.media']);
    for (const d of captioned) {
      const field = collect(d.schema, 'enum').find((n) => n.path === 'caption_display')!;
      expect(sorted(Object.values((field.schema as unknown as { enum: Record<string, string> }).enum))).toEqual(['below', 'none']);
    }
  });
});

describe('allowedIn, pinnedIn, maxPerDoc consistent with content model 4.3/4.4', () => {
  it.each(Object.entries(EXPECTED_ALLOWED))('%s allowedIn', (type, expected) => {
    expect(sorted(byType(type).allowedIn)).toEqual(sorted(expected));
  });

  it.each(defs.map((d) => [d.type, d] as const))('%s pinnedIn and maxPerDoc', (type, def) => {
    expect(sorted(def.pinnedIn ?? [])).toEqual(sorted(EXPECTED_PINNED[type] ?? []));
    expect(def.maxPerDoc).toBe(EXPECTED_MAX[type]);
    for (const kind of def.pinnedIn ?? []) expect(def.allowedIn).toContain(kind);
    for (const kind of def.allowedIn) expect(DOC_KINDS).toContain(kind);
  });
});

describe('strict objects (AC: z.strictObject, unknown keys rejected)', () => {
  it.each(defs.map((d) => [d.type, d] as const))('%s: every object in the schema is strict', (_t, def) => {
    expect(nonStrictObjects(def.schema)).toEqual([]);
  });

  it('the checker flags a loose object', () => {
    expect(nonStrictObjects(z.strictObject({ a: z.object({ b: plainLine(3) }) }))).toEqual(['a']);
  });

  it.each(defs.map((d) => [d.type, d] as const))('%s: unknown keys are rejected at content, instance and nested levels', (_t, def) => {
    expect(def.schema.safeParse({ ...(def.defaults.content as object), extra: 1 }).success).toBe(false);
    const base = {
      id: crypto.randomUUID(), type: def.type, version: def.version, hidden: false,
      layout: def.defaults.layout, motion: def.defaults.motion, theme: def.defaults.theme, content: def.defaults.content,
    };
    expect(sectionInstanceSchema.safeParse(base).success).toBe(true);
    expect(sectionInstanceSchema.safeParse({ ...base, style: 'color:red' }).success).toBe(false);
    expect(sectionInstanceSchema.safeParse({ ...base, layout: 'overlay' }).success).toBe(false);
  });
});

describe('no free-text internal links (C-A-0010-4 registry part)', () => {
  it.each(defs.map((d) => [d.type, d] as const))('%s declares no path-string link field', (_t, def) => {
    expect(pathStringLinkFields(def.schema)).toEqual([]);
  });

  it('the checker fails on a fixture definition with a path-string link field', () => {
    const fixture = z.strictObject({
      heading: plainLine(80),
      href: plainLine(200),
      cta: z.strictObject({ link_path: plainLine(100) }),
      items: z.array(z.strictObject({ url: slug(80) })),
    });
    expect(pathStringLinkFields(fixture).sort()).toEqual(['cta.link_path', 'href', 'items[].url']);
  });

  it('allows a validated https URL (T4) and an Id, which cannot be a relative path', () => {
    expect(pathStringLinkFields(byType('recognition.list').schema)).toEqual([]);
  });

  it('no default content holds a path-like string', () => {
    const strings: string[] = [];
    const scan = (v: unknown): void => {
      if (typeof v === 'string') strings.push(v);
      else if (Array.isArray(v)) v.forEach(scan);
      else if (v && typeof v === 'object') Object.values(v).forEach(scan);
    };
    defs.forEach((d) => scan(d.defaults.content));
    expect(strings.filter((s) => s.startsWith('/') || s.startsWith('./'))).toEqual([]);
  });
});

describe('chapterable (UD-004 F1)', () => {
  it('exactly text.block, story.media, gallery.grid and film.feature are chapterable', () => {
    expect(defs.filter((d) => d.chapterable).map((d) => d.type).sort()).toEqual(['film.feature', 'gallery.grid', 'story.media', 'text.block']);
  });
});

describe('editor and slot metadata resolve against the schema', () => {
  it.each(defs.map((d) => [d.type, d] as const))('%s fieldOrder, mediaSlots and publishRequired point at real fields', (_t, def) => {
    const top = Object.keys(def.schema.shape);
    expect(sorted(def.editor.fieldOrder)).toEqual(sorted(top));
    for (const slot of def.mediaSlots) expect(pathExists(def.schema, slot.path), slot.path).toBe(true);
    for (const req of def.publishRequired) expect(pathExists(def.schema, req.path), req.path).toBe(true);
    for (const key of Object.keys(def.editor.fieldHints ?? {})) expect(top).toContain(key);
  });

  it('hero.cinematic and signature.experience mark their LCP candidates', () => {
    expect(byType('hero.cinematic').mediaSlots.some((s) => s.lcpCandidate)).toBe(true);
    expect(byType('signature.experience').mediaSlots.some((s) => s.lcpCandidate)).toBe(true);
  });
});
