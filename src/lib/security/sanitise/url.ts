/**
 * URL allowlist (ADR-0010 as amended; C-A-0010-2). Allowed: https:, mailto:, tel:, https://wa.me/.
 * Every decision is made on the parsed `new URL()` (protocol, hostname, username/password), never on a string prefix.
 * Relative, protocol-relative, `/`- and `#`-leading values are rejected: `new URL(value)` without a base throws for them.
 */
import { validateEmail } from './phone';

export const MAX_URL_LENGTH = 2048;

export type UrlKind = 'https' | 'wa.me' | 'mailto' | 'tel';
export type UrlResult = { ok: true; kind: UrlKind; href: string } | { ok: false; reason: string };

const ALL_KINDS: readonly UrlKind[] = ['https', 'wa.me', 'mailto', 'tel'];
const IPV4_HOST = /^\d{1,3}(?:\.\d{1,3}){3}$/;
// Whitespace, controls, bidi/zero-width, and backslash anywhere in the raw value.
// eslint-disable-next-line no-control-regex
const FORBIDDEN_RAW = /[\s\u0000-\u001F\u007F-\u009F\u2028\u2029\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF\\]/;

function fail(reason: string): UrlResult {
  return { ok: false, reason };
}

export function validateUrl(input: unknown, allow: readonly UrlKind[] = ALL_KINDS): UrlResult {
  if (typeof input !== 'string') return fail('not a string');
  const raw = input.trim();
  if (raw.length === 0) return fail('empty');
  if (raw.length > MAX_URL_LENGTH) return fail('too long');
  if (FORBIDDEN_RAW.test(raw)) return fail('whitespace, control, bidi or backslash character');

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return fail('not an absolute URL');
  }

  const allowed = (k: UrlKind): boolean => allow.includes(k);

  if (url.protocol === 'https:') {
    // WHATWG parsing forgives `https:/x`, `https:x` and `https:///x`; the allowlist wants the canonical `https://host` form.
    if (!/^https:\/\/[^/?#]/i.test(raw)) return fail('malformed https URL');
    if (url.username !== '' || url.password !== '') return fail('userinfo not allowed');
    if (!url.hostname) return fail('missing host');
    if (url.port !== '' && url.port !== '443') return fail('port not allowed');
    if (url.hostname.startsWith('[') || IPV4_HOST.test(url.hostname)) return fail('IP literal host not allowed');
    if (url.hostname === 'wa.me') {
      if (!allowed('wa.me')) return fail('wa.me not allowed here');
      // Path is the digits-only international number; the only permitted query is `text`; no fragment.
      if (!/^\/[1-9][0-9]{7,14}$/.test(url.pathname)) return fail('malformed wa.me number');
      if (url.hash !== '') return fail('fragment not allowed on wa.me');
      if (url.search !== '') {
        const keys = [...url.searchParams.keys()];
        if (keys.length !== 1 || keys[0] !== 'text') return fail('only ?text= allowed on wa.me');
      }
      return { ok: true, kind: 'wa.me', href: url.href };
    }
    if (!allowed('https')) return fail('https not allowed here');
    return { ok: true, kind: 'https', href: url.href };
  }

  if (url.protocol === 'mailto:') {
    if (!allowed('mailto')) return fail('mailto not allowed here');
    if (url.search !== '' || url.hash !== '' || url.username !== '' || url.host !== '') return fail('mailto must be a bare address');
    if (/%/.test(url.pathname)) return fail('encoded characters not allowed in mailto');
    const email = validateEmail(url.pathname);
    if (!email.ok) return fail('invalid mailto address');
    return { ok: true, kind: 'mailto', href: `mailto:${email.email}` };
  }

  if (url.protocol === 'tel:') {
    if (!allowed('tel')) return fail('tel not allowed here');
    if (url.search !== '' || url.hash !== '') return fail('tel must be a bare number');
    if (!/^\+[1-9][0-9]{7,14}$/.test(url.pathname)) return fail('tel must be E.164');
    return { ok: true, kind: 'tel', href: `tel:${url.pathname}` };
  }

  return fail(`scheme ${url.protocol} not allowed`);
}

export function isAllowedUrl(input: unknown, allow?: readonly UrlKind[]): boolean {
  return validateUrl(input, allow).ok;
}

/** Canonical stored form when valid, otherwise the trimmed input (the caller's refine then rejects it). */
export function canonicaliseUrl(input: string): string {
  const r = validateUrl(input);
  return r.ok ? r.href : input.trim();
}

/** `rel` for an emitted external link. No `target` is ever stored or emitted. */
export const EXTERNAL_REL = 'noopener noreferrer';
