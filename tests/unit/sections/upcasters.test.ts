import { describe, expect, it } from 'vitest';
import { SiteSettings, type Provenance } from '../../../src/lib/content/types';
import {
  UpcastError,
  getSectionDefinition,
  parseSection,
  sectionDefinitions,
  sectionInstanceSchema,
  upcastSection,
  type AnySectionDefinition,
} from '../../../src/sections';

const defs = sectionDefinitions as readonly AnySectionDefinition[];
const uuid = () => crypto.randomUUID();

function stored(type: string, over: Record<string, unknown> = {}, version = 1) {
  const def = getSectionDefinition(type)!;
  return {
    id: uuid(),
    type,
    version,
    hidden: false,
    layout: def.defaults.layout,
    motion: def.defaults.motion,
    theme: def.defaults.theme,
    content: structuredClone(def.defaults.content),
    ...over,
  };
}
const contentOf = (type: string, patch: Record<string, unknown>) => ({ ...(getSectionDefinition(type)!.defaults.content as object), ...patch });

describe('ADR-0017 part F enum mapping (variants.md section 4, content model 14.6)', () => {
  it('1. transition.shutter reads as entrance.hang', () => {
    const r = parseSection(stored('hero.cinematic', { motion: 'transition.shutter' }));
    expect(r.success && r.data.motion).toBe('entrance.hang');
  });

  it('2. concept.s1 reads as easel; tray fails while disabled', () => {
    const ok = parseSection(stored('signature.experience', { content: contentOf('signature.experience', { concept: 'concept.s1' }) }));
    expect(ok.success && ok.data.type === 'signature.experience' && ok.data.content.concept).toBe('easel');
    expect(parseSection(stored('signature.experience', { content: contentOf('signature.experience', { concept: 'tray' }) }, 2)).success).toBe(false);
    expect(parseSection(stored('signature.experience', { content: contentOf('signature.experience', { concept: 'tray' }) }, 1)).success).toBe(false);
  });

  it('3. surface.paper reads as surface.wall; smoke and ink unchanged', () => {
    const paper = parseSection(stored('featured.work', { theme: 'surface.paper' }));
    expect(paper.success && paper.data.theme).toBe('surface.wall');
    for (const theme of ['surface.smoke', 'surface.ink']) {
      const r = parseSection(stored('featured.work', { theme }));
      expect(r.success && r.data.theme).toBe(theme);
    }
  });

  it('4. every other value reads unchanged; unknown values fail and are never mapped', () => {
    for (const motion of ['none', 'reveal.exposure', 'drift.depth']) {
      const r = parseSection(stored('hero.cinematic', { motion }));
      expect(r.success && r.data.motion).toBe(motion);
    }
    const sig = parseSection(stored('signature.experience', { motion: 'signature.stage' }));
    expect(sig.success && sig.data.motion).toBe('signature.stage');
    expect(parseSection(stored('hero.cinematic', { theme: 'surface.mat' })).success).toBe(false);
    expect(parseSection(stored('hero.cinematic', { motion: 'transition.iris' })).success).toBe(false);
    expect(parseSection(stored('hero.cinematic', { motion: 'reveal.stagger' })).success).toBe(false); // not in the hero list
  });

  it('7. signature.experience with surface.wall validates', () => {
    const r = parseSection(stored('signature.experience', { theme: 'surface.wall' }, 2));
    expect(r.success).toBe(true);
  });
});

describe('PD-008 overlay removal with upcasters', () => {
  it('teaser.link layout overlay -> media-left, validates', () => {
    const r = parseSection(stored('teaser.link', { layout: 'overlay' }));
    expect(r.success && r.data.layout).toBe('media-left');
  });

  it.each(['story.media', 'gallery.grid'])('%s caption_display overlay -> below, validates', (type) => {
    const r = parseSection(stored(type, { content: contentOf(type, { caption_display: 'overlay' }) }));
    expect(r.success && 'caption_display' in r.data.content && r.data.content.caption_display).toBe('below');
  });

  it('hero.cinematic keeps full-bleed (not upcast)', () => {
    const r = parseSection(stored('hero.cinematic', { layout: 'full-bleed' }));
    expect(r.success && r.data.layout).toBe('full-bleed');
  });

  it('a document that still holds overlay after the upcaster step fails validation', () => {
    // Stored at the current version, so no upcaster runs: overlay survives and the closed enum rejects it.
    expect(parseSection(stored('teaser.link', { layout: 'overlay' }, 2)).success).toBe(false);
    expect(parseSection(stored('story.media', { content: contentOf('story.media', { caption_display: 'overlay' }) }, 2)).success).toBe(false);
    // The strict instance schema also rejects it directly.
    expect(sectionInstanceSchema.safeParse(stored('teaser.link', { layout: 'overlay' }, 2)).success).toBe(false);
  });

  it('saving writes only final values: a round trip of upcast data contains no removed name', () => {
    const inputs = [
      stored('hero.cinematic', { motion: 'transition.shutter', theme: 'surface.paper' }),
      stored('teaser.link', { layout: 'overlay' }),
      stored('story.media', { content: contentOf('story.media', { caption_display: 'overlay' }) }),
      stored('gallery.grid', { content: contentOf('gallery.grid', { caption_display: 'overlay' }) }),
      stored('signature.experience', { content: contentOf('signature.experience', { concept: 'concept.s1' }) }),
    ];
    for (const input of inputs) {
      const first = parseSection(input);
      expect(first.success).toBe(true);
      if (!first.success) continue;
      const saved = JSON.stringify(first.data);
      for (const removed of ['transition.shutter', 'surface.paper', 'concept.s1', 'overlay']) expect(saved).not.toContain(removed);
      expect(first.data.version).toBe(getSectionDefinition(first.data.type)!.version);
      const second = parseSection(JSON.parse(saved));
      expect(second.success && second.data).toEqual(first.data);
    }
  });
});

describe('upcaster harness (R-039)', () => {
  it('does not mutate its input and returns the current version', () => {
    const input = stored('hero.cinematic', { motion: 'transition.shutter' });
    const copy = structuredClone(input);
    const out = upcastSection(input, getSectionDefinition);
    expect(input).toEqual(copy);
    expect(out.version).toBe(2);
  });

  it.each(defs.map((d) => [d.type, d] as const))('%s declares an upcaster for every older version', (_t, def) => {
    const expected = Array.from({ length: def.version - 1 }, (_, i) => i + 1);
    expect(Object.keys(def.upcasters).map(Number).sort()).toEqual(expected);
  });

  it.each(defs.map((d) => [d.type, d] as const))('%s: a v1 fixture is upcast on read and validated', (_t, def) => {
    const r = parseSection(stored(def.type, {}, 1));
    expect(r.success, JSON.stringify(!r.success && r.issues)).toBe(true);
    expect(r.success && r.data.version).toBe(def.version);
  });

  // A v1 -> v2 -> v3 fixture definition proves the harness chains steps (a type of the registry is stood in for).
  const hero = getSectionDefinition('hero.cinematic')!;
  const fixture: AnySectionDefinition = {
    ...hero,
    version: 3,
    upcasters: {
      1: (old) => ({ ...old, version: 2, content: { ...(old.content as object), kicker: 'v2' } }),
      2: (old) => ({ ...old, version: 3, content: { ...(old.content as object), subhead: 'v3' } }),
    },
  };
  const lookup = (type: string) => (type === 'hero.cinematic' ? fixture : undefined);

  it('chains steps in order, one version at a time', () => {
    const out = upcastSection(stored('hero.cinematic'), lookup);
    expect(out.version).toBe(3);
    expect(out.content).toMatchObject({ kicker: 'v2', subhead: 'v3' });
    expect(upcastSection(stored('hero.cinematic', {}, 2), lookup).content).toMatchObject({ subhead: 'v3' });
    expect(upcastSection(stored('hero.cinematic', {}, 3), lookup).content).not.toHaveProperty('kicker', 'v2');
  });

  it('rejects a future version, a missing step, a bad version, an unknown type and a non-object', () => {
    expect(() => upcastSection(stored('hero.cinematic', {}, 9), lookup)).toThrow(UpcastError);
    const gap: AnySectionDefinition = { ...fixture, upcasters: { 2: fixture.upcasters[2]! } };
    expect(() => upcastSection(stored('hero.cinematic'), (t) => (t === 'hero.cinematic' ? gap : undefined))).toThrow(/no upcaster from version 1/);
    expect(() => upcastSection(stored('hero.cinematic', {}, 0), lookup)).toThrow(/version must be/);
    expect(() => upcastSection({ type: 'nope', version: 1 }, lookup)).toThrow(/Unknown section type/);
    expect(() => upcastSection('x', lookup)).toThrow(/object/);
    const liar: AnySectionDefinition = { ...fixture, upcasters: { 1: (o) => o, 2: fixture.upcasters[2]! } };
    expect(() => upcastSection(stored('hero.cinematic'), (t) => (t === 'hero.cinematic' ? liar : undefined))).toThrow(/must set version/);
  });

  it('parseSection reports upcast failures as issues, never throws', () => {
    expect(parseSection({ type: 'nope', version: 1 }).success).toBe(false);
    expect(parseSection(null).success).toBe(false);
    expect(parseSection(stored('hero.cinematic', {}, 9)).success).toBe(false);
  });
});

describe('site settings theme upcast (ADR-0017 part F)', () => {
  const provenance: Provenance = { is_placeholder: true };
  const base = {
    business_name: 'UB Photography',
    wordmark_text: 'UB',
    primary_nav: [{ label: 'Work', target: { kind: 'page', page: 'work' } }],
    title_template: '%s | UB',
    provenance,
  };
  it('missing palette and accent read as salon / sindoor', () => {
    const r = SiteSettings.parse({ ...base });
    expect(r.theme).toMatchObject({ palette: 'salon', accent: 'sindoor', grain: 'off' });
    const partial = SiteSettings.parse({ ...base, theme: {} });
    expect(partial.theme).toMatchObject({ palette: 'salon', accent: 'sindoor' });
  });
  it('salon.stone and neel stay valid; unknown values fail', () => {
    expect(SiteSettings.safeParse({ ...base, theme: { palette: 'salon.stone', accent: 'neel' } }).success).toBe(true);
    expect(SiteSettings.safeParse({ ...base, theme: { palette: 'dusk' } }).success).toBe(false);
  });
});
