import { describe, expect, it } from 'vitest';
import { isAllowedUrl, validateUrl } from '../../../src/lib/security/sanitise';

const TAB = String.fromCharCode(9);
const LF = String.fromCharCode(10);
const NUL = String.fromCharCode(0);

describe('URL allowlist (C-A-0010-2)', () => {
  it.each([
    'https://example.com/',
    'https://example.com/path?x=1#frag',
    'HTTPS://Example.COM/',
    'mailto:hello@example.com',
    'tel:+919876543210',
    'https://wa.me/919876543210',
    'https://wa.me/919876543210?text=Hello%20there',
  ])('accepts %s', (u) => {
    expect(isAllowedUrl(u)).toBe(true);
  });

  it('classifies kinds and canonicalises scheme and host case', () => {
    expect(validateUrl('HTTPS://Example.COM/a')).toEqual({ ok: true, kind: 'https', href: 'https://example.com/a' });
    expect(validateUrl('https://wa.me/919876543210')).toMatchObject({ ok: true, kind: 'wa.me' });
    expect(validateUrl('mailto:Hi@Example.COM')).toEqual({ ok: true, kind: 'mailto', href: 'mailto:Hi@example.com' });
    expect(validateUrl('tel:+919876543210')).toMatchObject({ kind: 'tel' });
  });

  it.each([
    ['javascript', 'javascript:alert(1)'],
    ['javascript upper', 'JAVASCRIPT:alert(1)'],
    ['javascript mixed', 'JaVaScRiPt:alert(1)'],
    ['data', 'data:text/html,<script>alert(1)</script>'],
    ['vbscript', 'vbscript:msgbox(1)'],
    ['file', 'file:///etc/passwd'],
    ['blob', 'blob:https://example.com/uuid'],
    ['http', 'http://example.com/'],
    ['protocol-relative', '//example.com/'],
    ['protocol-relative backslash', '\\\\example.com/'],
    ['root-relative', '/work/foo'],
    ['fragment', '#top'],
    ['relative', 'work/foo'],
    ['empty', ''],
    ['whitespace only', '   '],
    ['tab in scheme', `java${TAB}script:alert(1)`],
    ['newline in scheme', `java${LF}script:alert(1)`],
    ['leading newline then js', `${LF}javascript:alert(1)`],
    ['space in scheme', 'java script:alert(1)'],
    ['NUL in scheme', `java${NUL}script:alert(1)`],
    ['tab inside https host', `https://exa${TAB}mple.com/`],
    ['newline inside https', `https://example.com/${LF}x`],
    ['wa.me userinfo', 'https://wa.me@evil.example/'],
    ['wa.me userinfo digits', 'https://wa.me/919876543210@evil.example/'],
    ['userinfo with password', 'https://user:pass@example.com/'],
    ['backslash userinfo', 'https://wa.me\\@evil.example/'],
    ['backslash path', 'https://example.com\\evil.example/'],
    ['bad port', 'https://example.com:8443/'],
    ['ip literal v4', 'https://127.0.0.1/'],
    ['ip literal v6', 'https://[::1]/'],
    ['https without host', 'https:///path'],
    ['https single slash', 'https:/example.com/'],
    ['https no slashes', 'https:example.com'],
    ['mailto with query', 'mailto:a@example.com?subject=x'],
    ['mailto multiple', 'mailto:a@example.com,b@example.com'],
    ['mailto bad', 'mailto:not-an-email'],
    ['mailto empty', 'mailto:'],
    ['mailto encoded', 'mailto:a%40example.com'],
    ['tel without plus', 'tel:9876543210'],
    ['tel letters', 'tel:+91abc'],
    ['tel too short', 'tel:+1234'],
    ['tel with query', 'tel:+919876543210?x=1'],
    ['tel with spaces', 'tel:+91 9876543210'],
    ['tel empty', 'tel:'],
    ['wa.me no number', 'https://wa.me/'],
    ['wa.me with plus', 'https://wa.me/+919876543210'],
    ['wa.me other param', 'https://wa.me/919876543210?app=1'],
    ['wa.me fragment', 'https://wa.me/919876543210#x'],
    ['wa.me extra path', 'https://wa.me/919876543210/x'],
    ['over-long', `https://example.com/${'a'.repeat(2048)}`],
  ])('rejects %s', (_n, u) => {
    expect(isAllowedUrl(u)).toBe(false);
  });

  it('rejects non-strings', () => {
    expect(isAllowedUrl(undefined)).toBe(false);
    expect(isAllowedUrl(null)).toBe(false);
    expect(isAllowedUrl(42)).toBe(false);
    expect(isAllowedUrl({ toString: () => 'https://example.com' })).toBe(false);
  });

  it('accepts a URL exactly at the length limit and rejects one over', () => {
    const base = 'https://example.com/';
    expect(isAllowedUrl(base + 'a'.repeat(2048 - base.length))).toBe(true);
    expect(isAllowedUrl(base + 'a'.repeat(2049 - base.length))).toBe(false);
  });

  it('does not treat a lookalike host as wa.me (compares parsed hostname)', () => {
    expect(validateUrl('https://wa.me.evil.example/919876543210')).toMatchObject({ ok: true, kind: 'https' });
    expect(validateUrl('https://wa.me.evil.example/919876543210', ['wa.me'])).toMatchObject({ ok: false });
    expect(validateUrl('https://evilwa.me/919876543210')).toMatchObject({ kind: 'https' });
    expect(validateUrl('https://wa.me/919876543210', ['https'])).toMatchObject({ ok: false });
  });

  it('honours the kind restriction', () => {
    expect(isAllowedUrl('mailto:a@example.com', ['https'])).toBe(false);
    expect(isAllowedUrl('https://example.com/', ['https'])).toBe(true);
  });
});
