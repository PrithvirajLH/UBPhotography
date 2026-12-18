import { describe, expect, it } from 'vitest';
import { RichText, renderRichTextToHtml, renderRichTextTree, type RenderContext } from '../../../src/lib/richtext';

const PROJ = '3f1b8c1e-6a52-4d7b-9a43-0c1d2e3f4a5b';
const GONE = '7a1b8c1e-6a52-4d7b-9a43-0c1d2e3f4a5c';
const txt = (v: string, marks?: ('b' | 'i')[]) => ({ t: 'text', v, ...(marks ? { marks } : {}) });
const ctx: RenderContext = {
  live: { projects: new Set([PROJ]), collections: new Set() },
  resolve: (ref) => (ref.kind === 'project' ? `/work/${ref.id}` : ref.kind === 'page' ? `/${ref.page}` : null),
};
const render = (doc: unknown, c = ctx) => renderRichTextToHtml(RichText.parse(doc), c);

describe('rich-text renderer', () => {
  it('renders semantic blocks, marks, h2/h3 and lists', () => {
    const html = render([
      { t: 'h', level: 2, c: [txt('Title')] },
      { t: 'h', level: 3, c: [txt('Sub')] },
      { t: 'p', c: [txt('a', ['b']), txt('b', ['i']), txt('c', ['b', 'i']), { t: 'br' }] },
      { t: 'ul', items: [[txt('x')], [txt('y')]] },
      { t: 'ol', items: [[txt('1')]] },
      { t: 'quote', c: [txt('q')] },
    ]);
    expect(html).toBe(
      '<h2>Title</h2><h3>Sub</h3><p><strong>a</strong><em>b</em><strong><em>c</em></strong><br></p><ul><li>x</li><li>y</li></ul><ol><li>1</li></ol><blockquote>q</blockquote>',
    );
    expect(html).not.toMatch(/<h1|<h4/);
  });

  it('escapes all text; markup in content is inert', () => {
    const html = render([{ t: 'p', c: [txt('<script>alert(1)</script> & "q" \'s\'')] }]);
    expect(html).toBe('<p>&lt;script&gt;alert(1)&lt;/script&gt; &amp; &quot;q&quot; &#39;s&#39;</p>');
  });

  it('external links carry rel="noopener noreferrer" and never a target; mailto/tel have no target either', () => {
    const html = render([
      {
        t: 'p',
        c: [
          { t: 'link', href: 'https://example.com/?a=1&b="2"', c: [txt('e')] },
          { t: 'link', href: 'https://wa.me/919876543210', c: [txt('w')] },
          { t: 'link', href: 'mailto:a@example.com', c: [txt('m')] },
          { t: 'link', href: 'tel:+919876543210', c: [txt('t')] },
        ],
      },
    ]);
    expect(html).toContain('<a href="https://example.com/?a=1&amp;b=%222%22" rel="noopener noreferrer">e</a>');
    expect(html).toContain('<a href="https://wa.me/919876543210" rel="noopener noreferrer">w</a>');
    expect(html).toContain('<a href="mailto:a@example.com">m</a>');
    expect(html).toContain('<a href="tel:+919876543210">t</a>');
    expect(html).not.toContain('target');
  });

  it('a stored link that somehow fails the allowlist is rendered as a span (renderer re-validates)', () => {
    const forged = [{ t: 'p', c: [{ t: 'link', href: 'javascript:alert(1)', c: [txt('x')] }] }];
    const html = renderRichTextToHtml(forged as never, ctx);
    expect(html).toBe('<p><span>x</span></p>');
  });

  describe('ilink backstop (C-A-0010-4)', () => {
    it('live target renders as a link to the resolved path', () => {
      expect(render([{ t: 'p', c: [{ t: 'ilink', ref: { kind: 'project', id: PROJ }, c: [txt('Proj')] }] }])).toBe(`<p><a href="/work/${PROJ}">Proj</a></p>`);
    });
    it('target not in the live set renders a non-link span with the text and no href', () => {
      const html = render([{ t: 'p', c: [{ t: 'ilink', ref: { kind: 'project', id: GONE }, c: [txt('Gone'), txt('!', ['b'])] }] }]);
      expect(html).toBe('<p><span>Gone<strong>!</strong></span></p>');
      expect(html).not.toContain('href');
      expect(html).not.toContain('<a');
    });
    it('collection and page refs follow the live set too', () => {
      const c2: RenderContext = { live: { projects: new Set(), collections: new Set(), pages: new Set(['about']) }, resolve: ctx.resolve };
      expect(render([{ t: 'p', c: [{ t: 'ilink', ref: { kind: 'page', page: 'contact' }, c: [txt('c')] }] }], c2)).toBe('<p><span>c</span></p>');
      expect(render([{ t: 'p', c: [{ t: 'ilink', ref: { kind: 'page', page: 'about' }, c: [txt('a')] }] }], c2)).toBe('<p><a href="/about">a</a></p>');
      expect(render([{ t: 'p', c: [{ t: 'ilink', ref: { kind: 'collection', id: PROJ }, c: [txt('x')] }] }], c2)).toBe('<p><span>x</span></p>');
    });
    it('a resolver that returns an unsafe or missing path yields a span', () => {
      const doc = [{ t: 'p', c: [{ t: 'ilink', ref: { kind: 'project', id: PROJ }, c: [txt('x')] }] }];
      for (const bad of ['//evil.example', 'javascript:alert(1)', 'https://evil.example', '', null, undefined, '/a b', '/x"onmouseover=1']) {
        expect(render(doc, { ...ctx, resolve: () => bad })).toBe('<p><span>x</span></p>');
      }
    });
    it('no relative path string from user input is stored in or emitted from the AST', () => {
      const attempts = [
        [{ t: 'p', c: [{ t: 'ilink', ref: '/work/evil', c: [txt('x')] }] }],
        [{ t: 'p', c: [{ t: 'ilink', ref: { kind: 'path', path: '/work/evil' }, c: [txt('x')] }] }],
        [{ t: 'p', c: [{ t: 'link', href: '/work/evil', c: [txt('x')] }] }],
        [{ t: 'p', c: [{ t: 'ilink', ref: { kind: 'project', id: '/work/evil' }, c: [txt('x')] }] }],
      ];
      for (const a of attempts) expect(RichText.safeParse(a).success).toBe(false);
      // A valid ilink stores only the ref; the parsed AST contains no '/'-leading string.
      const parsed = RichText.parse([{ t: 'p', c: [{ t: 'ilink', ref: { kind: 'project', id: PROJ }, c: [txt('x')] }] }]);
      expect(JSON.stringify(parsed)).not.toMatch(/"\/[^"]*"/);
    });
  });

  it('render tree contains no raw-HTML node type', () => {
    const tree = renderRichTextTree(RichText.parse([{ t: 'p', c: [txt('<b>x</b>')] }]), ctx);
    expect(JSON.stringify(tree)).toBe('[{"type":"element","tag":"p","children":[{"type":"text","value":"<b>x</b>"}]}]');
  });
});
