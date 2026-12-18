import { describe, expect, it } from 'vitest';
import {
  CTA,
  DateOnly,
  Email,
  ExternalUrl,
  Id,
  InternalRef,
  LinkTarget,
  MediaRef,
  PhoneE164,
  RouteSlug,
  Slug,
  normalisePlainBlock,
  normalisePlainLine,
  plainBlock,
  plainLine,
  richText,
  sanitisationOf,
} from '../../../src/lib/content/types';

const uuid = () => crypto.randomUUID();

describe('text normalisation and limits (content model 6.1)', () => {
  it('T1 strips controls, bidi and zero-width, collapses spaces and trims', () => {
    expect(normalisePlainLine('  a\tb\r\nc\u{202E}d\u{200B}e   f  ')).toBe('a b cde f');
    expect(normalisePlainLine('e\u{301}')).toBe('\u{E9}');
  });

  it('T1 counts code points, not UTF-16 units', () => {
    const s = plainLine(3);
    expect(s.safeParse('\u{1F600}\u{1F600}\u{1F600}').success).toBe(true);
    expect(s.safeParse('\u{1F600}\u{1F600}\u{1F600}\u{1F600}').success).toBe(false);
  });

  it('T1 min applies after normalisation', () => {
    expect(plainLine(40, 1).safeParse('   \u{200B} ').success).toBe(false);
    expect(plainLine(40, 1).safeParse(' Haldi ').data).toBe('Haldi');
  });

  it('T2 keeps LF, converts CRLF, collapses blank runs and enforces lines', () => {
    expect(normalisePlainBlock('a\r\n\r\n\r\n\r\nb')).toBe('a\n\nb');
    expect(plainBlock(100, 2).safeParse('a\nb').success).toBe(true);
    expect(plainBlock(100, 2).safeParse('a\nb\nc').success).toBe(false);
  });

  it('every constructor records its class', () => {
    expect(sanitisationOf(plainLine(5))?.class).toBe('T1');
    expect(sanitisationOf(plainBlock(5, 2))?.class).toBe('T2');
    expect(sanitisationOf(ExternalUrl)?.class).toBe('T4');
    expect(sanitisationOf(Id)?.class).toBe('S-ID');
    expect(sanitisationOf(Slug)?.class).toBe('S-SLUG');
  });
});

describe('ExternalUrl (T4, content model 6.3): https only, never a relative path', () => {
  it.each(['https://example.com', 'https://www.instagram.com/x/', 'https://example.com:443/a?b=1'])('accepts %s', (u) => {
    expect(ExternalUrl.safeParse(u).success).toBe(true);
  });
  it.each([
    '/work/wedding', './x', '//evil.example', 'work/x', 'http://example.com', 'javascript:alert(1)', 'data:text/html,x',
    'https://user:pw@example.com', 'https://127.0.0.1/', 'https://[::1]/', 'https://example.com:8080/', 'https://exa mple.com', 'vbscript:x', 'file:///etc/passwd', '',
  ])('rejects %j', (u) => {
    expect(ExternalUrl.safeParse(u).success).toBe(false);
  });
});

describe('structured strings', () => {
  it('Id is a lowercase uuid', () => {
    expect(Id.safeParse(uuid()).success).toBe(true);
    expect(Id.safeParse(uuid().toUpperCase()).success).toBe(false);
    expect(Id.safeParse('/projects/x').success).toBe(false);
  });
  it('RouteSlug rejects reserved and malformed slugs', () => {
    expect(RouteSlug.safeParse('studio').success).toBe(false);
    expect(RouteSlug.safeParse('Spring-2026').success).toBe(false);
    expect(RouteSlug.safeParse('spring-2026').success).toBe(true);
  });
  it('phone, email, date', () => {
    expect(PhoneE164.safeParse('+919800000000').success).toBe(true);
    expect(PhoneE164.safeParse('9800000000').success).toBe(false);
    expect(Email.safeParse(' A@Example.COM ').data).toBe('A@example.com');
    expect(Email.safeParse('Name <a@b.co>').success).toBe(false);
    expect(Email.safeParse('a@b.co?subject=x').success).toBe(false);
    expect(DateOnly.safeParse('2026-02-29').success).toBe(false);
    expect(DateOnly.safeParse('2026-12-18').success).toBe(true);
  });
});

describe('references (DR-3): entity ids, never paths', () => {
  it('InternalRef accepts ids and page kinds and rejects a path', () => {
    expect(InternalRef.safeParse({ kind: 'project', id: uuid() }).success).toBe(true);
    expect(InternalRef.safeParse({ kind: 'page', page: 'work' }).success).toBe(true);
    expect(InternalRef.safeParse({ kind: 'page', page: '/work' }).success).toBe(false);
    expect(InternalRef.safeParse({ kind: 'path', path: '/work/x' }).success).toBe(false);
    expect(InternalRef.safeParse({ kind: 'project', id: 'weddings' }).success).toBe(false);
  });
  it('LinkTarget internal or external only', () => {
    expect(LinkTarget.safeParse({ type: 'external', url: '/relative' }).success).toBe(false);
    expect(LinkTarget.safeParse({ type: 'internal', ref: { kind: 'page', page: 'films' } }).success).toBe(true);
  });
  it('MediaRef is strict', () => {
    expect(MediaRef.safeParse({ mediaId: uuid() }).success).toBe(true);
    expect(MediaRef.safeParse({ mediaId: uuid(), src: '/media/x.jpg' }).success).toBe(false);
  });
  it('CTA requires link only for action=link', () => {
    const ref = { type: 'internal', ref: { kind: 'page', page: 'work' } };
    expect(CTA.safeParse({ label: 'See', action: 'link', link: ref }).success).toBe(true);
    expect(CTA.safeParse({ label: 'See', action: 'link' }).success).toBe(false);
    expect(CTA.safeParse({ label: 'Hi', action: 'whatsapp' }).success).toBe(true);
    expect(CTA.safeParse({ label: 'Hi', action: 'whatsapp', link: ref }).success).toBe(false);
  });
});

describe('rich text AST (T3, content model 6.2)', () => {
  const rt = richText({ maxBlocks: 3, maxChars: 20 });
  const text = (v: string) => ({ t: 'text', v });
  it('accepts allowlisted nodes', () => {
    expect(rt.safeParse([{ t: 'p', c: [text('hello'), { t: 'br' }, { t: 'link', href: 'https://example.com', c: [text('x')] }] }]).success).toBe(true);
    expect(rt.safeParse([{ t: 'h', level: 2, c: [text('Title')] }, { t: 'ul', items: [[text('a')], [text('b')]] }]).success).toBe(true);
  });
  it.each([
    [{ t: 'html', v: '<b>x</b>' }],
    [{ t: 'p', c: [{ t: 'img', src: 'x' }] }],
    [{ t: 'h', level: 1, c: [text('x')] }],
    [{ t: 'p', c: [{ t: 'link', href: 'javascript:alert(1)', c: [text('x')] }] }],
    [{ t: 'p', c: [{ t: 'link', href: 'http://example.com', c: [text('x')] }] }],
    [{ t: 'p', c: [{ t: 'text', v: 'x', marks: ['u'] }] }],
    [{ t: 'p', c: [text('x')], class: 'big' }],
  ])('rejects %j', (block) => {
    expect(rt.safeParse([block]).success).toBe(false);
  });
  it('enforces block and character limits', () => {
    expect(rt.safeParse(Array.from({ length: 4 }, () => ({ t: 'p', c: [text('a')] }))).success).toBe(false);
    expect(rt.safeParse([{ t: 'p', c: [text('x'.repeat(21))] }]).success).toBe(false);
  });
  it('allows mailto, tel and wa.me links, no query on mailto', () => {
    const link = (href: string) => [{ t: 'p', c: [{ t: 'link', href, c: [text('x')] }] }];
    expect(rt.safeParse(link('mailto:a@b.co')).success).toBe(true);
    expect(rt.safeParse(link('tel:+919800000000')).success).toBe(true);
    expect(rt.safeParse(link('https://wa.me/919800000000?text=hi')).success).toBe(true);
    expect(rt.safeParse(link('mailto:a@b.co?subject=x')).success).toBe(false);
  });
});
