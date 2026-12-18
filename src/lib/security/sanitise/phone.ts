/** Indian phone normaliser (E.164 +91) and email validator. */

export type PhoneResult = { ok: true; e164: string; national: string } | { ok: false; reason: string };

/**
 * Accepts `98765 43210`, `098765-43210`, `+91 98765 43210`, `91 9876543210`, `0091 9876543210`. Outputs `+91XXXXXXXXXX`.
 * The 10-digit national number must start with 2-9 (mobile 6-9; landline STD codes 2-8 included).
 */
export function normalisePhoneIN(input: unknown): PhoneResult {
  if (typeof input !== 'string') return { ok: false, reason: 'not a string' };
  const s = input.normalize('NFKC').trim();
  if (s.length === 0 || s.length > 32) return { ok: false, reason: 'empty or too long' };
  // Only digits, spaces, hyphens, dots, parentheses, and a single leading plus are accepted.
  if (!/^\+?[\p{Nd}\s().-]+$/u.test(s)) return { ok: false, reason: 'unexpected characters' };
  let digits = '';
  for (const ch of s) {
    if (/\p{Nd}/u.test(ch)) {
      const v = decimalValue(ch);
      if (v < 0) return { ok: false, reason: 'unsupported digit' };
      digits += String(v);
    }
  }
  const hasPlus = s.startsWith('+');
  let national: string;
  if (hasPlus || digits.startsWith('00')) {
    const d = hasPlus ? digits : digits.slice(2);
    if (!d.startsWith('91')) return { ok: false, reason: 'not a +91 number' };
    national = d.slice(2);
  } else if (digits.length === 12 && digits.startsWith('91')) {
    national = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    national = digits.slice(1);
  } else {
    national = digits;
  }
  if (!/^[2-9][0-9]{9}$/.test(national)) return { ok: false, reason: 'not a valid 10-digit Indian number' };
  if (/^(\d)\1{9}$/.test(national)) return { ok: false, reason: 'implausible number' };
  return { ok: true, e164: `+91${national}`, national };
}

/** Unicode decimal digit to 0-9 value, or -1. Uses the code point's offset within its contiguous block of ten. */
function decimalValue(ch: string): number {
  const cp = ch.codePointAt(0)!;
  if (cp >= 0x30 && cp <= 0x39) return cp - 0x30;
  // Every Unicode Nd block is 10 consecutive, zero-aligned code points; find the block start by walking back.
  let start = cp;
  while (/\p{Nd}/u.test(String.fromCodePoint(start - 1)) && cp - (start - 1) < 10) start -= 1;
  return cp - start;
}

export function toTelUri(e164: string): string {
  if (!/^\+[1-9][0-9]{7,14}$/.test(e164)) throw new Error('toTelUri: not an E.164 number');
  return `tel:${e164}`;
}

/** `https://wa.me/<digits>` with an optional prefilled text (already plain text; it is percent-encoded here). */
export function toWaMeUrl(e164: string, text?: string): string {
  if (!/^\+[1-9][0-9]{7,14}$/.test(e164)) throw new Error('toWaMeUrl: not an E.164 number');
  const base = `https://wa.me/${e164.slice(1)}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export type EmailResult = { ok: true; email: string } | { ok: false; reason: string };

const EMAIL_PART = /^[^\s@<>?&,;"'\\()[\]%#]+$/;

/** Single plain address: no display name, no query, no control chars; domain lower-cased; at most 254 characters. */
export function validateEmail(input: unknown): EmailResult {
  if (typeof input !== 'string') return { ok: false, reason: 'not a string' };
  const t = input.trim();
  if (t.length === 0 || t.length > 254) return { ok: false, reason: 'empty or too long' };
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001F\u007F-\u009F\u2028\u2029\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/.test(t)) {
    return { ok: false, reason: 'control or bidi character' };
  }
  const at = t.lastIndexOf('@');
  if (at < 1 || t.indexOf('@') !== at) return { ok: false, reason: 'must contain exactly one @' };
  const local = t.slice(0, at);
  const domain = t.slice(at + 1).toLowerCase();
  if (local.length > 64 || !EMAIL_PART.test(local) || local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
    return { ok: false, reason: 'invalid local part' };
  }
  const labels = domain.split('.');
  if (
    labels.length < 2 ||
    !EMAIL_PART.test(domain) ||
    labels.some((l) => l.length === 0 || l.length > 63 || l.startsWith('-') || l.endsWith('-'))
  ) {
    return { ok: false, reason: 'invalid domain' };
  }
  return { ok: true, email: `${local}@${domain}` };
}
