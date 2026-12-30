// QA-owned black-box probes for S2-004 ACs (public API only). Copy to a worktree's tests/unit/qa-probe/ to run.
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { sectionDefinitions, getSectionDefinition, parseSection, sectionInstanceSchema, sectionListSchema, upcastSection, ENABLED_SECTION_TYPES } from '../../../src/sections';
import { ProjectEditorSchema, ProjectLiveSchema } from '../../../src/sections';
import { SiteSettings, MOTION_VARIANTS, DOC_KINDS } from '../../../src/lib/content/types';

const uuid = () => crypto.randomUUID();
const inst = (type: string, over: Record<string, unknown> = {}, version = 2) => {
  const d = getSectionDefinition(type)!;
  return { id: uuid(), type, version, hidden: false, layout: d.defaults.layout, motion: d.defaults.motion, theme: d.defaults.theme, content: structuredClone(d.defaults.content), ...over };
};

describe('QA S2-004 probes', () => {
  it('24 definitions, all version 2, ENABLED_SECTION_TYPES empty', () => {
    expect(sectionDefinitions).toHaveLength(24);
    expect(new Set(sectionDefinitions.map((d) => d.type)).size).toBe(24);
    expect(sectionDefinitions.map((d) => d.version)).toEqual(Array(24).fill(2));
    expect(ENABLED_SECTION_TYPES).toEqual([]);
  });
  it('every default instance parses; every motion list has none; every motion value is in the global vocabulary', () => {
    for (const d of sectionDefinitions) {
      expect(sectionInstanceSchema.safeParse(inst(d.type)).success, d.type).toBe(true);
      expect(d.motionVariants).toContain('none');
      for (const m of d.motionVariants) expect(MOTION_VARIANTS as readonly string[]).toContain(m);
      expect(d.upcasters[1], `${d.type} v1->v2 upcaster`).toBeTypeOf('function');
    }
  });
  it('unknown key at instance, content level rejected for every type', () => {
    for (const d of sectionDefinitions) {
      expect(sectionInstanceSchema.safeParse({ ...inst(d.type), extra: 1 }).success, `${d.type} instance`).toBe(false);
      expect(sectionInstanceSchema.safeParse(inst(d.type, { content: { ...(d.defaults.content as object), qa_unknown: 1 } })).success, `${d.type} content`).toBe(false);
    }
  });
  it('v1 -> v2: shutter/paper/concept.s1/overlay upcast on read and save as final names; v2 with overlay fails', () => {
    const h = parseSection(inst('hero.cinematic', { motion: 'transition.shutter', theme: 'surface.paper' }, 1));
    expect(h.success && [h.data.motion, h.data.theme, h.data.version]).toEqual(['entrance.hang', 'surface.wall', 2]);
    const t = parseSection(inst('teaser.link', { layout: 'overlay' }, 1));
    expect(t.success && t.data.layout).toBe('media-left');
    const sm = getSectionDefinition('story.media')!;
    const s = parseSection(inst('story.media', { content: { ...(sm.defaults.content as object), caption_display: 'overlay' } }, 1));
    expect(s.success && (s.data.content as { caption_display: string }).caption_display).toBe('below');
    expect(parseSection(inst('teaser.link', { layout: 'overlay' }, 2)).success).toBe(false);
    expect(parseSection(inst('story.media', { content: { ...(sm.defaults.content as object), caption_display: 'overlay' } }, 2)).success).toBe(false);
    expect(parseSection(inst('hero.cinematic', { motion: 'transition.bogus' }, 1)).success).toBe(false);
  });
  it('future version / missing upcaster / unknown type are errors, not silent passes', () => {
    expect(parseSection(inst('hero.cinematic', {}, 3)).success).toBe(false);
    expect(parseSection(inst('hero.cinematic', {}, 0)).success).toBe(false);
    expect(parseSection({ type: 'nope', version: 1 }).success).toBe(false);
    expect(() => upcastSection(inst('hero.cinematic', {}, 1), () => ({ ...getSectionDefinition('hero.cinematic')!, upcasters: {} }) as never)).toThrow();
  });
  it('chapterable is exactly text.block, story.media, gallery.grid, film.feature; chapter_id rules', () => {
    expect(sectionDefinitions.filter((d) => d.chapterable).map((d) => d.type).sort()).toEqual(['film.feature', 'gallery.grid', 'story.media', 'text.block']);
    const ch = uuid();
    const ok = inst('text.block', { chapter_id: ch });
    expect(sectionListSchema('project').safeParse([ok]).success).toBe(true);
    expect(sectionListSchema('about').safeParse([ok]).success).toBe(false);
    expect(sectionListSchema('project').safeParse([inst('teaser.link', { chapter_id: ch })]).success).toBe(false);
  });
  it('project: chapters <= 12, label 1..40 free text, chapter_nav enum default auto; catalogue_no absent editor / present live', () => {
    const base = (): Record<string, unknown> => ({ id: uuid(), slug: 'qa-wedding', title: 'T', summary: 's', position: 0, body: [], provenance: { is_placeholder: false } });
    const shape = ProjectEditorSchema.shape;
    expect(Object.keys(shape)).not.toContain('catalogue_no');
    expect(Object.keys(ProjectLiveSchema.shape)).toContain('catalogue_no');
    expect(shape.chapters.safeParse(Array.from({ length: 12 }, (_, i) => ({ id: uuid(), label: 'L' + i, anchor: 'a' + i }))).success).toBe(true);
    expect(shape.chapters.safeParse(Array.from({ length: 13 }, (_, i) => ({ id: uuid(), label: 'L' + i, anchor: 'a' + i }))).success).toBe(false);
    expect(shape.chapters.safeParse([{ id: uuid(), label: '', anchor: 'a' }]).success).toBe(false);
    expect(shape.chapters.safeParse([{ id: uuid(), label: 'x'.repeat(41), anchor: 'a' }]).success).toBe(false);
    expect(shape.chapters.safeParse([{ id: uuid(), label: 'Sangeet night (not in any list)', anchor: 'sangeet' }]).success).toBe(true);
    expect(shape.chapter_nav.safeParse(undefined).data).toBe('auto');
    expect(shape.chapter_nav.safeParse('sticky').success).toBe(false);
    // positive control: the payload without catalogue_no is valid, so the rejection below is caused by catalogue_no alone
    expect(ProjectEditorSchema.safeParse(base()).success).toBe(true);
    expect(ProjectEditorSchema.safeParse({ ...base(), catalogue_no: 5 }).success).toBe(false);
    expect(ProjectLiveSchema.safeParse({ ...base(), catalogue_no: 5 }).success).toBe(true);
    expect(ProjectLiveSchema.safeParse({ ...base(), catalogue_no: 0 }).success).toBe(false);
    expect(ProjectLiveSchema.safeParse(base()).success).toBe(false);
  });
  it('site_settings watermark: defaults and strictness', () => {
    const w = SiteSettings.shape.watermark;
    expect(w.parse(undefined)).toEqual({ enabled: false, position: 'bottom-right' });
    expect(w.safeParse({ enabled: true, position: 'bottom-left' }).success).toBe(true);
    expect(w.safeParse({ enabled: true, position: 'top-left' }).success).toBe(false);
    for (const extra of ['opacity', 'size', 'text', 'image']) expect(w.safeParse({ enabled: true, position: 'bottom-left', [extra]: 1 }).success, extra).toBe(false);
  });
  it('caption_display enums are below|none; teaser.link layouts media-left|media-right|text-only; hero keeps full-bleed', () => {
    expect(getSectionDefinition('teaser.link')!.layoutVariants).toEqual(['media-left', 'media-right', 'text-only']);
    expect(getSectionDefinition('hero.cinematic')!.layoutVariants).toContain('full-bleed');
    for (const d of sectionDefinitions) {
      const s = (d.schema.shape as Record<string, z.ZodType>).caption_display;
      if (s) expect([...(s as unknown as z.ZodEnum).options].sort()).toEqual(['below', 'none']);
    }
  });
  it('PD-014 exact motion sets', () => {
    const m = (t: string) => [...getSectionDefinition(t)!.motionVariants];
    expect(m('featured.work')).toEqual(['none', 'reveal.stagger', 'reveal.exposure']);
    expect(m('collections.strip')).toEqual(['none', 'reveal.stagger']);
    expect(m('teaser.link')).toEqual(['none', 'reveal.fade', 'reveal.exposure']);
    expect(m('hero.cinematic')).toEqual(['none', 'entrance.hang', 'reveal.exposure', 'drift.depth']);
  });
  it('DOC_KINDS sanity', () => { expect(DOC_KINDS.length).toBeGreaterThan(5); });
});
