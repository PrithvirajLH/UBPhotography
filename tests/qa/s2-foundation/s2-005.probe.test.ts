// QA independent probes for S2-005. Run by copying into tests/unit/qa-probes/ of a clean worktree (vitest config includes tests/unit/**).
import { describe, it, expect } from 'vitest';
import { validateUrl, normaliseT1, normaliseT2, serialiseJsonLd, normalisePhoneIN, toWaMeUrl, toTelUri, validateEmail } from '../../../src/lib/security/sanitise';
import { parseRichText, RICH_TEXT_LIMITS, renderRichTextToHtml } from '../../../src/lib/richtext';

const UID = '11111111-1111-4111-8111-111111111111';
const DEAD = '22222222-2222-4222-8222-222222222222';
const c = (...codes: number[]) => String.fromCharCode(...codes);
const t = (v: string, marks?: string[]) => ({ t: 'text', v, ...(marks ? { marks } : {}) });
const p = (...cc: unknown[]) => ({ t: 'p', c: cc });
type Doc = Parameters<typeof renderRichTextToHtml>[0];
type Ctx = Parameters<typeof renderRichTextToHtml>[1];
const asDoc = (d: unknown) => d as Doc;
const ctx = (): Ctx => ({ live: { projects: new Set([UID]), collections: new Set<string>() }, resolve: (r) => (r.kind === 'project' ? `/work/${r.id}` : '/x') });

describe('QA URL', () => {
  const bad: unknown[] = ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'java\nscript:alert(1)', 'java\tscript:alert(1)', ' javascript:alert(1)', c(1) + 'javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>', 'vbscript:msgbox(1)', 'http://example.com', '//evil.example/x', '/relative', '#frag',
    'https://wa.me@evil.example/', 'https:\\\\evil.example', 'https://user:pw@example.com/', 'https://example.com\\@evil.example', 'HTTPS://wa.me:444/919876543210',
    'file:///etc/passwd', 'ftp://x.example/', 'blob:https://x.example/uuid', 'https://example.com/' + 'a'.repeat(2100), 'mailto:', 'mailto:a@b', 'mailto:a@b.com?subject=x',
    'mailto:a@b.com,c@d.com', 'tel:12345', 'tel:+91abc', 'tel:+919876543210;ext=1', 'tel:9876543210', 'https:/example.com', 'https:example.com', 'https://127.0.0.1/', 'https://[::1]/',
    'https://wa.me/', 'https://wa.me/abc', 'https://wa.me/919876543210?foo=bar', 'https://wa.me/919876543210#x', '', '   ', null, undefined, 5, {}, 'https://exa mple.com',
    'https://example.com/' + c(0x202e), 'https://example.com' + c(0x200b)];
  for (const u of bad) it(`rejects ${JSON.stringify(u)?.slice(0, 50)}`, () => expect(validateUrl(u as never).ok).toBe(false));
  const good: Array<[string, string]> = [['https://example.com/a?b=1#c', 'https'], ['HTTPS://Example.com', 'https'], ['mailto:hello@example.com', 'mailto'], ['tel:+919876543210', 'tel'], ['https://wa.me/919876543210', 'wa.me'], ['https://wa.me/919876543210?text=Hi%20there', 'wa.me']];
  for (const [u, k] of good) it(`accepts ${u}`, () => { const r = validateUrl(u); expect(r.ok && r.kind).toBe(k); });
  it('wa.me lookalike host is plain https, never wa.me kind', () => { const r = validateUrl('https://wa.me.evil.example/'); expect(r.ok && r.kind).toBe('https'); });
});

describe('QA text', () => {
  const stripped = [0x202a, 0x202b, 0x202c, 0x202d, 0x202e, 0x2066, 0x2067, 0x2068, 0x2069, 0x200e, 0x200f, 0x061c, 0x2028, 0x2029, 0x200b, 0xfeff, 0x2060, 0, 7, 0x7f, 0x85];
  for (const cp of stripped) {
    it(`T1 and T2 strip U+${cp.toString(16)}`, () => {
      const s = 'a' + c(cp) + 'b';
      expect(normaliseT1(s)).not.toContain(c(cp));
      expect(normaliseT2(s)).not.toContain(c(cp));
    });
  }
  it('keeps Devanagari ZWJ', () => expect(normaliseT1('\u0915\u094d' + c(0x200d) + '\u0937')).toContain(c(0x200d)));
});

describe('QA richtext schema', () => {
  const ok = (d: unknown) => parseRichText(d).ok;
  it('accepts all allowed node types', () => {
    expect(ok([p(t('a', ['b', 'i']), { t: 'link', href: 'https://example.com', c: [t('x')] }, { t: 'ilink', ref: { kind: 'project', id: UID }, c: [t('y')] }, { t: 'br' }),
      { t: 'h', level: 2, c: [t('h')] }, { t: 'h', level: 3, c: [t('h')] }, { t: 'ul', items: [[t('1')]] }, { t: 'ol', items: [[t('1')]] }, { t: 'quote', c: [t('q')] }])).toBe(true);
  });
  const rejects: Array<[string, unknown]> = [
    ['h1', [{ t: 'h', level: 1, c: [t('x')] }]], ['h4', [{ t: 'h', level: 4, c: [t('x')] }]], ['h6', [{ t: 'h', level: 6, c: [t('x')] }]],
    ['code', [{ t: 'code', c: [t('x')] }]], ['img', [{ t: 'img', src: 'x' }]], ['html', [{ t: 'html', v: '<b>' }]], ['script', [{ t: 'script', c: [] }]],
    ['mark u', [p(t('a', ['u']))]], ['mark strike', [p(t('a', ['s']))]], ['mark code', [p(t('a', ['code']))]],
    ['extra prop on p', [{ t: 'p', c: [], onclick: 'x' }]], ['extra prop on text', [p({ t: 'text', v: 'a', style: 'x' })]], ['extra on link', [p({ t: 'link', href: 'https://a.com', c: [], target: '_blank' })]],
    ['link /', [p({ t: 'link', href: '/about', c: [t('x')] })]], ['link #', [p({ t: 'link', href: '#x', c: [t('x')] })]], ['link js', [p({ t: 'link', href: 'javascript:alert(1)', c: [t('x')] })]],
    ['ilink raw path', [p({ t: 'ilink', ref: '/work/x', c: [t('x')] })]], ['ilink href field', [p({ t: 'ilink', ref: { kind: 'project', id: UID }, href: '/w', c: [t('x')] })]],
    ['ilink path as id', [p({ t: 'ilink', ref: { kind: 'project', id: '/work/x' }, c: [t('x')] })]],
    ['nested link', [p({ t: 'link', href: 'https://a.com', c: [{ t: 'link', href: 'https://a.com', c: [] }] })]],
    ['not array', { t: 'p' }], ['string', '<p>x</p>'], ['null', null],
  ];
  for (const [n, d] of rejects) it(`rejects ${n}`, () => expect(ok(d)).toBe(false));
  it('hostile deep JSON does not overflow the stack', () => { let d: unknown = { t: 'text', v: 'x' }; for (let i = 0; i < 200000; i++) d = { t: 'p', c: [d] }; expect(parseRichText([d]).ok).toBe(false); });
});

describe('QA limits at / over', () => {
  const L = RICH_TEXT_LIMITS;
  it('blocks at/over', () => { expect(parseRichText(Array.from({ length: L.maxBlocks }, () => p(t('a')))).ok).toBe(true); expect(parseRichText(Array.from({ length: L.maxBlocks + 1 }, () => p(t('a')))).ok).toBe(false); });
  it('nodes 500 ok / 501 rejected', () => {
    const blocks = Array.from({ length: 100 }, () => p(t('a'), t('b'), t('c'), t('d'))); // 100 * (1 + 4) = 500
    expect(parseRichText(blocks).ok).toBe(true);
    const over = [...blocks.slice(0, 99), p(t('a'), t('b'), t('c'), t('d'), t('e'))]; // 501
    expect(parseRichText(over).ok).toBe(false);
  });
  it('chars 20000 ok / 20001 rejected', () => {
    const mk = (n: number) => { const out: unknown[] = []; let left = n; while (left > 0) { const k = Math.min(left, 2000); out.push(p(t('a'.repeat(k)))); left -= k; } return out; };
    expect(parseRichText(mk(20000)).ok).toBe(true); expect(parseRichText(mk(20001)).ok).toBe(false);
  });
  it('text node 2000/2001', () => { expect(parseRichText([p(t('a'.repeat(2000)))]).ok).toBe(true); expect(parseRichText([p(t('a'.repeat(2001)))]).ok).toBe(false); });
  it('astral characters count as code points', () => { expect(parseRichText([p(t('\u{1F600}'.repeat(2000)))]).ok).toBe(true); expect(parseRichText([p(t('\u{1F600}'.repeat(2001)))]).ok).toBe(false); });
  it('benchmark near-limit doc (LOCAL)', () => {
    const doc = Array.from({ length: 100 }, () => p(t('a'.repeat(195)), t('b'), t('c'), t('d')));
    const n: number[] = [];
    for (let i = 0; i < 200; i++) { const s = performance.now(); parseRichText(doc); n.push(performance.now() - s); }
    n.sort((a, b) => a - b);
    console.log('QA_BENCH median ms', (n[100] ?? Number.NaN).toFixed(3), 'p95', (n[190] ?? Number.NaN).toFixed(3), 'ok=', parseRichText(doc).ok);
  });
});

describe('QA render', () => {
  it('dead ilink becomes span without href', () => { expect(renderRichTextToHtml(asDoc([p({ t: 'ilink', ref: { kind: 'project', id: DEAD }, c: [t('Dead')] })]), ctx())).toBe('<p><span>Dead</span></p>'); });
  it('live ilink becomes a with resolved path', () => { expect(renderRichTextToHtml(asDoc([p({ t: 'ilink', ref: { kind: 'project', id: UID }, c: [t('Live')] })]), ctx())).toBe(`<p><a href="/work/${UID}">Live</a></p>`); });
  it('hostile resolver output becomes span', () => { for (const bad of ['//evil.com', 'javascript:alert(1)', '/a"onmouseover="x', 'https://evil.com']) { const cx = { ...ctx(), resolve: () => bad }; expect(renderRichTextToHtml(asDoc([p({ t: 'ilink', ref: { kind: 'project', id: UID }, c: [t('L')] })]), cx)).toBe('<p><span>L</span></p>'); } });
  it('escapes text, external rel, no target', () => { const h = renderRichTextToHtml(asDoc([p(t('<script>alert(1)</script>&"\''), { t: 'link', href: 'https://example.com/?a=1&b="2"', c: [t('x')] })]), ctx()); expect(h).not.toContain('<script>'); expect(h).toContain('rel="noopener noreferrer"'); expect(h).not.toContain('target'); });
  it('tel link no target', () => { expect(renderRichTextToHtml(asDoc([p({ t: 'link', href: 'tel:+919876543210', c: [t('c')] })]), ctx())).toBe('<p><a href="tel:+919876543210">c</a></p>'); });
});

describe('QA jsonld', () => {
  it('escapes script breakouts and line separators', () => {
    const LS = c(0x2028), PS = c(0x2029);
    const s = serialiseJsonLd({ a: '</script><script>alert(1)</script><!--', b: LS + PS, c: '&' });
    expect(s).not.toMatch(/<\/script|<!--|<script/i);
    expect(s.includes(LS) || s.includes(PS)).toBe(false);
    expect(JSON.parse(s).a).toBe('</script><script>alert(1)</script><!--');
    expect(JSON.parse(s).b).toBe(LS + PS);
  });
  it('escapes keys', () => expect(serialiseJsonLd({ '</script>': 1 })).not.toContain('</script'));
  it('throws on undefined', () => expect(() => serialiseJsonLd(undefined)).toThrow());
});

describe('QA phone and email', () => {
  const good: Array<[string, string]> = [['98765 43210', '+919876543210'], ['+91 98765 43210', '+919876543210'], ['09876543210', '+919876543210'], ['0091 9876543210', '+919876543210'], ['91-9876543210', '+919876543210'], ['+91 (98765) 43210', '+919876543210'], ['\u096f\u096e\u096d\u096c\u096b\u096a\u0969\u0968\u0967\u0966', '+919876543210'], ['+919876543210', '+919876543210']];
  for (const [i, o] of good) it(`${i} -> ${o}`, () => { const r = normalisePhoneIN(i); expect(r.ok && r.e164).toBe(o); });
  for (const i of ['12345', '1234567890', '+1 415 555 2671', '+44 7911 123456', '0000000000', '9999999999', '98765', '+91 98765 4321', '+91 98765 432100', 'abc', '+91 98765 43210; rm', '', null, 12345678901]) it(`rejects ${String(i)}`, () => expect(normalisePhoneIN(i as never).ok).toBe(false));
  it('tel and wa.me builders', () => { expect(toTelUri('+919876543210')).toBe('tel:+919876543210'); expect(toWaMeUrl('+919876543210')).toBe('https://wa.me/919876543210'); expect(() => toWaMeUrl('9876543210')).toThrow(); expect(validateUrl(toWaMeUrl('+919876543210', 'Hi & bye <b>')).ok).toBe(true); });
  it('email', () => { expect(validateEmail('a@b.com').ok).toBe(true); for (const e of ['a@b', 'a b@c.com', 'a@b.com,c@d.com', 'a@@b.com', '<a@b.com>']) expect(validateEmail(e).ok).toBe(false); });
});
