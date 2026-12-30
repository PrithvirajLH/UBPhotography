// S2-028 / DEF-S2-021-03: the registry Email field and the S2-005 validateEmail agree on every input.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { Email } from '../../../src/lib/content/types';
import { validateEmail } from '../../../src/lib/security/sanitise/phone';

const long = (n: number) => 'a'.repeat(n);
const TABLE: ReadonlyArray<readonly [string, string]> = [
  ['plain', 'hello@example.com'],
  ['mixed-case domain', 'Hello@EXAMPLE.Com'],
  ['surrounding spaces', '  hello@example.com  '],
  ['plus tag', 'a+b@example.co.in'],
  ['subdomain', 'a@mail.example.com'],
  ['bidi U+202E (QA)', 'a@exam\u202Eple.com'],
  ['zero width U+200B (QA)', 'a@exam\u200Bple.com'],
  ['leading NUL (QA)', '\u0000a@example.com'],
  ['trailing NEL U+0085 (QA)', 'a@example.com\u0085'],
  ['double dot domain (QA)', 'a@b..co'],
  ['trailing dot (QA)', 'a@example.com.'],
  ['IP literal (QA)', 'a@[1.2.3.4]'],
  ['no at', 'example.com'],
  ['two ats', 'a@b@example.com'],
  ['empty', ''],
  ['display name', 'Name <a@example.com>'],
  ['query', 'a@example.com?subject=x'],
  ['comma list', 'a@example.com,b@example.com'],
  ['no dot in domain', 'a@localhost'],
  ['leading dot local', '.a@example.com'],
  ['double dot local', 'a..b@example.com'],
  ['hyphen label start', 'a@-example.com'],
  ['quoted local', '"a"@example.com'],
  ['254 chars ok', `${long(60)}@${long(60)}.${long(60)}.${long(60)}.com`],
  ['over 254 chars', `${long(64)}@${long(63)}.${long(63)}.${long(63)}.com`],
  ['U+FEFF', 'a@example.com\uFEFF'],
  ['percent', 'a%40b@example.com'],
];

type Parse = (s: string) => { ok: boolean; value: string | null };
const viaRegistry: Parse = (s) => {
  const r = Email.safeParse(s);
  return { ok: r.success, value: r.success ? r.data : null };
};

/** Returns the rows where `parse` disagrees with validateEmail. */
function disagreements(parse: Parse): string[] {
  const bad: string[] = [];
  for (const [name, input] of TABLE) {
    const lib = validateEmail(input);
    const got = parse(input);
    if (got.ok !== lib.ok || (lib.ok && got.value !== lib.email)) bad.push(name);
  }
  return bad;
}

describe('registry Email parity with validateEmail', () => {
  it('has at least 20 rows', () => expect(TABLE.length).toBeGreaterThanOrEqual(20));

  it.each(TABLE)('agrees on accept/reject and normalised value: %s', (_n, input) => {
    const lib = validateEmail(input);
    const reg = Email.safeParse(input);
    expect(reg.success).toBe(lib.ok);
    if (lib.ok && reg.success) expect(reg.data).toBe(lib.email);
  });

  it.each([
    ['bidi U+202E', 'a@exam\u202Eple.com'],
    ['zero width U+200B', 'a@exam\u200Bple.com'],
    ['leading NUL', '\u0000a@example.com'],
    ['trailing U+0085', 'a@example.com\u0085'],
    ['a@b..co', 'a@b..co'],
    ['trailing dot', 'a@example.com.'],
    ['[1.2.3.4]', 'a@[1.2.3.4]'],
  ])('rejects QA repro %s', (_n, input) => {
    expect(validateEmail(input).ok).toBe(false);
    expect(Email.safeParse(input).success).toBe(false);
  });

  it('normalises: trims and lower-cases the domain only', () => {
    expect(Email.parse('  Hello@EXAMPLE.com ')).toBe('Hello@example.com');
  });

  it('kills a mutant that bypasses validateEmail (legacy regex grammar disagrees on the table)', () => {
    expect(disagreements(viaRegistry)).toEqual([]);
    const legacy: Parse = (s) => {
      const t = s.trim();
      const at = t.lastIndexOf('@');
      const v = at < 0 ? t : t.slice(0, at + 1) + t.slice(at + 1).toLowerCase();
      return { ok: v.length <= 254 && /^[^\s@<>?&,;"]+@[^\s@<>?&,;"]+\.[^\s@<>?&,;"]+$/.test(v), value: v };
    };
    expect(disagreements(legacy).length).toBeGreaterThanOrEqual(7);
    const alwaysOk: Parse = (s) => ({ ok: true, value: s });
    expect(disagreements(alwaysOk).length).toBeGreaterThan(0);
  });

  it('source calls validateEmail and holds no email regex of its own', () => {
    const src = fs.readFileSync(path.join(process.cwd(), 'src/lib/content/types.ts'), 'utf8');
    const a = src.indexOf('export const Email = tag(');
    const block = src.slice(a, src.indexOf('/** 2.18 DateOnly'));
    expect(block).toContain('validateEmail(');
    expect(block).not.toMatch(/\/\^|\.test\(|new RegExp/);
  });
});
