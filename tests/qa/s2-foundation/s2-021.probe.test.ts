// QA-S2-021-01 hostile probes. Copied into a clean worktree at tests/unit/qa021-probe.test.ts and run with vitest there.
// (tests/qa/** is excluded from the repo vitest config on purpose.)
import { describe, expect, it } from 'vitest';
import type { z } from 'zod';
import { ExternalUrl, SiteSettings, plainBlock, plainLine, richText } from '../../../src/lib/content/types';
import { hasForbiddenChars, normaliseT1, normaliseT2 } from '../../../src/lib/security/sanitise/text';
import { validateUrl } from '../../../src/lib/security/sanitise/url';
import { getSectionDefinition, sectionDefinitions } from '../../../src/sections';
import { walk, type Visited } from '../../unit/sections/support/walk';
import { sanitisationOf } from '../../../src/lib/content/types';

const text = (v: string) => ({ t: 'text' as const, v });
const link = (href: string) => [{ t: 'p', c: [{ t: 'link', href, c: [text('x')] }] }];
const rt = richText({ maxBlocks: 5, maxChars: 100 });
const pick = (type: string, key: string) => (getSectionDefinition(type)!.schema as unknown as { shape: Record<string, z.ZodType> }).shape[key]!;

const U = [
  'HTTPS://EXAMPLE.COM', 'Https://Example.Com/A', 'https://user@example.com', 'https://user:pw@wa.me/919876543210',
  'https://wa.me@evil.example/919876543210', 'https://wa.me:443/919876543210', 'https://wa.me:8080/919876543210',
  'https://WA.ME/919876543210', 'https://wa.me./919876543210', 'https://wa.me/919876543210/', 'https://wa.me/919876543210#x',
  'https://wa.me/919876543210?text=Hi%20there', 'https://wa.me/919876543210?text=a&text=b', 'https://wa.me/0919876543210',
  'https://wa.me/+919876543210', 'https://wa.me.evil.example/919876543210', 'https://xwa.me/919876543210', 'https://wa.me%2eevil.example/1',
  'https://evil.example/wa.me/919876543210', 'https://wa-me.example/919876543210', 'https://ｗａ.ｍｅ/919876543210',
  'https://\u202Eexample.com', '\u202Ehttps://example.com', 'https://exa\u200Bmple.com', 'https://example.com/\u2066x\u2069',
  '\u200Bhttps://example.com', '\uFEFFhttps://example.com', '\u0085https://example.com', 'https://example.com\u0085',
  'java\tscript:alert(1)', 'java\nscript:alert(1)', ' javascript:alert(1)', 'JAVASCRIPT:alert(1)', 'jav&#x09;ascript:alert(1)',
  'data:text/html;base64,PHNjcmlwdD4=', 'DATA:text/html,x', 'vbscript:x', 'blob:https://example.com/x', 'about:blank', 'view-source:https://example.com',
  'MAILTO:a@b.co', 'mailto:a@b.co?subject=x', 'mailto:a@b.co?BCC=x@y.z', 'mailto:a@b.co%0d%0aBcc:x@y.z', 'mailto:a@b.co,c@d.co', 'mailto:',
  'mailto:A@B.CO', 'mailto://a@b.co', 'TEL:+919876543210', 'tel:+9198765432100000000', 'tel:+91 98765 43210', 'tel:1234', 'tel:+91;ext=1',
  'tel:+919876543210;phone-context=x', 'tel:%2B919876543210', '//evil.example', '\\\\evil.example', 'https:\\\\example.com', 'https://example.com\\@evil',
  'https://[::1]', 'https://127.0.0.1', 'https://0x7f.1', 'https://2130706433', 'https://localhost', 'https://example.com:0', 'https://example.com:65535',
  'https://xn--80ak6aa92e.com', 'https://пример.рф', `https://example.com/${'a'.repeat(2030)}`, `https://example.com/${'a'.repeat(2048)}`,
  'https://example.com/?q=\u0000', 'https://example.com/\u007F', 'https://example.com/\u009F', 'https://example.com/\u2028',
];

describe('QA hostile URL parity', () => {
  it('richText href and ExternalUrl agree with validateUrl on every hostile input, canonical form is idempotent', () => {
    const rows: string[] = [];
    for (const raw of U) {
      const v = validateUrl(raw);
      const r = rt.safeParse(link(raw));
      const vs = validateUrl(raw, ['https']);
      const e = ExternalUrl.safeParse(raw);
      expect(r.success, `rich ${JSON.stringify(raw)}`).toBe(v.ok);
      expect(e.success, `ext ${JSON.stringify(raw)}`).toBe(vs.ok);
      if (r.success && v.ok) {
        const href = (r.data[0] as { c: Array<{ href: string }> }).c[0]!.href;
        expect(href).toBe(v.href);
        // idempotent and still valid
        const again = rt.parse(link(href)) as Array<{ c: Array<{ href: string }> }>;
        expect(again[0]!.c[0]!.href).toBe(href);
      }
      if (e.success && vs.ok) {
        expect(e.data).toBe(vs.href);
        expect(ExternalUrl.parse(e.data)).toBe(e.data);
        expect(new URL(e.data).protocol).toBe('https:');
      }
      rows.push(`${JSON.stringify(raw.length > 50 ? raw.slice(0, 40) + '...' : raw)}\trich=${r.success}\text=${e.success}`);
    }
    console.log(`URL probes: ${U.length}\n` + rows.join('\n'));
    // lookalikes never classify as wa.me
    for (const h of ['https://wa.me@evil.example/919876543210', 'https://wa.me.evil.example/919876543210', 'https://xwa.me/919876543210']) {
      const v = validateUrl(h);
      expect(v.ok && v.kind).not.toBe('wa.me');
    }
  });
  it('wa.me / mailto / tel never pass ExternalUrl, https-only', () => {
    for (const s of ['https://wa.me/919876543210', 'HTTPS://WA.ME/919876543210', 'mailto:a@b.co', 'tel:+919876543210']) expect(ExternalUrl.safeParse(s).success).toBe(false);
  });
  it('non-string input is rejected by registry fields', () => {
    for (const x of [null, undefined, 1, {}, [], ['https://example.com']]) {
      expect(ExternalUrl.safeParse(x).success).toBe(false);
      expect(rt.safeParse(link(x as never)).success).toBe(false);
    }
  });
});

describe('QA bidi / control characters', () => {
  const BAD = '\u202E\u202D\u2066\u2069\u200E\u200F\u061C\u2060\u180E\uFEFF\u0000\u0007\u001B\u007F\u0085\u009F\u2028\u2029\u00AD';
  it('T1 / T2 / rich-text text nodes: output equals the S2-005 normalisers and the audit flags nothing', () => {
    const s = `a${BAD}b${BAD}c`;
    expect(plainLine(500).parse(s)).toBe(normaliseT1(s));
    expect(plainBlock(500, 5).parse(`${s}\n${s}`)).toBe(normaliseT2(`${s}\n${s}`));
    const out = (rt.parse([{ t: 'p', c: [text(s)] }]) as Array<{ c: Array<{ v: string }> }>)[0]!.c[0]!.v;
    expect(out).toBe(normaliseT1(s));
    expect(hasForbiddenChars(out)).toBe(false);
    expect(hasForbiddenChars(plainBlock(500, 5).parse(`${s}\n${s}`), true)).toBe(false);
  });
  it('every T1/T2/T3 tagged string in all 24 definitions and SiteSettings is clean after parsing a hostile value', () => {
    // schemas reachable from definitions and SiteSettings; any tagged string schema must normalise hostile text
    const hostile = `x${BAD}y\n\n\n${BAD}z`;
    let n = 0;
    const roots: Array<[string, z.ZodType]> = [...sectionDefinitions.map((d) => [d.type, d.schema as unknown as z.ZodType] as [string, z.ZodType]), ['site', SiteSettings]];
    for (const [name, root] of roots) {
      walk(root, (node: Visited) => {
        const meta = sanitisationOf(node.schema as z.ZodType);
        if (!meta || (meta.class !== 'T1' && meta.class !== 'T2')) return;
        const r = (node.schema as z.ZodString).safeParse(hostile);
        n++;
        if (r.success) {
          expect(hasForbiddenChars(r.data, meta.class === 'T2'), `${name}:${node.path}`).toBe(false);
          expect(r.data, `${name}:${node.path}`).toBe(meta.class === 'T1' ? normaliseT1(hostile) : normaliseT2(hostile));
        }
      });
    }
    console.log(`T1/T2 tagged string schemas probed: ${n}`);
    expect(n).toBeGreaterThan(40);
  });
  it('hrefs with bidi/control characters anywhere are rejected, or stored with no such character (canonical)', () => {
    const accepted: string[] = [];
    // U+2028 and U+FEFF at the END are removed by String.trim (trailing whitespace, same as validateUrl). U+061C and U+180E are not in
    // validateUrl FORBIDDEN_RAW (DEF-S2-021-02, low, S2-005 library); the stored value must still be clean.
    for (const ch of ['\u202E', '\u200E', '\u2066', '\u0000', '\u001B', '\u007F', '\u0085', '\u2028', '\uFEFF', '\u180E', '\u061C']) {
      for (const h of [`https://example.com/${ch}`, `https://exa${ch}mple.com/`, `mailto:a${ch}@b.co`, `tel:+9198${ch}76543210`]) {
        const r = rt.safeParse(link(h));
        const v = validateUrl(h);
        expect(r.success, JSON.stringify(h)).toBe(v.ok);
        if (r.success) {
          const href = (r.data[0] as { c: Array<{ href: string }> }).c[0]!.href;
          expect(hasForbiddenChars(href), 'stored href U+' + ch.codePointAt(0)!.toString(16)).toBe(false);
          accepted.push('U+' + ch.codePointAt(0)!.toString(16) + ' ' + JSON.stringify(h) + ' -> ' + href);
        }
      }
    }
    console.log('ACCEPTED hostile-char hrefs:\n' + accepted.join('\n'));
  });
});

describe('QA limits: 501 nodes and 20,001 characters', () => {
  const para = (n: number) => ({ t: 'p' as const, c: Array.from({ length: n }, () => text('x')) });
  const textBlock = pick('text.block', 'body');
  const legal = pick('legal.document', 'body');
  const about = pick('about.profile', 'bio');
  const services = ((pick('services.list', 'items') as unknown as { _zod: { def: { element: { shape: Record<string, z.ZodType> } } } })._zod.def.element.shape.details)!;
  it('501 nodes rejected, 500 accepted, on every rich-text field (maxChars permitting)', () => {
    const doc = (inl: number) => [para(100), para(100), para(100), para(100), para(inl - 400)];
    for (const [name, f] of [['text.block', textBlock], ['legal', legal], ['about', about], ['services', services]] as const) {
      const r500 = f.safeParse(doc(495));
      const r501 = f.safeParse(doc(496));
      console.log(`nodes ${name}: 500 -> ${r500.success}, 501 -> ${r501.success}`);
      expect(r501.success, name).toBe(false);
    }
    expect(legal.safeParse(doc(495)).success).toBe(true);
  });
  it('20,000 chars accepted and 20,001 rejected on legal; text.block rejects above its 4000 field cap', () => {
    const doc = (chars: number) => [{ t: 'p', c: Array.from({ length: Math.ceil(chars / 2000) }, (_, i) => text('a'.repeat(Math.min(2000, chars - i * 2000)))) }];
    expect(legal.safeParse(doc(20000)).success).toBe(true);
    expect(legal.safeParse(doc(20001)).success).toBe(false);
    expect(textBlock.safeParse(doc(4000)).success).toBe(true);
    expect(textBlock.safeParse(doc(4001)).success).toBe(false);
    expect(textBlock.safeParse(doc(20001)).success).toBe(false);
  });
  it('code points, not UTF-16 units: astral characters count once', () => {
    const f = richText({ maxBlocks: 1, maxChars: 10 });
    expect(f.safeParse([{ t: 'p', c: [text('\u{1F600}'.repeat(10))] }]).success).toBe(true);
    expect(f.safeParse([{ t: 'p', c: [text('\u{1F600}'.repeat(11))] }]).success).toBe(false);
  });
  it('NFC-equivalent expansion does not bypass the char cap (chars counted after normalisation)', () => {
    const f = richText({ maxBlocks: 1, maxChars: 10 });
    expect(f.safeParse([{ t: 'p', c: [text('e\u0301'.repeat(10))] }]).success).toBe(true); // 10 after NFC
    expect(f.safeParse([{ t: 'p', c: [text('e\u0301'.repeat(11))] }]).success).toBe(false);
  });
  it('very large hostile input is rejected quickly, without throwing', () => {
    const big = Array.from({ length: 5000 }, () => para(100));
    const t0 = Date.now();
    expect(legal.safeParse(big).success).toBe(false);
    expect(Date.now() - t0).toBeLessThan(2000);
    expect(() => legal.safeParse('x')).not.toThrow();
    expect(() => legal.safeParse(null)).not.toThrow();
  });
  it('unknown node, mark, extra property and prototype keys are rejected', () => {
    for (const bad of [
      [{ t: 'script', c: [] }], [{ t: 'p', c: [{ t: 'text', v: 'a', marks: ['u'] }] }], [{ t: 'p', c: [], onclick: 'x' }],
      [{ t: 'p', c: [{ t: 'text', v: 'a', __proto__: { x: 1 }, style: 'x' }] }], [{ t: 'h', level: 1, c: [] }], [{ t: 'h', level: 4, c: [] }],
      [{ t: 'ilink', ref: { kind: 'page', page: 'home', path: '/x' }, c: [] }],
    ]) expect(rt.safeParse(bad).success, JSON.stringify(bad)).toBe(false);
  });
});
