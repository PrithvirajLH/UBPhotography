import { describe, expect, it } from 'vitest';
import { seedDocuments } from '../../../src/content';
import { buildSnapshots, SeedValidationError } from '../../../src/lib/data/static';
import { RICH_TEXT_LIMITS } from '../../../src/lib/richtext/limits';
import { LiveSnapshot } from '../../../src/lib/data/types';
import { CatalogueNo } from '../../../src/lib/content/types';
import { contentOf, edit, pageOf, projectBySlug, sectionOf, type Rec } from './support';
import type { SeedDocuments } from '../../../src/lib/data/types';

/** The rules a build error carries, so a fixture proves it fails for the intended rule. */
function rulesOf(docs: SeedDocuments, options: Parameters<typeof buildSnapshots>[1] = {}): string[] {
  try {
    buildSnapshots(docs, options);
  } catch (error) {
    expect(error).toBeInstanceOf(SeedValidationError);
    return [...new Set((error as SeedValidationError).issues.map((i) => i.rule))];
  }
  return [];
}

describe('seed build: the real seed validates and converts', () => {
  const result = buildSnapshots(seedDocuments);

  it('produces one snapshot per published document, in a stable order', () => {
    const order = result.snapshots.map((s) => `${s.docType}:${'kind' in s.route ? s.route.kind : 'slug' in s.route ? s.route.slug : 'site'}`);
    expect(order).toEqual([
      'site:site',
      'page:home',
      'page:work',
      'page:films',
      'page:about',
      'page:services',
      'page:contact',
      'page:privacy',
      'page:copyright',
      'page:not_found',
      'collection:weddings-and-ceremonies',
      'collection:places-and-spaces',
      'collection:textures-and-landscapes',
      'project:hands-henna-and-gold',
      'project:offerings-and-henna',
      'project:two-rings-one-morning',
      'project:terracotta-in-the-afternoon',
      'project:light-through-still-water',
      'project:ripples-in-pale-sand',
    ]);
  });

  it('every snapshot parses with the LiveSnapshot schema and is JSON-serialisable', () => {
    for (const s of result.snapshots) {
      expect(LiveSnapshot.safeParse(JSON.parse(JSON.stringify(s))).success, s.docType).toBe(true);
      expect(s.schema).toBe('ubstudio.snapshot/v1');
    }
  });

  it('has at least six demo projects in at least three demo categories, all labelled demo content', () => {
    const projects = result.snapshots.filter((s) => s.docType === 'project');
    expect(projects.length).toBeGreaterThanOrEqual(6);
    const categories = new Set(projects.flatMap((p) => (p.docType === 'project' ? [p.data.primary_category_id] : [])));
    expect(categories.size).toBeGreaterThanOrEqual(3);
    for (const p of projects) if (p.docType === 'project') expect(p.data.provenance.is_placeholder, p.data.slug).toBe(true);
    for (const c of seedDocuments.categories) expect(c.provenance.is_placeholder).toBe(true);
  });

  it('resolves every referenced image with alt text, intrinsic dimensions and renditions', () => {
    for (const s of result.snapshots) {
      for (const m of Object.values(s.media)) {
        expect(m.alt_text.replace(/\s/g, '').length).toBeGreaterThanOrEqual(3);
        expect(m.width).toBeGreaterThan(0);
        expect(m.height).toBeGreaterThan(0);
        expect(m.renditions.avif.length).toBeGreaterThan(0);
        expect(m.provenance.is_placeholder).toBe(true);
        expect(m.provenance.licence?.licence_name).toMatch(/CC0/);
      }
    }
  });

  it('the seed is a fixed point of the registry parse: stored values are already canonical (S2-021)', () => {
    // buildSnapshots returns the parsed (normalised, canonicalised) data; it must equal the authored data.
    for (const s of result.snapshots) {
      if (s.docType === 'page') {
        const authored = seedDocuments.pages.find((p) => p.doc.kind === s.route.kind)!.doc;
        expect(s.data.sections).toEqual(authored.sections);
        expect(s.data.title).toBe(authored.title);
      }
      if (s.docType === 'site') expect(s.data).toMatchObject({ primary_nav: seedDocuments.site.doc.primary_nav, title_template: seedDocuments.site.doc.title_template });
    }
    for (const p of seedDocuments.projects.filter((x) => x.status === 'published')) {
      const live = result.snapshots.find((s) => s.docType === 'project' && s.data.id === p.doc.id);
      expect(live && live.docType === 'project' ? live.data.body : undefined).toEqual(p.doc.body);
    }
  });

  it('returns warnings and the PR-09 placeholder list without failing', () => {
    expect(result.placeholders.length).toBeGreaterThan(0);
    expect(result.placeholders.some((p) => p.startsWith('media:'))).toBe(true);
    expect(result.warnings.every((w) => w.severity === 'warning')).toBe(true);
  });

  it('seed site settings have watermark.enabled=false (UD-004)', () => {
    expect(seedDocuments.site.doc.watermark).toEqual({ enabled: false, position: 'bottom-right' });
  });

  it('is deterministic: two builds are byte-identical', () => {
    expect(JSON.stringify(buildSnapshots(seedDocuments).snapshots)).toBe(JSON.stringify(result.snapshots));
  });
});

describe('seed build fails on violations (fixtures prove each check can fail)', () => {
  it('PR-01: an image with missing alt text fails the build', () => {
    const docs = edit((d) => {
      d.media[0]!['alt_text'] = '';
      d.media[1]!['alt_text'] = '  a ';
    });
    expect(rulesOf(docs)).toContain('PR-01');
  });

  it('PR-01: a per-use alt_override that is too short fails; a valid override passes', () => {
    const bad = edit((d) => {
      const hero = sectionOf(pageOf(d, 'home').sections, 'signature.experience');
      (contentOf(hero)['fallback_media'] as Rec)['alt_override'] = 'x';
    });
    expect(rulesOf(bad)).toContain('PR-01');
    const good = edit((d) => {
      const hero = sectionOf(pageOf(d, 'home').sections, 'signature.experience');
      (contentOf(hero)['fallback_media'] as Rec)['alt_override'] = 'A couple holding hands during the ceremony.';
    });
    expect(rulesOf(good)).toEqual([]);
  });

  it('PR-02 / PR-03: a media asset that is not ready, archived or has no renditions fails', () => {
    expect(rulesOf(edit((d) => (d.media[0]!['status'] = 'processing')))).toContain('PR-02');
    expect(rulesOf(edit((d) => (d.media[0]!['status'] = 'archived')))).toContain('PR-03');
    const manifest = { images: {} } as never;
    expect(rulesOf(seedDocuments, { manifest })).toContain('PR-02');
  });

  it('PR-05: a missing required field fails (project cover, section field)', () => {
    expect(rulesOf(edit((d) => delete projectBySlug(d, 'two-rings-one-morning').doc['cover']))).toContain('PR-05');
    expect(
      rulesOf(
        edit((d) => {
          contentOf(sectionOf(pageOf(d, 'home').sections, 'teaser.link'))['heading'] = '';
        }),
      ),
    ).toContain('PR-05');
  });

  it('PR-06: a visible testimonial without confirmed permission fails', () => {
    const docs = edit((d) => {
      const t = sectionOf(pageOf(d, 'home').sections, 'testimonials');
      t['hidden'] = false;
      contentOf(t)['items'] = [
        { quote: 'q', attribution_name: 'n', attribution_context: 'c', permission_confirmed: false, permission_note: 'note' },
      ];
    });
    expect(rulesOf(docs)).toContain('PR-06');
  });

  it('PR-07: client_label without permission fails', () => {
    expect(rulesOf(edit((d) => (projectBySlug(d, 'ripples-in-pale-sand').doc['client_label'] = 'A client')))).toContain('PR-07');
  });

  it('PR-08: a featured.work whose projects are all not live fails', () => {
    const docs = edit((d) => {
      for (const p of d.projects) if (['terracotta-in-the-afternoon', 'light-through-still-water', 'ripples-in-pale-sand'].includes(p.doc.slug)) p.status = 'draft_only';
    });
    expect(rulesOf(docs)).toContain('PR-08');
  });

  it('PR-10: a hidden pinned section fails', () => {
    expect(rulesOf(edit((d) => (sectionOf(pageOf(d, 'work').sections, 'work.index')['hidden'] = true)))).toContain('PR-10');
  });

  it('PR-11: a duplicate project slug fails', () => {
    expect(rulesOf(edit((d) => (projectBySlug(d, 'offerings-and-henna').doc.slug = 'hands-henna-and-gold')))).toContain('PR-11');
  });

  it('PR-12: show_in_films without a film fails', () => {
    expect(rulesOf(edit((d) => (projectBySlug(d, 'offerings-and-henna').doc['show_in_films'] = true)))).toContain('PR-12');
  });

  it('PR-13: two LCP candidates, or an LCP section that is not first, fails', () => {
    const second = edit((d) => {
      const home = pageOf(d, 'home');
      const sig = home.sections[0]!;
      home.sections.splice(1, 0, {
        ...structuredClone(sig),
        id: '22222222-2222-4222-8222-222222222222',
        type: 'hero.cinematic',
        layout: 'framed',
        motion: 'none',
        content: { media: (contentOf(sig)['fallback_media'] as Rec), kicker: '', headline: 'A headline', subhead: '', ctas: [] },
      });
    });
    expect(rulesOf(second)).toContain('PR-13');
    const notFirst = edit((d) => {
      const home = pageOf(d, 'home');
      home.sections.push(home.sections.shift()!);
    });
    expect(rulesOf(notFirst)).toContain('PR-13');
  });

  it('PR-14: an invalid phone number fails the site settings', () => {
    expect(rulesOf(edit((d) => (d.site.doc['whatsapp'] = '12345')))).toContain('SEED');
  });

  it('PR-16: a snapshot above the size cap fails (cap lowered for the fixture)', () => {
    expect(rulesOf(seedDocuments, { maxSnapshotBytes: 1000 })).toContain('PR-16');
  });

  it('PR-17 (UD-004): a dangling chapter_id fails', () => {
    const docs = edit((d) => {
      const body = projectBySlug(d, 'hands-henna-and-gold').doc.body;
      body[0]!['chapter_id'] = '00000000-0000-4000-8000-00000000dead';
    });
    expect(rulesOf(docs)).toContain('PR-17');
  });

  it('PR-17 (UD-004): non-contiguous chapter sections fail', () => {
    const docs = edit((d) => {
      const project = projectBySlug(d, 'hands-henna-and-gold').doc;
      const [first, second] = project.body as Rec[];
      // morning, ceremony, morning
      const again = { ...structuredClone(first!), id: '11111111-1111-4111-8111-111111111111' };
      project.body.splice(2, 0, again);
      void second;
    });
    expect(rulesOf(docs)).toContain('PR-17');
  });

  it('PR-18 (UD-004): enabling the watermark without wm- renditions fails', () => {
    expect(rulesOf(edit((d) => (d.site.doc['watermark'] = { enabled: true, position: 'bottom-right' })))).toContain('PR-18');
  });

  it('PD-017: a rich-text node count above RICH_TEXT_LIMITS fails the seed build', () => {
    const docs = edit((d) => {
      const profile = sectionOf(pageOf(d, 'about').sections, 'about.profile');
      const nodes = RICH_TEXT_LIMITS.maxNodes + 1;
      contentOf(profile)['bio'] = [{ t: 'p', c: Array.from({ length: nodes }, () => ({ t: 'br' })) }];
    });
    expect(rulesOf(docs)).toContain('SEED');
  });

  it('PD-017: a `JAVASCRIPT:` link in rich text fails the seed build', () => {
    const docs = edit((d) => {
      const profile = sectionOf(pageOf(d, 'about').sections, 'about.profile');
      contentOf(profile)['bio'] = [{ t: 'p', c: [{ t: 'link', href: 'JAVASCRIPT:alert(1)', c: [{ t: 'text', v: 'x' }] }] }];
    });
    expect(rulesOf(docs)).toContain('SEED');
  });

  it('PD-017: a `JAVASCRIPT:` external URL field fails the seed build', () => {
    const docs = edit((d) => {
      const home = pageOf(d, 'home');
      contentOf(sectionOf(home.sections, 'signature.experience'))['link'] = { type: 'external', url: 'JAVASCRIPT:alert(1)' };
    });
    expect(rulesOf(docs)).toContain('SEED');
  });

  it('a section that is not allowed in its document kind fails', () => {
    expect(rulesOf(edit((d) => (pageOf(d, 'work').sections.push({ ...structuredClone(pageOf(d, 'about').sections[0]!) }))))).toContain('SEED');
  });

  it('a missing page kind or an unknown field fails', () => {
    expect(rulesOf(edit((d) => d.pages.pop()))).toContain('SEED');
    expect(rulesOf(edit((d) => (d.site.doc['unknown_field'] = 1)))).toContain('SEED');
  });
});

describe('catalogue_no (PD-007)', () => {
  const GOLDEN: Record<string, number | undefined> = {
    'hands-henna-and-gold': 1,
    'offerings-and-henna': 2,
    'two-rings-one-morning': 3,
    'terracotta-in-the-afternoon': 4,
    'light-through-still-water': 5,
    'ripples-in-pale-sand': 6,
    'untitled-demo-draft': undefined,
  };

  it('assigns each published demo project a unique number in seed first-publish order from 1', () => {
    const published = seedDocuments.projects.filter((p) => p.status === 'published');
    const numbers = published.map((p) => p.catalogue_no);
    expect(numbers).toEqual([1, 2, 3, 4, 5, 6]);
    expect(new Set(numbers).size).toBe(numbers.length);
    const times = published.map((p) => p.published_at!);
    expect([...times].sort()).toEqual(times);
    for (const n of numbers) expect(CatalogueNo.safeParse(n).success).toBe(true);
  });

  it('a seed change that reassigns an existing project number is caught (golden mapping)', () => {
    const actual = Object.fromEntries(seedDocuments.projects.map((p) => [(p.doc as { slug: string }).slug, p.catalogue_no]));
    expect(actual).toEqual(GOLDEN);
  });

  it('the live snapshots carry catalogue_no, and the never-published project has no snapshot', () => {
    const live = buildSnapshots(seedDocuments).snapshots.filter((s) => s.docType === 'project');
    expect(live.map((s) => (s.docType === 'project' ? s.data.catalogue_no : 0))).toEqual([1, 2, 3, 4, 5, 6]);
    expect(live.some((s) => s.docType === 'project' && s.data.slug === 'untitled-demo-draft')).toBe(false);
  });

  it('fails on a duplicate', () => {
    expect(rulesOf(edit((d) => (projectBySlug(d, 'offerings-and-henna').catalogue_no = 1)))).toContain('PD-007');
  });

  it('fails on a missing value for a published project', () => {
    expect(rulesOf(edit((d) => delete projectBySlug(d, 'offerings-and-henna').catalogue_no))).toContain('PD-007');
  });

  it('fails on a value for a never-published project', () => {
    expect(rulesOf(edit((d) => (projectBySlug(d, 'untitled-demo-draft').catalogue_no = 7)))).toContain('PD-007');
  });

  it('fails when numbers do not follow first-publish order', () => {
    expect(
      rulesOf(
        edit((d) => {
          projectBySlug(d, 'hands-henna-and-gold').catalogue_no = 2;
          projectBySlug(d, 'offerings-and-henna').catalogue_no = 1;
        }),
      ),
    ).toContain('PD-007');
  });

  it('the owner-editable project schema never accepts catalogue_no', () => {
    expect(rulesOf(edit((d) => (projectBySlug(d, 'offerings-and-henna').doc['catalogue_no'] = 2)))).toContain('SEED');
  });
});

describe('PD-011 / featured.work.md 1.2: the home page repeats no photograph', () => {
  const home = seedDocuments.pages.find((p) => p.doc.kind === 'home')!.doc;
  const idsOf = (value: unknown, into: string[] = []): string[] => {
    if (Array.isArray(value)) value.forEach((v) => idsOf(v, into));
    else if (typeof value === 'object' && value !== null) {
      for (const [k, v] of Object.entries(value)) {
        if (k === 'mediaId' && typeof v === 'string') into.push(v);
        else idsOf(v, into);
      }
    }
    return into;
  };

  it('no media id appears twice across hero.cinematic, signature.experience and featured.work', () => {
    const hero = home.sections.filter((s) => s.type === 'hero.cinematic');
    const signature = home.sections.filter((s) => s.type === 'signature.experience');
    const featured = home.sections.find((s) => s.type === 'featured.work');
    expect(featured).toBeDefined();
    const coverOf = (projectId: string): string[] => {
      const p = seedDocuments.projects.find((x) => x.doc.id === projectId)!;
      return idsOf((p.doc as { cover?: unknown }).cover);
    };
    const featuredIds = (featured!.content as { project_ids: string[] }).project_ids.flatMap(coverOf);
    // One group per section; within the signature section the still fallback is one of its own prints, so de-duplicate per section.
    const groups = [...hero, ...signature].map((s) => [...new Set(idsOf(s.content))]);
    const all = [...groups.flat(), ...featuredIds];
    expect(new Set(all).size, 'a photograph is repeated').toBe(all.length);
    expect(featuredIds.length).toBeGreaterThanOrEqual(3);
  });

  it('every featured project is published, so the section renders and the no-repeat rule skips none', () => {
    const featured = home.sections.find((s) => s.type === 'featured.work')!.content as { project_ids: string[] };
    const sig = home.sections.find((s) => s.type === 'signature.experience')!.content as { source_media: { mediaId: string }[] };
    const sigIds = new Set(sig.source_media.map((m) => m.mediaId));
    for (const id of featured.project_ids) {
      const p = seedDocuments.projects.find((x) => x.doc.id === id)!;
      expect(p.status).toBe('published');
      expect(sigIds.has((p.doc as { cover: { mediaId: string } }).cover.mediaId)).toBe(false);
    }
  });
});

describe('testimonials and recognition.list (UD-002 D9, UD-005 interpretation)', () => {
  it('are seeded hidden with zero items on every page that carries them', () => {
    let seen = 0;
    for (const p of seedDocuments.pages) {
      for (const s of p.doc.sections) {
        if (s.type === 'testimonials' || s.type === 'recognition.list') {
          seen++;
          expect(s.hidden, `${p.doc.kind} ${s.type}`).toBe(true);
          expect((s.content as { items: unknown[] }).items).toHaveLength(0);
        }
      }
    }
    expect(seen).toBeGreaterThanOrEqual(4);
  });

  it('no project or collection carries one', () => {
    const body = [...seedDocuments.projects.flatMap((p) => p.doc.body ?? []), ...seedDocuments.collections.flatMap((c) => c.doc.body)];
    expect(body.some((s) => s.type === 'testimonials' || s.type === 'recognition.list')).toBe(false);
  });
});
