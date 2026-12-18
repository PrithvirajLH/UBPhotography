import { describe, expect, it } from 'vitest';
import { RICH_TEXT_LIMITS as L, RichText, measureRichText, parseRichText, strictRichText } from '../../../src/lib/richtext';

const ID = '3f1b8c1e-6a52-4d7b-9a43-0c1d2e3f4a5b';
const txt = (v: string, marks?: ('b' | 'i')[]) => ({ t: 'text', v, ...(marks ? { marks } : {}) });
const ok = (doc: unknown) => expect(RichText.safeParse(doc).success).toBe(true);
const bad = (doc: unknown) => expect(RichText.safeParse(doc).success).toBe(false);

describe('rich-text schema: exactly the allowed nodes and marks (C-A-0010-1)', () => {
  it('accepts every allowed node and both marks', () => {
    ok([
      { t: 'p', c: [txt('Hello '), txt('bold', ['b']), txt('it', ['i']), txt('both', ['b', 'i']), { t: 'br' }] },
      { t: 'h', level: 2, c: [txt('H2')] },
      { t: 'h', level: 3, c: [txt('H3')] },
      { t: 'ul', items: [[txt('a')], [txt('b')]] },
      { t: 'ol', items: [[txt('1')], [txt('2')]] },
      { t: 'quote', c: [txt('q')] },
      { t: 'p', c: [{ t: 'link', href: 'https://example.com/x', c: [txt('ext')] }] },
      { t: 'p', c: [{ t: 'link', href: 'mailto:a@example.com', c: [txt('mail')] }] },
      { t: 'p', c: [{ t: 'link', href: 'tel:+919876543210', c: [txt('call')] }] },
      { t: 'p', c: [{ t: 'link', href: 'https://wa.me/919876543210', c: [txt('wa')] }] },
      { t: 'p', c: [{ t: 'ilink', ref: { kind: 'project', id: ID }, c: [txt('proj')] }] },
      { t: 'p', c: [{ t: 'ilink', ref: { kind: 'page', page: 'contact' }, c: [txt('contact')] }] },
    ]);
  });

  it.each([1, 4, 5, 6, 0, '2', 2.5])('rejects heading level %s', (level) => {
    bad([{ t: 'h', level, c: [txt('x')] }]);
  });
  it.each(['h1', 'h4', 'h5', 'h6', 'code', 'pre', 'strike', 'del', 'underline', 'u', 'image', 'img', 'html', 'script', 'style', 'iframe', 'div', 'table', 'video', 'unknown', 'li', 'a'])(
    'rejects block/inline node type %s',
    (t) => {
      bad([{ t, c: [txt('x')] }]);
      bad([{ t: 'p', c: [{ t, c: [txt('x')] }] }]);
      bad([{ t: 'p', c: [{ t, src: 'https://example.com/a.png' }] }]);
    },
  );
  it.each(['u', 'code', 'strike', 's', 'underline', 'em', 'strong', 'sup', 'color', ''])('rejects mark %j', (m) => {
    bad([{ t: 'p', c: [{ t: 'text', v: 'x', marks: [m] }] }]);
  });
  it('rejects duplicate-overflow marks', () => {
    bad([{ t: 'p', c: [{ t: 'text', v: 'x', marks: ['b', 'i', 'b'] }] }]);
  });
  it('rejects extra properties on every node (strict objects)', () => {
    bad([{ t: 'p', c: [], style: 'x' }]);
    bad([{ t: 'p', c: [], onclick: 'x()' }]);
    bad([{ t: 'p', c: [{ t: 'text', v: 'x', class: 'a' }] }]);
    bad([{ t: 'p', c: [{ t: 'br', x: 1 }] }]);
    bad([{ t: 'h', level: 2, c: [], id: 'a' }]);
    bad([{ t: 'ul', items: [], x: 1 }]);
    bad([{ t: 'quote', c: [], cite: 'https://example.com' }]);
    bad([{ t: 'p', c: [{ t: 'link', href: 'https://example.com', c: [], target: '_blank' }] }]);
    bad([{ t: 'p', c: [{ t: 'link', href: 'https://example.com', c: [], rel: 'x' }] }]);
    bad([{ t: 'p', c: [{ t: 'ilink', ref: { kind: 'page', page: 'about' }, c: [], href: '/about' }] }]);
    bad([{ t: 'p', c: [{ t: 'ilink', ref: { kind: 'project', id: ID, path: '/work/x' }, c: [] }] }]);
  });
  it('rejects non-array and non-object roots', () => {
    bad({ t: 'p', c: [] });
    bad('<p>x</p>');
    bad(null);
    bad([null]);
    bad(['x']);
    bad([[]]);
  });
  it('rejects nested links and blocks inside inline positions', () => {
    bad([{ t: 'p', c: [{ t: 'link', href: 'https://example.com', c: [{ t: 'link', href: 'https://example.com', c: [] }] }] }]);
    bad([{ t: 'p', c: [{ t: 'p', c: [] }] }]);
    bad([{ t: 'ul', items: [[{ t: 'ul', items: [] }]] }]);
  });

  describe('link href', () => {
    const link = (href: unknown) => [{ t: 'p', c: [{ t: 'link', href, c: [txt('x')] }] }];
    it.each(['/', '/work/foo', '//evil.example', '#top', '#', 'work/foo', '../x', 'javascript:alert(1)', 'data:text/html,x', 'http://example.com', 'vbscript:x', '', ' /x'])(
      'rejects href %j (incl. any beginning with / or #)',
      (href) => bad(link(href)),
    );
    it('canonicalises accepted hrefs (scheme/host case)', () => {
      const r = RichText.parse(link('HTTPS://Example.COM/a'));
      expect((r[0] as { c: { href: string }[] }).c[0]!.href).toBe('https://example.com/a');
    });
    it('rejects non-string href', () => {
      bad(link(42));
      bad(link(null));
      bad(link({ toString: () => 'https://example.com' }));
    });
  });

  it('ilink requires an entity ref; free paths and non-uuid ids are rejected', () => {
    const il = (ref: unknown) => [{ t: 'p', c: [{ t: 'ilink', ref, c: [txt('x')] }] }];
    bad(il('/work/foo'));
    bad(il({ kind: 'path', path: '/work/foo' }));
    bad(il({ kind: 'project', id: 'not-a-uuid' }));
    bad(il({ kind: 'project', id: '/work/foo' }));
    bad(il({ kind: 'page', page: '/contact' }));
    bad(il(undefined));
  });

  it('normalises text nodes (bidi/control stripped)', () => {
    const r = RichText.parse([{ t: 'p', c: [txt(`a${String.fromCharCode(0x202e)}b${String.fromCharCode(0)}c`)] }]);
    expect((r[0] as { c: { v: string }[] }).c[0]!.v).toBe('ab c');
  });
});

describe('rich-text limits (C-A-0010-3)', () => {
  it('records the limit values', () => {
    expect(L).toMatchObject({ maxBlocks: 100, maxNodes: 500, maxDepth: 3, maxChars: 20000, maxTextNodeChars: 2000 });
  });

  it('blocks: exactly at the limit accepted, one over rejected', () => {
    const mk = (n: number) => Array.from({ length: n }, () => ({ t: 'p', c: [txt('x')] }));
    ok(mk(L.maxBlocks));
    bad(mk(L.maxBlocks + 1));
    expect(parseRichText(mk(L.maxBlocks + 1))).toMatchObject({ ok: false, reason: 'blocks' });
  });

  it('nodes: exactly at the limit accepted, one over rejected', () => {
    // 100 blocks x (1 block + 4 text) = 500 nodes.
    const mk = (extra: number) => {
      const doc = Array.from({ length: 100 }, () => ({ t: 'p', c: [txt('a'), txt('b'), txt('c'), txt('d')] }));
      for (let i = 0; i < extra; i += 1) (doc[0] as { c: unknown[] }).c.push(txt('e'));
      return doc;
    };
    expect(measureRichText(mk(0) as never).nodes).toBe(L.maxNodes);
    ok(mk(0));
    expect(parseRichText(mk(0)).ok).toBe(true);
    expect(measureRichText(mk(1) as never).nodes).toBe(L.maxNodes + 1);
    bad(mk(1));
    expect(parseRichText(mk(1))).toMatchObject({ ok: false, reason: 'nodes' });
  });

  it('chars: exactly at the limit accepted, one over rejected (and per-text-node cap)', () => {
    const mk = (total: number) => {
      const blocks: unknown[] = [];
      let left = total;
      while (left > 0) {
        const n = Math.min(left, L.maxTextNodeChars);
        blocks.push({ t: 'p', c: [txt('x'.repeat(n))] });
        left -= n;
      }
      return blocks;
    };
    ok(mk(L.maxChars));
    expect(measureRichText(mk(L.maxChars) as never).chars).toBe(L.maxChars);
    bad(mk(L.maxChars + 1));
    expect(parseRichText(mk(L.maxChars + 1))).toMatchObject({ ok: false, reason: 'schema' });
    ok([{ t: 'p', c: [txt('x'.repeat(L.maxTextNodeChars))] }]);
    bad([{ t: 'p', c: [txt('x'.repeat(L.maxTextNodeChars + 1))] }]);
  });

  it('chars: counts code points, not UTF-16 units', () => {
    ok([{ t: 'p', c: [txt('\u{1F600}'.repeat(L.maxTextNodeChars))] }]);
    bad([{ t: 'p', c: [txt('\u{1F600}'.repeat(L.maxTextNodeChars + 1))] }]);
  });

  it('field limits may tighten but never loosen the global ceilings', () => {
    const s = strictRichText({ maxChars: 10, maxBlocks: 2 });
    expect(s.safeParse([{ t: 'p', c: [txt('x'.repeat(10))] }]).success).toBe(true);
    expect(s.safeParse([{ t: 'p', c: [txt('x'.repeat(11))] }]).success).toBe(false);
    expect(s.safeParse([1, 2, 3].map(() => ({ t: 'p', c: [] }))).success).toBe(false);
    const loose = strictRichText({ maxChars: 10 ** 9, maxBlocks: 10 ** 6, maxNodes: 10 ** 6 });
    expect(loose.safeParse(Array.from({ length: 101 }, () => ({ t: 'p', c: [] }))).success).toBe(false);
  });

  it('depth: at the limit (ul > link > text = 3) accepted; one over (link in link = 4) rejected', () => {
    const atLimit = [{ t: 'ul', items: [[{ t: 'link', href: 'https://example.com', c: [txt('x')] }]] }];
    expect(measureRichText(atLimit as never).depth).toBe(L.maxDepth);
    expect(parseRichText(atLimit).ok).toBe(true);
    const over = [{ t: 'ul', items: [[{ t: 'link', href: 'https://example.com', c: [{ t: 'link', href: 'https://example.com', c: [txt('x')] }] }]] }];
    expect(parseRichText(over)).toMatchObject({ ok: false, reason: 'depth' });
    expect(RichText.safeParse(over).success).toBe(false);
  });

  it('hostile deep JSON is refused by the pre-parse guard without recursion errors', () => {
    let deep: unknown = { t: 'text', v: 'x' };
    for (let i = 0; i < 200_000; i += 1) deep = { t: 'p', c: [deep] };
    expect(parseRichText([deep])).toMatchObject({ ok: false, reason: 'depth' });
    let deepArr: unknown = [];
    for (let i = 0; i < 200_000; i += 1) deepArr = [deepArr];
    expect(parseRichText(deepArr).ok).toBe(false);
  });

  it('hostile wide JSON is refused by the node guard', () => {
    const wide = Array.from({ length: 100 }, () => ({ t: 'p', c: Array.from({ length: 100 }, () => ({ t: 'br' })) }));
    expect(parseRichText(wide)).toMatchObject({ ok: false, reason: 'nodes' });
  });
});
