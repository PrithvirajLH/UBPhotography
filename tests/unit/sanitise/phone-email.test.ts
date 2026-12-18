import { describe, expect, it } from 'vitest';
import { normalisePhoneIN, toTelUri, toWaMeUrl, validateEmail, validateUrl } from '../../../src/lib/security/sanitise';

describe('phone normaliser (+91, E.164)', () => {
  it.each([
    ['9876543210', '+919876543210'],
    ['98765 43210', '+919876543210'],
    ['98765-43210', '+919876543210'],
    ['09876543210', '+919876543210'],
    ['+91 98765 43210', '+919876543210'],
    ['+91-98765-43210', '+919876543210'],
    ['919876543210', '+919876543210'],
    ['0091 9876543210', '+919876543210'],
    ['+91 (98765) 43210', '+919876543210'],
    ['\u096F\u096E\u096D\u096C\u096B\u096A\u0969\u0968\u0967\u0966', '+919876543210'], // Devanagari digits
    ['\uFF19\uFF18\uFF17\uFF16\uFF15\uFF14\uFF13\uFF12\uFF11\uFF10', '+919876543210'], // full-width
  ])('normalises %s', (input, e164) => {
    expect(normalisePhoneIN(input)).toMatchObject({ ok: true, e164 });
  });

  it.each([
    '', '   ', '12345', '98765 4321', '98765432100', '1234567890', '0123456789', '+1 415 555 2671', '+44 20 7946 0958',
    '+9198765abcde', '98765x43210', 'tel:+919876543210', '9999999999', '+91 +91 9876543210', '98765\n43210x', '+',
    '++919876543210', '9'.repeat(40),
  ])('rejects %j', (input) => {
    expect(normalisePhoneIN(input).ok).toBe(false);
  });
  it('rejects non-strings', () => {
    expect(normalisePhoneIN(9876543210).ok).toBe(false);
    expect(normalisePhoneIN(null).ok).toBe(false);
  });

  it('outputs tel: and wa.me forms that pass the URL allowlist', () => {
    const r = normalisePhoneIN('98765 43210');
    if (!r.ok) throw new Error('unreachable');
    expect(toTelUri(r.e164)).toBe('tel:+919876543210');
    expect(toWaMeUrl(r.e164)).toBe('https://wa.me/919876543210');
    expect(toWaMeUrl(r.e164, 'Hi & hello #1')).toBe('https://wa.me/919876543210?text=Hi%20%26%20hello%20%231');
    expect(validateUrl(toTelUri(r.e164)).ok).toBe(true);
    expect(validateUrl(toWaMeUrl(r.e164, 'Hi & hello #1'))).toMatchObject({ ok: true, kind: 'wa.me' });
  });
  it('refuses to build tel/wa.me from a non-E.164 value', () => {
    expect(() => toTelUri('9876543210')).toThrow();
    expect(() => toWaMeUrl('+91 98765')).toThrow();
    expect(() => toWaMeUrl('https://evil.example')).toThrow();
  });
});

describe('email validator', () => {
  it('accepts plain addresses and lower-cases the domain', () => {
    expect(validateEmail('  Hello.World+tag@Example.COM ')).toEqual({ ok: true, email: 'Hello.World+tag@example.com' });
  });
  it.each([
    '', 'plain', '@example.com', 'a@', 'a@b', 'a@@example.com', 'a b@example.com', 'Name <a@example.com>', 'a@example.com?subject=x',
    'a@example.com,b@example.com', 'a@example.com;b@example.com', '"a"@example.com', 'a@exa mple.com', '.a@example.com',
    'a..b@example.com', 'a@-example.com', 'a@example..com', `a@example.com${String.fromCharCode(0)}`, `a@example.com${String.fromCharCode(0x202e)}`,
    `${'a'.repeat(65)}@example.com`, `a@${'b'.repeat(250)}.com`, 'a@example.com\nBcc: x@evil.example', 'a%40b@example.com',
  ])('rejects %j', (e) => {
    expect(validateEmail(e).ok).toBe(false);
  });
  it('rejects non-strings', () => {
    expect(validateEmail(undefined).ok).toBe(false);
  });
});
