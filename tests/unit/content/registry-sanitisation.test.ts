// S2-021: the section registry delegates to the S2-005 sanitisation library (C-A-0010-3 on section content).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  ExternalUrl,
  DOC_KINDS,
  SiteSettings,
  codePointLength,
  normalisePlainBlock,
  normalisePlainLine,
  plainBlock,
  plainLine,
  richText,
} from '../../../src/lib/content/types';
import { block, strictRichText } from '../../../src/lib/richtext/schema';
import { RICH_TEXT_LIMITS as L } from '../../../src/lib/richtext/limits';
import { hasForbiddenChars, normaliseT1, normaliseT2 } from '../../../src/lib/security/sanitise/text';
import { canonicaliseUrl, validateUrl } from '../../../src/lib/security/sanitise/url';
import {
  ProjectEditorSchema,
  ProjectLiveSchema,
  getSectionDefinition,
  sectionDefinitions,
  sectionListSchema,
} from '../../../src/sections';
import { walk } from '../sections/support/walk';

type Def = { type: string } & Record<string, unknown>;
const defOf = (schema: unknown): Def => (schema as { _zod: { def: Def } })._zod.def;

// ---------------------------------------------------------------------------------------------------------------------
// 1. Walk: every rich-text field is built by strictRichText
// ---------------------------------------------------------------------------------------------------------------------

/** A rich-text root is an array whose element is a union discriminated on `t` with a `p`/`ul`/`ol`/`quote`/`h` option. */
function isRichTextRoot(schema: z.ZodType): boolean {
  const def = defOf(schema);
  if (def.type !== 'array') return false;
  const el = defOf(def.element);
  if (el.type !== 'union') return false;
  return (el.options as unknown[]).some((o) => {
    const t = (defOf(o).shape as Record<string, z.ZodType> | undefined)?.t;
    const values = t ? (defOf(t).values as unknown[] | undefined) : undefined;
    return values?.some((v) => v === 'p' || v === 'ul' || v === 'ol' || v === 'quote' || v === 'h') ?? false;
  });
}

/** Paths of rich-text roots whose element is not the S2-005 `block` union (hand-rolled ASTs). */
function localAsts(root: z.ZodType): { roots: string[]; offenders: string[] } {
  const roots: string[] = [];
  const offenders: string[] = [];
  walk(root, (n) => {
    if (!isRichTextRoot(n.schema)) return;
    roots.push(n.path);
    if (defOf(n.schema).element !== block) offenders.push(n.path);
  });
  return { roots, offenders };
}

describe('rich-text fields are built by strictRichText (C-A-0010-3)', () => {
  it('the helper recognises strictRichText and richText() output', () => {
    expect(localAsts(z.strictObject({ a: strictRichText() })).offenders).toEqual([]);
    expect(localAsts(z.strictObject({ a: richText({ maxBlocks: 3, maxChars: 30 }) })).roots).toEqual(['a']);
  });

  it('FIXTURE: a hand-rolled rich-text schema fails the walk', () => {
    const handRolled = z.array(
      z.discriminatedUnion('t', [z.strictObject({ t: z.literal('p'), c: z.array(z.strictObject({ t: z.literal('text'), v: z.string() })) })]),
    );
    const found = localAsts(z.strictObject({ body: handRolled }));
    expect(found.roots).toEqual(['body']);
    expect(found.offenders).toEqual(['body']);
  });

  it('all 24 section definitions: every rich-text field uses the single S2-005 block union, none a local AST', () => {
    expect(sectionDefinitions).toHaveLength(24);
    const all: string[] = [];
    for (const def of sectionDefinitions) {
      const { roots, offenders } = localAsts(def.schema as unknown as z.ZodType);
      expect(offenders, def.type).toEqual([]);
      all.push(...roots.map((r) => `${def.type}:${r}`));
    }
    // text.block.body, about.profile.bio, services.list.items[].details, legal.document.body (story.ts and pages.ts).
    expect(all.sort()).toEqual(['about.profile:bio', 'legal.document:body', 'services.list:items[].details', 'text.block:body']);
  });

  it('page, project and site_settings documents: no local AST', () => {
    const docs: Array<[string, z.ZodType]> = [
      ...DOC_KINDS.map((k) => [`page:${k}`, sectionListSchema(k) as unknown as z.ZodType] as [string, z.ZodType]),
      ['project (editor)', ProjectEditorSchema],
      ['project (live)', ProjectLiveSchema],
      ['site_settings', SiteSettings],
    ];
    let total = 0;
    for (const [name, schema] of docs) {
      const { roots, offenders } = localAsts(schema);
      expect(offenders, name).toEqual([]);
      total += roots.length;
    }
    // Page and project documents carry rich text through their sections (4 fields each across the page kinds that allow them).
    expect(total).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// 2. Limits reach registry fields
// ---------------------------------------------------------------------------------------------------------------------

const text = (v: string) => ({ t: 'text' as const, v });
const para = (n: number) => ({ t: 'p' as const, c: Array.from({ length: n }, () => text('x')) });

function field(type: string, key: string): z.ZodType {
  const def = getSectionDefinition(type)!;
  return (def.schema as unknown as { shape: Record<string, z.ZodType> }).shape[key]!;
}

/** story.ts text.block.body (field limits 20 blocks / 4000 chars) and pages.ts legal.document.body (clamped to the ceilings). */
const FIELDS = [
  { name: 'story.ts text.block.body', schema: () => field('text.block', 'body'), maxBlocks: 20, maxChars: 4000 },
  { name: 'pages.ts legal.document.body', schema: () => field('legal.document', 'body'), maxBlocks: L.maxBlocks, maxChars: L.maxChars },
] as const;

describe.each(FIELDS)('limits reach $name', ({ schema, maxBlocks, maxChars }) => {
  // Node ceiling: 500 nodes. 5 paragraphs of up to 100 inline nodes: 5 blocks + 495 inlines = 500.
  it('node limit: exactly 500 nodes parses, 501 is rejected', () => {
    const doc = (inlines: number) => [para(100), para(100), para(100), para(100), para(inlines - 400)];
    expect(schema().safeParse(doc(495)).success).toBe(true);
    expect(schema().safeParse(doc(496)).success).toBe(false);
  });

  it('depth limit: block > link > text (depth 3) parses, a link nested in a link is rejected', () => {
    const link = (c: unknown[]) => [{ t: 'p', c: [{ t: 'link', href: 'https://example.com/', c }] }];
    expect(schema().safeParse(link([text('ok')])).success).toBe(true);
    expect(schema().safeParse(link([{ t: 'link', href: 'https://example.com/', c: [text('deep')] }])).success).toBe(false);
  });

  it('total-character limit: exactly the field maximum parses, one more is rejected', () => {
    const doc = (chars: number) => {
      const nodes: Array<{ t: 'text'; v: string }> = [];
      for (let left = chars; left > 0; left -= 2000) nodes.push(text('a'.repeat(Math.min(2000, left))));
      return [{ t: 'p', c: nodes }];
    };
    expect(schema().safeParse(doc(maxChars)).success).toBe(true);
    expect(schema().safeParse(doc(maxChars + 1)).success).toBe(false);
  });

  it('block limit: exactly the maximum number of blocks parses, one more is rejected', () => {
    const doc = (n: number) => Array.from({ length: n }, () => ({ t: 'p', c: [text('x')] }));
    expect(schema().safeParse(doc(maxBlocks)).success).toBe(true);
    expect(schema().safeParse(doc(maxBlocks + 1)).success).toBe(false);
  });

  it('one text node over 2000 characters is rejected', () => {
    expect(schema().safeParse([{ t: 'p', c: [text('a'.repeat(2000))] }]).success).toBe(true);
    expect(schema().safeParse([{ t: 'p', c: [text('a'.repeat(2001))] }]).success).toBe(false);
  });
});

describe('field-level limits in the definitions are unchanged', () => {
  it('declared maxBlocks / maxChars are the S2-004 values (effective value is min(field, ceiling))', () => {
    const src = (f: string) => fs.readFileSync(path.join(process.cwd(), 'src/sections/definitions', f), 'utf8');
    expect(src('story.ts')).toContain('richText({ maxBlocks: 20, maxChars: 4000 })');
    expect(src('pages.ts')).toContain('richText({ maxBlocks: 20, maxChars: 4000 })');
    expect(src('pages.ts')).toContain('richText({ maxBlocks: 12, maxChars: 2500 })');
    expect(src('pages.ts')).toContain('richText({ maxBlocks: 120, maxChars: 30000 })');
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// 3. One rich-text AST in src/
// ---------------------------------------------------------------------------------------------------------------------

function readTree(dir: string, out = new Map<string, string>()): Map<string, string> {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) readTree(full, out);
    else if (/\.(ts|tsx|js|mjs|astro)$/.test(entry.name)) out.set(path.relative(process.cwd(), full).split(path.sep).join('/'), fs.readFileSync(full, 'utf8'));
  }
  return out;
}

describe('exactly one rich-text AST in src/', () => {
  it('the block union literals exist only in src/lib/richtext/schema.ts', () => {
    const files = readTree(path.join(process.cwd(), 'src'));
    const holders = [...files.entries()].filter(([, s]) => /z\.literal\(\s*'(ul|ol|quote|ilink)'\s*\)/.test(s)).map(([f]) => f);
    expect(holders).toEqual(['src/lib/richtext/schema.ts']);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// 4. URL parity
// ---------------------------------------------------------------------------------------------------------------------

const URL_INPUTS = [
  'https://example.com',
  'https://example.com/path?q=1#frag',
  'HTTPS://EXAMPLE.COM/Path',
  'https://www.instagram.com/ub.photography',
  '  https://example.com/  ',
  '\thttps://example.com/\n',
  'https://example.com:443/',
  'https://example.com:8443/',
  'http://example.com/',
  'https://user:pw@example.com/',
  'https://192.168.0.1/',
  'https://[::1]/',
  'https:/example.com',
  'https:///example.com',
  'https://exa mple.com/',
  'https://example.com/\u0000',
  'https://example.com/\u200E',
  'https://example.com\\evil',
  '//example.com',
  '/relative/path',
  '#anchor',
  'javascript:alert(1)',
  'JaVaScRiPt:alert(1)',
  'data:text/html,<script>1</script>',
  'vbscript:msgbox(1)',
  'file:///etc/passwd',
  'ftp://example.com/',
  'mailto:hello@example.com',
  'MAILTO:Hello@Example.COM',
  'mailto:hello@example.com?bcc=evil@example.com',
  'mailto:a@b.co,c@d.co',
  'tel:+919876543210',
  'Tel:+919876543210',
  'tel:+91-98765-43210',
  'tel:+91ABCDEFGHIJ',
  'tel:9876543210',
  'https://wa.me/919876543210',
  'HTTPS://WA.ME/919876543210',
  'https://wa.me/919876543210?text=Hello',
  'https://wa.me/919876543210?foo=bar',
  'https://wa.me.evil.example/919876543210',
  'https://xwa.me/919876543210',
  'https://wa.me/abc',
  '',
  '   ',
  `https://example.com/${'a'.repeat(2100)}`,
];

const link = (href: string) => [{ t: 'p', c: [{ t: 'link', href, c: [text('x')] }] }];

describe('URL parity: registry fields vs validateUrl / canonicaliseUrl (>= 30 inputs)', () => {
  it('has at least 30 inputs including the named hostile forms', () => {
    expect(URL_INPUTS.length).toBeGreaterThanOrEqual(30);
  });

  it.each(URL_INPUTS.map((i) => [JSON.stringify(i.length > 60 ? `${i.slice(0, 40)}...(${i.length})` : i), i] as const))(
    'rich-text link href %s',
    (_label, input) => {
      const expected = validateUrl(input);
      const r = richText({ maxBlocks: 2, maxChars: 10 }).safeParse(link(input));
      expect(r.success).toBe(expected.ok);
      if (r.success && expected.ok) {
        const node = (r.data[0] as { c: Array<{ href: string }> }).c[0]!;
        expect(node.href).toBe(expected.href);
        expect(node.href).toBe(canonicaliseUrl(input));
      }
    },
  );

  it.each(URL_INPUTS.map((i) => [JSON.stringify(i.length > 60 ? `${i.slice(0, 40)}...(${i.length})` : i), i] as const))(
    'ExternalUrl %s (https only)',
    (_label, input) => {
      const expected = validateUrl(input, ['https']);
      const r = ExternalUrl.safeParse(input);
      expect(r.success).toBe(expected.ok);
      if (r.success && expected.ok) expect(r.data).toBe(expected.href);
    },
  );

  it('named hostile forms resolve as specified', () => {
    const rich = (i: string) => richText({ maxBlocks: 2, maxChars: 10 }).safeParse(link(i)).success;
    for (const bad of [
      'javascript:alert(1)',
      'data:text/html,<script>1</script>',
      'vbscript:msgbox(1)',
      '//example.com',
      'mailto:hello@example.com?bcc=evil@example.com',
      'tel:+91ABCDEFGHIJ',
      'https://wa.me/12345',
      'https://example.com/\u0000',
    ]) {
      expect(rich(bad), bad).toBe(false);
    }
    for (const good of ['MAILTO:Hello@Example.COM', 'Tel:+919876543210', 'HTTPS://WA.ME/919876543210', '  https://example.com/  ']) {
      expect(rich(good), good).toBe(true);
    }
    const out = (i: string) => (richText({ maxBlocks: 2, maxChars: 10 }).parse(link(i))[0] as { c: Array<{ href: string }> }).c[0]!.href;
    expect(out('MAILTO:Hello@Example.COM')).toBe((validateUrl('MAILTO:Hello@Example.COM') as { href: string }).href);
    expect(out('MAILTO:Hello@Example.COM')).toBe('mailto:Hello@example.com');
    expect(out('Tel:+919876543210')).toBe('tel:+919876543210');
    expect(out('HTTPS://WA.ME/919876543210')).toBe('https://wa.me/919876543210');
    // Lookalike hosts are ordinary https hosts, never wa.me: they cannot carry a wa.me number form or pass as one.
    for (const host of ['wa.me.evil.example', 'xwa.me']) {
      const r = validateUrl(`https://${host}/919876543210`);
      expect(r.ok && r.kind).toBe('https');
      expect(out(`https://${host}/919876543210`)).toBe(`https://${host}/919876543210`);
    }
    // The https-only ExternalUrl never accepts a wa.me, mailto or tel value.
    expect(ExternalUrl.safeParse('https://wa.me/919876543210').success).toBe(false);
    expect(ExternalUrl.safeParse('mailto:hello@example.com').success).toBe(false);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// 5. Normaliser parity
// ---------------------------------------------------------------------------------------------------------------------

const CODE_POINTS: number[] = [
  0x200e, 0x200f, 0x061c, 0x2060, 0x180e,
  0x202a, 0x202b, 0x202c, 0x202d, 0x202e,
  0x2066, 0x2067, 0x2068, 0x2069, 0xfeff,
  ...Array.from({ length: 0x20 }, (_, i) => i), // C0
  0x7f,
  ...Array.from({ length: 0x20 }, (_, i) => 0x80 + i), // C1
];

describe('normaliser parity (T1 / T2 registry fields vs S2-005 normalisers)', () => {
  it('registry normalisers are the S2-005 functions', () => {
    expect(normalisePlainLine).toBe(normaliseT1);
    expect(normalisePlainBlock).toBe(normaliseT2);
  });

  const T1 = plainLine(200);
  const T2 = plainBlock(200, 10);
  it.each(CODE_POINTS.map((cp) => [`U+${cp.toString(16).toUpperCase().padStart(4, '0')}`, String.fromCodePoint(cp)] as const))(
    '%s produces exactly normaliseT1 / normaliseT2 output',
    (_name, ch) => {
      for (const input of [`a${ch}b`, ` a ${ch} b `, `${ch}a${ch}`, `a${ch}\n${ch}b`]) {
        const t1 = normaliseT1(input);
        const t2 = normaliseT2(input);
        const r1 = T1.safeParse(input);
        const r2 = T2.safeParse(input);
        expect(r1.success && r1.data).toBe(t1);
        // T2 may reject only on its line cap; none of these inputs is near it.
        expect(r2.success && r2.data).toBe(t2);
        expect(hasForbiddenChars(t1)).toBe(false);
        expect(hasForbiddenChars(t2, true)).toBe(false);
      }
    },
  );

  it('real registry fields (T1 heading, T1 site name, T2 project summary, T3 text node) leave nothing the audit flags', () => {
    const hostile = `a${CODE_POINTS.map((cp) => String.fromCodePoint(cp)).join('')}b`;
    const expected = normaliseT1(hostile);
    expect(hasForbiddenChars(expected)).toBe(false);

    const heading = (field('text.block', 'heading') as z.ZodString).parse(hostile);
    expect(heading).toBe(expected);

    const body = field('text.block', 'body').parse([{ t: 'p', c: [text(hostile)] }]) as Array<{ c: Array<{ v: string }> }>;
    expect(body[0]!.c[0]!.v).toBe(expected);
    expect(hasForbiddenChars(body[0]!.c[0]!.v)).toBe(false);

    const summaryField = (ProjectEditorSchema as unknown as { shape: Record<string, z.ZodString> }).shape.summary!;
    const summary = summaryField.parse(hostile.slice(0, 250));
    expect(summary).toBe(normaliseT2(hostile.slice(0, 250)));
    expect(hasForbiddenChars(summary, true)).toBe(false);
  });

  it('keeps ZWNJ/ZWJ (Indic scripts) and counts code points the same way as S2-005', () => {
    expect(T1.parse('क\u200Dष')).toBe('क\u200Dष');
    expect(codePointLength('a\u{1F600}b')).toBe(3);
  });
});
