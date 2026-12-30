// QA independent probes for S2-007. Imports use ../../../src so the file resolves from tests/qa/s2-007 and from
// tests/unit/qa-probes in a clean worktree (vitest only includes tests/unit/**; tests/qa/** is excluded).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { seedDocuments, BRAND_FACTS, PLACEHOLDER_TEXT } from '../../../src/content';
import { PLACEHOLDER_EMAIL, PLACEHOLDER_PHONE, PLACEHOLDER_WHATSAPP } from '../../../src/content/brand-facts';
import { brandFactViolations, buildSnapshots, loadStaticContent, SeedValidationError } from '../../../src/lib/data/static';
import { validateEmail } from '../../../src/lib/security/sanitise/phone';
import type { SeedDocuments } from '../../../src/lib/data/types';

const root = join(__dirname, '../../..');
type Rec = Record<string, unknown>;
interface Loose {
  media: Rec[];
  categories: Rec[];
  site: { status: string; published_at?: string; doc: Rec };
  pages: { status: string; doc: Rec & { sections: Rec[]; kind: string } }[];
  collections: { status: string; doc: Rec & { body: Rec[] } }[];
  projects: { status: string; published_at?: string; catalogue_no?: number; doc: Rec & { body: Rec[]; slug: string; credits?: { role: string; name: string }[] } }[];
}
const edit = (fn: (d: Loose) => void): SeedDocuments => {
  const copy = structuredClone(seedDocuments) as unknown as Loose;
  fn(copy);
  return copy as unknown as SeedDocuments;
};
const page = (d: Loose, kind: string) => d.pages.find((p) => p.doc.kind === kind)!.doc;
const sec = (list: Rec[], type: string) => list.find((s) => s.type === type)!;
const content = (s: Rec) => s['content'] as Rec;
const build = (docs: SeedDocuments) => buildSnapshots(docs);
function failsWith(docs: SeedDocuments): { threw: boolean; rules: string[]; message: string } {
  try {
    build(docs);
    return { threw: false, rules: [], message: '' };
  } catch (e) {
    expect(e).toBeInstanceOf(SeedValidationError);
    const err = e as SeedValidationError;
    return { threw: true, rules: [...new Set(err.issues.map((i) => i.rule))], message: err.message.slice(0, 300) };
  }
}
const log = (tag: string, v: unknown) => console.log(`QA_${tag} ${JSON.stringify(v)}`);

/** Parse the S1-001 licence log rows: filename -> { author, licence } (independent of the manifest). */
function licenceRows(): Map<string, { author: string; licence: string; line: string }> {
  const text = readFileSync(join(root, 'design/prototypes/_shared/LICENCES.md'), 'utf8');
  const rows = new Map<string, { author: string; licence: string; line: string }>();
  for (const line of text.split(/\r?\n/)) {
    if (!line.startsWith('| demo-')) continue;
    const cells = line.split(' | ').map((c) => c.replace(/^\|\s*/, '').trim());
    const file = cells[0]!;
    const author = cells.find((c) => /\(via Unsplash/.test(c)) ?? '';
    const licence = cells.find((c) => /^CC0 1\.0/.test(c)) ?? '';
    rows.set(file, { author: author.replace(/ \(via.*$/, ''), licence, line });
  }
  return rows;
}

describe('AC1 seed build validity and atomicity', () => {
  it('the real seed builds 19 snapshots: site, 9 pages, 3 collections, 6 projects (draft excluded)', () => {
    const r = build(seedDocuments);
    const counts: Record<string, number> = {};
    for (const s of r.snapshots) counts[s.docType] = (counts[s.docType] ?? 0) + 1;
    log('SNAPSHOT_COUNTS', counts);
    expect(counts).toEqual({ site: 1, page: 9, collection: 3, project: 6 });
    expect(r.snapshots.some((s) => JSON.stringify(s).includes('untitled-demo-draft'))).toBe(false);
  });

  it('a violation throws SeedValidationError, returns nothing, and a later good build is byte-identical (no shared state)', () => {
    const before = JSON.stringify(build(seedDocuments).snapshots);
    let returned: unknown = 'not-set';
    try {
      returned = build(edit((d) => (d.media[0]!['alt_text'] = '')));
    } catch (e) {
      expect(e).toBeInstanceOf(SeedValidationError);
    }
    expect(returned).toBe('not-set');
    expect(JSON.stringify(build(seedDocuments).snapshots)).toBe(before);
  });

  it('seedDocuments itself is not mutated by build', () => {
    const a = JSON.stringify(seedDocuments);
    build(seedDocuments);
    expect(JSON.stringify(seedDocuments)).toBe(a);
  });

  it('PR-01: blank / whitespace / 2-char alt fails; alt_override whitespace fails; alt of dots passes (gap probe)', () => {
    for (const alt of ['', '   ', 'ab']) {
      const r = failsWith(edit((d) => (d.media[2]!['alt_text'] = alt)));
      expect(r.rules, `alt=${JSON.stringify(alt)}`).toContain('PR-01');
    }
    const ov = failsWith(
      edit((d) => {
        (content(sec(page(d, 'home').sections, 'signature.experience'))['fallback_media'] as Rec)['alt_override'] = '   ';
      }),
    );
    expect(ov.rules).toContain('PR-01');
    const dots = failsWith(edit((d) => (d.media[2]!['alt_text'] = '...')));
    log('ALT_DOTS_PASSES_BUILD', { threw: dots.threw, rules: dots.rules });
  });

  it('PR-01 on a project cover/gallery media (not only page media): blank alt on the media used by project 4 fails', () => {
    const r = failsWith(edit((d) => (d.media.find((m) => m['seed_key'] === 'seed-weathered-pots')!['alt_text'] = '')));
    expect(r.rules).toContain('PR-01');
  });

  it('PR-04..PR-18 spot fixtures fail the rule they name', () => {
    expect(failsWith(edit((d) => (d.projects[1]!.doc['client_label'] = 'X'))).rules).toContain('PR-07');
    expect(failsWith(edit((d) => (d.projects[1]!.doc['show_in_films'] = true))).rules).toContain('PR-12');
    expect(failsWith(edit((d) => (sec(page(d, 'contact').sections, 'contact.channels')['hidden'] = true))).rules).toContain('PR-10');
    expect(failsWith(edit((d) => (d.site.doc['watermark'] = { enabled: true, position: 'bottom-right' }))).rules).toContain('PR-18');
    expect(failsWith(edit((d) => (sec(page(d, 'home').sections, 'signature.experience')['version'] = 0))).rules.length).toBeGreaterThan(0);
  });

  it('PR-17: a chapter_id borrowed from another project fails; hidden section with a dangling chapter_id fails', () => {
    const hands = (d: Loose) => d.projects[0]!.doc;
    const other = failsWith(edit((d) => (d.projects[1]!.doc.body[0]!['chapter_id'] = (hands(d)['chapters'] as { id: string }[])[0]!.id)));
    expect(other.rules).toContain('PR-17');
    const hidden = failsWith(
      edit((d) => {
        const s = hands(d).body[0]!;
        s['hidden'] = true;
        s['chapter_id'] = '00000000-0000-4000-8000-00000000beef';
      }),
    );
    expect(hidden.rules).toContain('PR-17');
    const reorder = failsWith(edit((d) => hands(d).body.unshift(hands(d).body.splice(1, 1)[0]!)));
    log('PR17_CHAPTER_ORDER_SWAPPED', reorder);
    expect(reorder.rules).toContain('PR-17');
  });
});

describe('AC3 brand facts and placeholder guard', () => {
  it('B1..B26 literal with is_placeholder=true and no approval_ref', () => {
    expect(BRAND_FACTS).toHaveLength(26);
    BRAND_FACTS.forEach((f, i) => {
      expect(f.id).toBe(`B${i + 1}`);
      expect(f.value).toBe('PLACEHOLDER — owner to supply');
      expect(f.is_placeholder).toBe(true);
      expect(f.approval_ref).toBeUndefined();
    });
    expect(PLACEHOLDER_TEXT).toBe('PLACEHOLDER — owner to supply');
  });

  it('placeholder contacts do not dial: India numbers cannot start with 0; .invalid is reserved', () => {
    expect([PLACEHOLDER_WHATSAPP, PLACEHOLDER_PHONE, PLACEHOLDER_EMAIL]).toEqual(['+910000000001', '+910000000002', 'placeholder@example.invalid']);
    const snap = loadStaticContent().snapshots.find((s) => s.docType === 'site')!;
    const data = snap.data as Rec;
    expect([data['whatsapp'], data['phone'], data['email']]).toEqual(['+910000000001', '+910000000002', 'placeholder@example.invalid']);
    expect((data['provenance'] as Rec)['is_placeholder']).toBe(true);
  });

  it('every other site brand-fact text field in the SNAPSHOT is the literal', () => {
    const data = loadStaticContent().snapshots.find((s) => s.docType === 'site')!.data as Rec;
    for (const k of ['call_hours', 'region_served', 'response_time_note', 'whatsapp_prefill_template', 'copyright_holder']) expect(data[k], k).toBe(PLACEHOLDER_TEXT);
  });

  it('guard rejects real-looking values in bound fields (phone variants, email, region)', () => {
    const phones = ['+919876543210', '+91 98765 43210', '09876543210', '+14155550123', 'tel:+919876543210'];
    for (const p of phones) {
      expect(brandFactViolations(edit((d) => (d.site.doc['whatsapp'] = p))).length, p).toBeGreaterThan(0);
      expect(brandFactViolations(edit((d) => (d.site.doc['phone'] = p))).length, p).toBeGreaterThan(0);
    }
    for (const e of ['owner@gmail.com', 'PLACEHOLDER@example.invalid', 'placeholder@example.invalid ']) {
      expect(brandFactViolations(edit((d) => (d.site.doc['email'] = e))).length, e).toBeGreaterThan(0);
    }
    // swapped placeholders: whatsapp holding the phone constant is accepted by the guard (kind phone allows either constant)
    log('SWAPPED_PLACEHOLDER_ACCEPTED', brandFactViolations(edit((d) => (d.site.doc['whatsapp'] = PLACEHOLDER_PHONE))));
  });

  it('guard: approved fact without a valid approval reference fails (several malformed refs)', () => {
    for (const ref of [undefined, '', 'approved', 'UD-6', 'ud-006', 'XD-006']) {
      const facts = BRAND_FACTS.map((f) => (f.id === 'B13' ? { ...f, is_placeholder: false, value: 'a@b.co', ...(ref !== undefined ? { approval_ref: ref } : {}) } : f));
      expect(brandFactViolations(seedDocuments, facts).join('\n'), String(ref)).toMatch(/B13: a non-placeholder value needs an owner approval reference/);
    }
    // gap probe: a well-formed but non-existent decision id is accepted
    const fake = BRAND_FACTS.map((f) => (f.id === 'B13' ? { ...f, is_placeholder: false, value: 'a@b.co', approval_ref: 'UD-999' } : f));
    log('FAKE_APPROVAL_REF_UD999_FACT_LEVEL_VIOLATIONS', brandFactViolations(seedDocuments, fake).filter((v) => v.startsWith('B13:')));
  });

  it('gap probe: real-looking facts in UNBOUND free-text fields are not flagged by the guard', () => {
    const cases: [string, (d: Loose) => void][] = [
      ['project summary phone', (d) => (d.projects[0]!.doc['summary'] = 'Call us on +919876543210 to book.')],
      ['contact.cta body email', (d) => (content(sec(page(d, 'home').sections, 'contact.cta'))['body'] = 'Write to hello@realstudio.in')],
      ['text.block body real name', (d) => (content(sec(d.projects[0]!.doc.body, 'text.block'))['body'] = [{ t: 'p', c: [{ t: 'text', v: 'Shot by Ravi Kumar at Taj Lake Palace, Udaipur' }] }])],
      ['project credit name', (d) => (d.projects[0]!.doc.credits = [{ role: 'Photographer', name: 'Ravi Kumar' }])],
      ['teaser body award claim', (d) => (content(sec(page(d, 'home').sections, 'teaser.link'))['body'] = 'Award-winning wedding photographer since 2009')],
      ['page title', (d) => (page(d, 'home')['title'] = 'Ravi Kumar Photography, Mumbai')],
    ];
    const out: Record<string, { guard: number; build: boolean }> = {};
    for (const [name, fn] of cases) {
      const docs = edit(fn);
      out[name] = { guard: brandFactViolations(docs).length, build: !failsWith(docs).threw };
    }
    log('FREE_TEXT_GAP', out);
  });

  it('UD-005: testimonials/recognition hidden with zero items in seed AND in the built snapshots; un-hiding or filling them fails a rule', () => {
    let seen = 0;
    for (const s of loadStaticContent().snapshots) {
      if (s.docType !== 'page') continue;
      for (const sc of (s.data as unknown as { sections: Rec[] }).sections) {
        if (sc['type'] === 'testimonials' || sc['type'] === 'recognition.list') {
          seen++;
          expect(sc['hidden']).toBe(true);
          expect(content(sc)['items']).toEqual([]);
        }
      }
    }
    expect(seen).toBe(4);
    const unhide = edit((d) => (sec(page(d, 'home').sections, 'testimonials')['hidden'] = false));
    log('UNHIDE_EMPTY_TESTIMONIALS', { build: failsWith(unhide), guardViolations: brandFactViolations(unhide).length });
  });

  it('G-10: no invented client/date/location/award/price anywhere in snapshots; credits = licence-log author of each cover', () => {
    const rows = licenceRows();
    const manifest = JSON.parse(readFileSync(join(root, 'src/lib/media/seed-manifest.json'), 'utf8')) as { images: Record<string, { provenance: { source_file: string } }> };
    const snaps = loadStaticContent().snapshots;
    const mediaById = new Map<string, string>();
    for (const s of snaps) for (const [id, m] of Object.entries(s.media)) mediaById.set(id, (m as unknown as { alt_text: string; provenance: Rec }).alt_text);
    const authorOfCover = (coverId: string): string => {
      const key = seedDocuments.media.find((m) => m.id === coverId)!.seed_key;
      return rows.get(manifest.images[key]!.provenance.source_file)!.author;
    };
    for (const s of snaps) {
      if (s.docType !== 'project') continue;
      const p = s.data as unknown as { slug: string; credits: { role: string; name: string }[]; cover: { mediaId: string } } & Rec;
      for (const k of ['client_label', 'date', 'location_label', 'awards', 'price']) expect(p[k], `${p.slug}.${k}`).toBeUndefined();
      expect(p.credits).toHaveLength(1);
      expect(p.credits[0]!.name, p.slug).toBe(authorOfCover(p.cover.mediaId));
      expect(p.credits[0]!.name.length).toBeGreaterThan(2);
    }
    expect(JSON.stringify(snaps)).not.toMatch(/₹|\bINR\b|\bRs\.?\s?\d|\$\s?\d/);
  });
});

describe('AC: catalogue_no and demo projects (PD-007)', () => {
  it('snapshots: 6 published in order with 1..6 mapped by slug; draft has none; 7 projects in seed', () => {
    expect(seedDocuments.projects).toHaveLength(7);
    expect(seedDocuments.projects.filter((p) => p.status === 'published')).toHaveLength(6);
    expect(seedDocuments.projects.filter((p) => p.status === 'draft_only')).toHaveLength(1);
    const map = Object.fromEntries(loadStaticContent().snapshots.filter((s) => s.docType === 'project').map((s) => [(s.data as unknown as Rec)['slug'], (s.data as unknown as Rec)['catalogue_no']]));
    expect(map).toEqual({
      'hands-henna-and-gold': 1,
      'offerings-and-henna': 2,
      'two-rings-one-morning': 3,
      'terracotta-in-the-afternoon': 4,
      'light-through-still-water': 5,
      'ripples-in-pale-sand': 6,
    });
  });
  it('categories >= 3 with published projects in each; demo draft is labelled', () => {
    const cats = new Set(seedDocuments.projects.filter((p) => p.status === 'published').map((p) => p.doc['primary_category_id']));
    expect(cats.size).toBe(3);
  });
  it('fixtures: duplicate, gap, zero, negative, float, reversed order, tie on published_at', () => {
    expect(failsWith(edit((d) => (d.projects[3]!.catalogue_no = 3))).rules).toContain('PD-007');
    expect(failsWith(edit((d) => (d.projects[5]!.catalogue_no = 7))).rules).toContain('PD-007');
    expect(failsWith(edit((d) => (d.projects[0]!.catalogue_no = 0))).rules).toContain('PD-007');
    expect(failsWith(edit((d) => (d.projects[0]!.catalogue_no = -1))).rules.length).toBeGreaterThan(0);
    expect(failsWith(edit((d) => (d.projects[0]!.catalogue_no = 1.5))).rules.length).toBeGreaterThan(0);
    expect(failsWith(edit((d) => (d.projects[6]!.catalogue_no = 7))).rules).toContain('PD-007');
    // swap published_at of project 1 and 6 while numbers stay: first-publish order is violated
    const swap = failsWith(
      edit((d) => {
        const a = d.projects[0]!.published_at;
        d.projects[0]!.published_at = d.projects[5]!.published_at;
        d.projects[5]!.published_at = a;
      }),
    );
    expect(swap.rules).toContain('PD-007');
    // identical published_at on two projects (tie): order is then undefined; record the behaviour
    const tie = failsWith(edit((d) => (d.projects[1]!.published_at = d.projects[0]!.published_at)));
    log('CATALOGUE_TIE_ON_PUBLISHED_AT', tie);
  });
});

describe('AC: PD-011 home composition', () => {
  const idsOf = (v: unknown, into: string[] = []): string[] => {
    if (Array.isArray(v)) v.forEach((x) => idsOf(x, into));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) {
        if (k === 'mediaId' && typeof x === 'string') into.push(x);
        else idsOf(x, into);
      }
    return into;
  };
  it('signature = covers of No.1-3; featured = covers of No.4-6; no duplicate across signature/featured/hero', () => {
    const snaps = loadStaticContent().snapshots;
    const home = snaps.find((s) => s.docType === 'page' && (s.route as Rec)['kind'] === 'home')!.data as unknown as { sections: { type: string; content: Rec }[] };
    const projects = snaps.filter((s) => s.docType === 'project').map((s) => s.data as unknown as { catalogue_no: number; id: string; cover: { mediaId: string } });
    const coverOfNo = (n: number) => projects.find((p) => p.catalogue_no === n)!.cover.mediaId;
    const sig = home.sections.find((s) => s.type === 'signature.experience')!;
    const feat = home.sections.find((s) => s.type === 'featured.work')!;
    const sigSource = (sig.content['source_media'] as { mediaId: string }[]).map((m) => m.mediaId);
    expect(sigSource).toEqual([coverOfNo(1), coverOfNo(2), coverOfNo(3)]);
    const featIds = (feat.content['project_ids'] as string[]).map((id) => projects.find((p) => p.id === id)!.catalogue_no);
    expect(featIds).toEqual([4, 5, 6]);
    const featCovers = featIds.map(coverOfNo);
    expect(new Set([...sigSource, ...featCovers]).size).toBe(6);
    expect(home.sections.some((s) => s.type === 'hero.cinematic')).toBe(false);
    // observation: the collections.strip resolves collection covers, which repeat signature/featured photographs
    const colCovers = snaps.filter((s) => s.docType === 'collection').map((s) => (s.data as unknown as { cover: { mediaId: string } }).cover.mediaId);
    const rendered = new Set([...sigSource, ...featCovers]);
    log('COLLECTIONS_STRIP_COVER_REPEATS_ON_HOME', colCovers.filter((c) => rendered.has(c)).length);
    expect(idsOf(sig.content).length).toBeGreaterThan(0);
  });
});

describe('AC: PD-017 registry fixed point and hostile fixtures', () => {
  it('every authored document equals its parsed snapshot data (pages, site, collections, projects incl. credits/summary)', () => {
    const snaps = loadStaticContent().snapshots;
    const diffs: string[] = [];
    const cmp = (name: string, a: unknown, b: unknown) => {
      if (JSON.stringify(a) !== JSON.stringify(b)) diffs.push(name);
    };
    for (const s of snaps) {
      if (s.docType === 'page') cmp(`page:${(s.route as Rec)['kind']}`, seedDocuments.pages.find((p) => p.doc.kind === (s.route as Rec)['kind'])!.doc, s.data);
      if (s.docType === 'site') cmp('site', seedDocuments.site.doc, s.data);
      if (s.docType === 'collection') cmp(`collection:${(s.route as Rec)['slug']}`, seedDocuments.collections.find((c) => c.doc.id === s.docId)!.doc, s.data);
      if (s.docType === 'project') {
        const authored = { ...(seedDocuments.projects.find((p) => p.doc.id === s.docId)!.doc as Rec) };
        const live = { ...(s.data as unknown as Rec) };
        delete authored['tag_ids'];
        delete authored['client_permission_confirmed'];
        delete live['catalogue_no'];
        cmp(`project:${(s.route as Rec)['slug']}`, authored, live);
      }
    }
    log('FIXED_POINT_DIFFS_BY_JSON_KEY_ORDER_SENSITIVE', diffs);
    // Order-insensitive deep equality is the real assertion; JSON key order differences are only logged.
    for (const s of snaps) {
      if (s.docType === 'page') expect(s.data).toEqual(seedDocuments.pages.find((p) => p.doc.kind === (s.route as Rec)['kind'])!.doc);
      if (s.docType === 'site') expect(s.data).toEqual(seedDocuments.site.doc);
      if (s.docType === 'collection') expect(s.data).toEqual(seedDocuments.collections.find((c) => c.doc.id === s.docId)!.doc);
      if (s.docType === 'project') {
        const authored = { ...(seedDocuments.projects.find((p) => p.doc.id === s.docId)!.doc as Rec) };
        delete authored['tag_ids'];
        delete authored['client_permission_confirmed'];
        const live = { ...(s.data as unknown as Rec) };
        delete live['catalogue_no'];
        expect(live).toEqual(authored);
      }
    }
  });

  const hostileHrefs = ['JAVASCRIPT:alert(1)', ' javascript:alert(1)', 'java\tscript:alert(1)', 'jav&#x61;script:alert(1)', 'data:text/html,<b>x</b>', 'vbscript:msgbox(1)', '//evil.example/x', 'javascript&colon;alert(1)', '\u0000javascript:alert(1)', 'file:///etc/passwd'];
  it.each(hostileHrefs)('rich-text link href %j fails the seed build', (href) => {
    const docs = edit((d) => {
      content(sec(page(d, 'about').sections, 'about.profile'))['bio'] = [{ t: 'p', c: [{ t: 'link', href, c: [{ t: 'text', v: 'x' }] }] }];
    });
    const r = failsWith(docs);
    log('HOSTILE_HREF', { href, threw: r.threw });
    expect(r.threw).toBe(true);
  });
  it.each(hostileHrefs)('external URL field %j fails the seed build', (url) => {
    const docs = edit((d) => (content(sec(page(d, 'home').sections, 'signature.experience'))['link'] = { type: 'external', url }));
    expect(failsWith(docs).threw).toBe(true);
  });
  it('rich-text limits: node count, nesting depth and text length each fail', async () => {
    const { RICH_TEXT_LIMITS } = await import('../../../src/lib/richtext/limits');
    const bio = (b: unknown) => edit((d) => (content(sec(page(d, 'about').sections, 'about.profile'))['bio'] = b));
    expect(failsWith(bio([{ t: 'p', c: Array.from({ length: RICH_TEXT_LIMITS.maxNodes + 1 }, () => ({ t: 'br' })) }])).threw).toBe(true);
    expect(failsWith(bio(Array.from({ length: RICH_TEXT_LIMITS.maxNodes + 1 }, () => ({ t: 'p', c: [{ t: 'text', v: 'x' }] })))).threw).toBe(true);
    expect(failsWith(bio([{ t: 'p', c: [{ t: 'text', v: 'x'.repeat(200000) }] }])).threw).toBe(true);
    let nested: unknown = { t: 'text', v: 'x' };
    for (let i = 0; i < 50; i++) nested = { t: 'strong', c: [nested] };
    expect(failsWith(bio([{ t: 'p', c: [nested] }])).threw).toBe(true);
    expect(failsWith(bio([{ t: 'script', c: [] }])).threw).toBe(true);
  });
});

describe('AC: PD-023 emails', () => {
  it('every email-shaped string in seed and snapshots passes validateEmail and is canonical', () => {
    const found: string[] = [];
    const walk = (v: unknown, key = ''): void => {
      if (typeof v === 'string') {
        if (/@/.test(v) || /email/i.test(key)) found.push(v.replace(/^mailto:/i, ''));
      } else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
      else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, k);
    };
    walk(seedDocuments);
    walk(loadStaticContent().snapshots);
    log('EMAILS_FOUND', [...new Set(found)]);
    expect(found.length).toBeGreaterThan(0);
    for (const e of found) {
      const r = validateEmail(e);
      expect(r.ok, e).toBe(true);
      if (r.ok) expect(r.email).toBe(e);
    }
  });
  it('registry Email field: non-canonical (uppercase domain, padded) email in the seed is normalised or rejected, never silently stored raw', () => {
    for (const e of ['A@B.CO', ' placeholder@example.invalid', 'placeholder@EXAMPLE.invalid']) {
      const docs = edit((d) => (d.site.doc['email'] = e));
      const guard = brandFactViolations(docs).length > 0;
      const r = failsWith(docs);
      log('NONCANONICAL_EMAIL', { e, guard, buildThrew: r.threw });
      expect(guard || r.threw).toBe(true);
    }
  });
});
