import { describe, expect, it } from 'vitest';
import { Chapters, SiteSettings, Watermark, type DocKind } from '../../../src/lib/content/types';
import {
  ProjectEditorSchema,
  ProjectLiveSchema,
  chapterIssues,
  getSectionDefinition,
  pinnedViolations,
  sectionListSchema,
  type SectionInstance,
} from '../../../src/sections';

const uuid = () => crypto.randomUUID();

function section(type: string, over: Record<string, unknown> = {}): SectionInstance {
  const def = getSectionDefinition(type)!;
  return {
    id: uuid(), type, version: def.version, hidden: false,
    layout: def.defaults.layout, motion: def.defaults.motion, theme: def.defaults.theme,
    content: structuredClone(def.defaults.content), ...over,
  } as unknown as SectionInstance;
}

const provenance = { is_placeholder: true };

function project(over: Record<string, unknown> = {}) {
  return { id: uuid(), slug: 'spring-wedding', title: 'Spring', summary: 'A story', position: 0, body: [], provenance, ...over };
}

describe('section lists per document kind', () => {
  it('accepts allowed types and rejects a type that is not allowed in the kind', () => {
    expect(sectionListSchema('home').safeParse([section('hero.cinematic'), section('featured.work')]).success).toBe(true);
    expect(sectionListSchema('project').safeParse([section('work.index')]).success).toBe(false);
    expect(sectionListSchema('work').safeParse([section('project.next')]).success).toBe(false);
  });

  it('enforces maxPerDoc', () => {
    expect(sectionListSchema('home').safeParse([section('signature.experience'), section('signature.experience')]).success).toBe(false);
    expect(sectionListSchema('project').safeParse([section('project.credits'), section('project.credits')]).success).toBe(false);
  });

  it('enforces the per-document section cap', () => {
    expect(sectionListSchema('collection').safeParse(Array.from({ length: 21 }, () => section('text.block'))).success).toBe(false);
    expect(sectionListSchema('project').safeParse(Array.from({ length: 40 }, () => section('text.block'))).success).toBe(true);
  });
});

describe('UD-004 F1 chapter_id placement', () => {
  const chapterId = uuid();
  it('is accepted in a project doc on text.block, story.media, gallery.grid and film.feature', () => {
    for (const type of ['text.block', 'story.media', 'gallery.grid', 'film.feature']) {
      expect(sectionListSchema('project').safeParse([section(type, { chapter_id: chapterId })]).success, type).toBe(true);
    }
  });

  it('is rejected on a non-chapterable type in a project doc', () => {
    for (const type of ['hero.cinematic', 'project.credits', 'contact.cta', 'project.next', 'testimonials', 'signature.experience']) {
      expect(sectionListSchema('project').safeParse([section(type, { chapter_id: chapterId })]).success, type).toBe(false);
    }
  });

  it('is rejected in every non-project doc kind, even on a chapterable type', () => {
    const kinds: DocKind[] = ['home', 'work', 'films', 'about', 'services', 'contact', 'legal', 'not_found', 'collection'];
    for (const kind of kinds) {
      expect(sectionListSchema(kind).safeParse([section('text.block', { chapter_id: chapterId })]).success, kind).toBe(false);
    }
  });

  it('chapter_id must be an Id', () => {
    expect(sectionListSchema('project').safeParse([section('text.block', { chapter_id: 'haldi' })]).success).toBe(false);
  });
});

describe('project chapters and chapter_nav (UD-004 F1)', () => {
  const chapter = (label: string, anchor = label.toLowerCase()) => ({ id: uuid(), label, anchor });

  it('accepts up to 12 chapters and rejects 13', () => {
    const twelve = Array.from({ length: 12 }, (_, i) => chapter(`C${i}`, `c${i}`));
    expect(Chapters.safeParse(twelve).success).toBe(true);
    expect(Chapters.safeParse([...twelve, chapter('C12', 'c12')]).success).toBe(false);
  });

  it('label is T1, 1 to 40 characters', () => {
    expect(Chapters.safeParse([chapter('')]).success).toBe(false);
    expect(Chapters.safeParse([{ id: uuid(), label: 'x'.repeat(41), anchor: 'x' }]).success).toBe(false);
    expect(Chapters.safeParse([{ id: uuid(), label: 'x'.repeat(40), anchor: 'x' }]).success).toBe(true);
    expect(Chapters.parse([{ id: uuid(), label: ' Sangeet\u{200B}  night ', anchor: 'sangeet' }])[0]?.label).toBe('Sangeet night');
  });

  it('labels are free text: a label outside the suggestion list parses', () => {
    expect(Chapters.safeParse([chapter('Grihapravesh', 'grihapravesh'), chapter('Cocktail hour', 'cocktail-hour')]).success).toBe(true);
    expect(ProjectEditorSchema.safeParse(project({ chapters: [chapter('Something entirely new', 'something-new')] })).success).toBe(true);
  });

  it('anchor must be a Slug of at most 40 characters, unique per project; ids unique', () => {
    expect(Chapters.safeParse([{ id: uuid(), label: 'A', anchor: 'Not A Slug' }]).success).toBe(false);
    expect(Chapters.safeParse([{ id: uuid(), label: 'A', anchor: 'a'.repeat(41) }]).success).toBe(false);
    expect(Chapters.safeParse([chapter('A', 'same'), chapter('B', 'same')]).success).toBe(false);
    const id = uuid();
    expect(Chapters.safeParse([{ id, label: 'A', anchor: 'a' }, { id, label: 'B', anchor: 'b' }]).success).toBe(false);
  });

  it('chapter_nav is auto | off, default auto', () => {
    expect(ProjectEditorSchema.parse(project()).chapter_nav).toBe('auto');
    expect(ProjectEditorSchema.parse(project({ chapter_nav: 'off' })).chapter_nav).toBe('off');
    expect(ProjectEditorSchema.safeParse(project({ chapter_nav: 'on' })).success).toBe(false);
    expect(ProjectEditorSchema.parse(project()).chapters).toEqual([]);
  });

  it('the project body is validated as a project section list', () => {
    const c = chapter('Haldi', 'haldi');
    expect(ProjectEditorSchema.safeParse(project({ chapters: [c], body: [section('text.block', { chapter_id: c.id })] })).success).toBe(true);
    expect(ProjectEditorSchema.safeParse(project({ body: [section('work.index')] })).success).toBe(false);
  });

  it('PR-17 helper: dangling, non-contiguous and out-of-order chapter sections are reported', () => {
    const a = chapter('A', 'a');
    const b = chapter('B', 'b');
    const s = (type: string, chapter_id?: string, hidden = false) => section(type, { chapter_id, hidden });
    const ok = [s('text.block', a.id), s('gallery.grid', a.id), s('text.block', b.id)];
    expect(chapterIssues({ chapters: [a, b], body: ok })).toEqual([]);
    const dangling = s('text.block', uuid());
    expect(chapterIssues({ chapters: [a, b], body: [dangling] })).toEqual([dangling.id]);
    const gap = [s('text.block', a.id), s('story.media', b.id), s('gallery.grid', a.id)];
    expect(chapterIssues({ chapters: [a, b], body: gap })).toContain(gap[2]!.id);
    const outOfOrder = [s('text.block', b.id), s('text.block', a.id)];
    expect(chapterIssues({ chapters: [a, b], body: outOfOrder })).toContain(outOfOrder[1]!.id);
    const hiddenBetween = [s('text.block', a.id), s('hero.cinematic', undefined, true), s('gallery.grid', a.id)];
    expect(chapterIssues({ chapters: [a, b], body: hiddenBetween })).toEqual([]);
  });
});

describe('catalogue_no (PD-007)', () => {
  it('is absent from the owner-editable schema: an editor payload containing it is rejected', () => {
    expect(Object.keys(ProjectEditorSchema.shape)).not.toContain('catalogue_no');
    expect(ProjectEditorSchema.safeParse(project()).success).toBe(true);
    expect(ProjectEditorSchema.safeParse(project({ catalogue_no: 7 })).success).toBe(false);
  });

  it('is present, and a positive integer, on the published/live project', () => {
    expect(Object.keys(ProjectLiveSchema.shape)).toContain('catalogue_no');
    expect(ProjectLiveSchema.safeParse(project({ catalogue_no: 1 })).success).toBe(true);
    expect(ProjectLiveSchema.safeParse(project()).success).toBe(false);
    for (const bad of [0, -1, 1.5, '3', null]) expect(ProjectLiveSchema.safeParse(project({ catalogue_no: bad })).success, String(bad)).toBe(false);
  });

  it('admin-only fields never reach the live project', () => {
    expect(ProjectLiveSchema.safeParse(project({ catalogue_no: 1, client_permission_confirmed: true })).success).toBe(false);
    expect(ProjectLiveSchema.safeParse(project({ catalogue_no: 1, tag_ids: [] })).success).toBe(false);
  });
});

describe('site settings watermark (UD-004 F5)', () => {
  const base = {
    business_name: 'UB Photography', wordmark_text: 'UB',
    primary_nav: [{ label: 'Work', target: { kind: 'page', page: 'work' } }],
    title_template: '%s | UB', provenance,
  };

  it('defaults to disabled, bottom-right', () => {
    expect(Watermark.parse({})).toEqual({ enabled: false, position: 'bottom-right' });
    expect(SiteSettings.parse(base).watermark).toEqual({ enabled: false, position: 'bottom-right' });
  });

  it('accepts enabled and bottom-left', () => {
    expect(SiteSettings.parse({ ...base, watermark: { enabled: true, position: 'bottom-left' } }).watermark).toEqual({ enabled: true, position: 'bottom-left' });
  });

  it('no other watermark parameter is owner-editable (strict object)', () => {
    for (const extra of ['opacity', 'size', 'text', 'scale', 'margin', 'image', 'tiled']) {
      expect(SiteSettings.safeParse({ ...base, watermark: { enabled: true, [extra]: 1 } }).success, extra).toBe(false);
    }
    expect(Object.keys(Watermark.shape).sort()).toEqual(['enabled', 'position']);
    expect(SiteSettings.safeParse({ ...base, watermark: { position: 'top-left' } }).success).toBe(false);
  });
});

describe('site settings content rules', () => {
  const base = {
    business_name: 'UB Photography', wordmark_text: 'UB',
    primary_nav: [{ label: 'Work', target: { kind: 'page', page: 'work' } }],
    title_template: '%s | UB', provenance,
  };
  it('title_template needs exactly one %s and the prefill template only {page_title}', () => {
    expect(SiteSettings.safeParse({ ...base, title_template: 'no token' }).success).toBe(false);
    expect(SiteSettings.safeParse({ ...base, title_template: '%s %s' }).success).toBe(false);
    expect(SiteSettings.safeParse({ ...base, whatsapp_prefill_template: 'Hi from {page_title}' }).success).toBe(true);
    expect(SiteSettings.safeParse({ ...base, whatsapp_prefill_template: 'Hi {name}' }).success).toBe(false);
  });
  it('social links must match the platform host; navigation targets are refs, not paths', () => {
    expect(SiteSettings.safeParse({ ...base, social_links: [{ platform: 'instagram', url: 'https://www.instagram.com/ub' }] }).success).toBe(true);
    expect(SiteSettings.safeParse({ ...base, social_links: [{ platform: 'instagram', url: 'https://evil.example/ub' }] }).success).toBe(false);
    expect(SiteSettings.safeParse({ ...base, primary_nav: [{ label: 'Work', target: '/work' }] }).success).toBe(false);
  });
  it('channel_order is a permutation', () => {
    expect(SiteSettings.safeParse({ ...base, channel_order: ['call', 'call', 'inquiry', 'email'] }).success).toBe(false);
    expect(SiteSettings.safeParse({ ...base, channel_order: ['email', 'call', 'inquiry', 'whatsapp'] }).success).toBe(true);
  });
});

describe('pinned sections (DR-7 helper)', () => {
  it('reports missing or hidden pinned types for the kind', () => {
    expect(pinnedViolations('work', [section('hero.cinematic')])).toEqual(['work.index']);
    expect(pinnedViolations('work', [section('work.index', { hidden: true })])).toEqual(['work.index']);
    expect(pinnedViolations('work', [section('work.index')])).toEqual([]);
    expect(pinnedViolations('contact', [section('contact.channels')])).toEqual(['inquiry.form']);
    expect(pinnedViolations('project', [])).toEqual([]);
  });
});
