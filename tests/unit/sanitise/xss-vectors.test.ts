import { describe, expect, it } from 'vitest';
import { RichText, renderRichTextToHtml } from '../../../src/lib/richtext';
import { normaliseT1, normaliseT2, serialiseJsonLd, validateUrl } from '../../../src/lib/security/sanitise';

// A representative OWASP-style vector list. Every vector is run through every entry point.
const VECTORS = [
  '<script>alert(1)</script>',
  '"><script>alert(1)</script>',
  "'><img src=x onerror=alert(1)>",
  '<img src=x onerror=alert(1)>',
  '<svg/onload=alert(1)>',
  '<iframe src="javascript:alert(1)"></iframe>',
  '<a href="javascript:alert(1)">x</a>',
  '<body onload=alert(1)>',
  '<math><mi xlink:href="data:x,<script>alert(1)</script>">',
  '</script><script>alert(1)</script>',
  '<!--<script>-->alert(1)',
  '<style>@import "javascript:alert(1)"</style>',
  '{{constructor.constructor("alert(1)")()}}',
  '${alert(1)}',
];

const ctx = { live: { projects: new Set<string>(), collections: new Set<string>() }, resolve: () => null };

describe('XSS vector list', () => {
  it.each(VECTORS)('rich-text rendering never emits live markup for %s', (v) => {
    const html = renderRichTextToHtml(
      RichText.parse([
        { t: 'h', level: 2, c: [{ t: 'text', v }] },
        { t: 'p', c: [{ t: 'text', v, marks: ['b'] }, { t: 'link', href: 'https://example.com/', c: [{ t: 'text', v }] }] },
        { t: 'ul', items: [[{ t: 'text', v }]] },
      ]),
      ctx,
    );
    // Strip our own known-safe tags; whatever remains must contain no angle brackets.
    const stripped = html.replace(/<\/?(?:h2|p|strong|ul|li|a)(?: href="https:\/\/example\.com\/" rel="noopener noreferrer")?>/g, '');
    expect(stripped).not.toMatch(/[<>]/);
    expect(html).not.toMatch(/<script|<img|<svg|<iframe|<style|<body|<math/i);
  });

  it.each(VECTORS)('JSON-LD never lets %s break out of a script element', (v) => {
    const out = serialiseJsonLd({ name: v, nested: [v] });
    expect(out).not.toMatch(/[<>]/);
    expect(JSON.parse(out)).toEqual({ name: v, nested: [v] });
  });

  it.each(VECTORS)('T1/T2 keep %s as inert text (escaped at output, never interpreted)', (v) => {
    expect(normaliseT1(v)).toBe(v.replace(/ {2,}/g, ' ').trim());
    expect(normaliseT2(v)).toBe(v.trim());
  });

  it.each(VECTORS)('vector %s is never a valid URL or link href', (v) => {
    expect(validateUrl(v).ok).toBe(false);
    expect(RichText.safeParse([{ t: 'p', c: [{ t: 'link', href: v, c: [] }] }]).success).toBe(false);
  });
});
