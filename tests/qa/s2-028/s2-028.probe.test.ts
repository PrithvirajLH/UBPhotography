// QA independent probes for S2-028. Runs from tests/qa/s2-028 and from tests/unit/qa-probes in a clean worktree.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Email } from '../../../src/lib/content/types';
import { validateEmail } from '../../../src/lib/security/sanitise/phone';
import { validateUrl } from '../../../src/lib/security/sanitise/url';
import { legalDocument } from '../../../src/sections/definitions/pages';

const root = join(__dirname, '../../..');
const agree = (s: string) => {
  const lib = validateEmail(s);
  const reg = Email.safeParse(s);
  expect(reg.success, JSON.stringify(s)).toBe(lib.ok);
  if (lib.ok && reg.success) expect(reg.data).toBe(lib.email);
};

describe('QA S2-028 email parity (independent inputs)', () => {
  const inputs = [
    'a@example.com\u061C', 'a@exa\u180Emple.com', 'a@exam\u2066ple.com', 'a@exam\u2028ple.com', '\u00A0a@example.com',
    'a@EXAMPLE.COM', 'A@example.com', 'a@xn--bcher-kva.example', 'a@bücher.example', 'a@İ.example', 'a@ex\u00ADample.com',
    'a@example.c', 'a@example.123', 'a@1.2.3.4', 'a@[::1]', 'a b@example.com', 'a@exa mple.com', 'a\tb@example.com',
    'a@example.com\n', 'a@\uFF21.com', 'a@example\u3002com', 'a\u200D@example.com', "o'brien@example.com", 'a@-a.com', 'a@a-.com',
    'a@' + 'b'.repeat(64) + '.com', 'a'.repeat(65) + '@example.com', 'a@example..com', '@example.com', 'a@', 'a@.com', 'a@com.',
    'mailto:a@example.com', 'a@example.com?x=1', 'a@example.com#f', 'a@example.com%0d', '<a@example.com>', 'a@example.com ,b@c.de',
  ];
  it.each(inputs)('agrees on %j', (s) => agree(s));

  it('code-point sweep 0..0x2FFF in local and domain positions agrees', () => {
    for (let cp = 0; cp < 0x3000; cp++) {
      if (cp >= 0xd800 && cp <= 0xdfff) continue;
      const c = String.fromCodePoint(cp);
      for (const s of [`a${c}b@example.com`, `a@ex${c}ample.com`, `${c}a@example.com`, `a@example.com${c}`]) {
        const lib = validateEmail(s);
        const reg = Email.safeParse(s);
        if (reg.success !== lib.ok || (lib.ok && reg.success && reg.data !== lib.email)) throw new Error(`disagree U+${cp.toString(16)} ${JSON.stringify(s)}`);
      }
    }
  });

  it('non-string inputs are rejected by the registry without throwing', () => {
    for (const v of [null, undefined, 1, {}, [], true]) expect(Email.safeParse(v).success).toBe(false);
  });
  it('normalisation is idempotent', () => {
    const once = Email.parse('  Hello@EXAMPLE.com ');
    expect(Email.parse(once)).toBe(once);
  });
});

describe('QA S2-028 URL code points', () => {
  const bad = [
    'https://example.com/a\u061Cb', 'https://example.com/a\u180Eb', 'https://exa\u180Emple.com/', 'https://exa\u061Cmple.com/',
    'https://example.com/?q=\u061C', 'https://example.com/#\u180E', 'https://example.com/\u061C', 'https://example.com\u180E/',
    'https://\u061Cexample.com/', 'https://user:\u180E@example.com/', 'mailto:a@example.com\u061C', 'tel:+911234567890\u180E',
    'https://example.com/a\u202Eb',
  ];
  it.each(bad)('rejects raw %j', (u) => {
    const r = validateUrl(u);
    expect(r.ok).toBe(false);
  });
  it('percent-encoded forms: report acceptance (ruling evidence)', () => {
    const out: Record<string, boolean> = {};
    for (const e of ['%D8%9C', '%E1%A0%8E', '%E2%80%AE', '%00', '%0A']) out[e] = validateUrl(`https://example.com/a${e}b`).ok;
    console.log('ENCODED', JSON.stringify(out));
    expect(out['%D8%9C']).toBe(out['%E2%80%AE']);
  });
  it('ordinary urls still accepted', () => {
    expect(validateUrl('https://example.com/a/b?c=d#e').ok).toBe(true);
    expect(validateUrl('https://example.com/%E0%A4%AE').ok).toBe(true);
  });
});

describe('QA S2-028 legal body', () => {
  it('literals', () => {
    const src = readFileSync(join(root, 'src/sections/definitions/pages.ts'), 'utf8');
    expect(src).not.toMatch(/maxBlocks: 120|maxChars: 30000/);
    expect(src).toContain('richText({ maxBlocks: 100, maxChars: 20000 })');
    expect(legalDocument).toBeTruthy();
  });
  const para = (t: string) => ({ t: 'p', c: [{ t: 'text', v: t }] });
  const mk = (body: unknown) => (legalDocument.schema as unknown as { shape: Record<string, { safeParse(v: unknown): { success: boolean } }> }).shape.body!.safeParse(body);
  it('100 blocks ok, 101 rejected, 20000 chars ok, 20001 rejected', () => {
    expect(mk(Array.from({ length: 100 }, () => para('x'))).success).toBe(true);
    expect(mk(Array.from({ length: 101 }, () => para('x'))).success).toBe(false);
    expect(mk(Array.from({ length: 10 }, () => para('x'.repeat(2000)))).success).toBe(true);
    expect(mk([...Array.from({ length: 10 }, () => para('x'.repeat(2000))), para('y')]).success).toBe(false);
  });
});

import { seedDocuments } from '../../../src/content';
describe('QA S2-028 seed emails through the registry Email field', () => {
  it('every email-keyed string in the seed passes Email.parse unchanged', () => {
    const found: string[] = [];
    const walk = (v: unknown, k = ''): void => {
      if (typeof v === 'string') { if (/email/i.test(k)) found.push(v); }
      else if (Array.isArray(v)) v.forEach((x) => walk(x, k));
      else if (v && typeof v === 'object') for (const [kk, vv] of Object.entries(v)) walk(vv, kk);
    };
    walk(seedDocuments);
    console.log('SEED_EMAILS', JSON.stringify(found));
    expect(found.length).toBeGreaterThan(0);
    for (const e of found) { const r = Email.safeParse(e); expect(r.success, e).toBe(true); expect(validateEmail(e).ok, e).toBe(true); }
  });
});
