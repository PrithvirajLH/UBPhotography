/**
 * T1 / T2 text normalisers (content model 6.1). Server/build side only.
 *
 * Stripped: C0/C1 controls, U+2028/2029, bidi embedding/override/isolate/mark controls (U+202A-202E, U+2066-2069,
 * U+200E, U+200F, U+061C), zero-width space / word joiner / BOM / Mongolian vowel separator.
 * Deliberately KEPT: U+200C ZWNJ and U+200D ZWJ, which are meaningful in Devanagari and other Indic scripts.
 */

// eslint-disable-next-line no-control-regex
const CONTROL_EXCEPT_LF = /[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u2028\u2029]/g;
// eslint-disable-next-line no-control-regex
const CONTROL_ALL = /[\u0000-\u001F\u007F-\u009F\u2028\u2029]/g;
const INVISIBLE = /[\u202A-\u202E\u2066-\u2069\u200B\u200E\u200F\u061C\u2060\uFEFF\u180E]/g;

export function codePointLength(s: string): number {
  let n = 0;
  for (const _ of s) n += 1; // eslint-disable-line @typescript-eslint/no-unused-vars
  return n;
}

/** T1: NFC, controls (incl. CR/LF/TAB) to a space, bidi/zero-width stripped, spaces collapsed, trimmed. */
export function normaliseT1(input: string): string {
  return input.normalize('NFC').replace(CONTROL_ALL, ' ').replace(INVISIBLE, '').replace(/ {2,}/g, ' ').trim();
}

/** T2: as T1 but LF is kept (CRLF/CR become LF) and 3+ consecutive newlines collapse to a blank line. */
export function normaliseT2(input: string): string {
  return input
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(CONTROL_EXCEPT_LF, ' ')
    .replace(INVISIBLE, '')
    .replace(/ {2,}/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** True when the string still holds a bidi/control character the normalisers strip (for assertions and audits). */
export function hasForbiddenChars(s: string, allowLf = false): boolean {
  const controls = allowLf ? CONTROL_EXCEPT_LF : CONTROL_ALL;
  return new RegExp(controls.source).test(s) || new RegExp(INVISIBLE.source).test(s);
}

/** HTML-escape for text and attribute-value contexts. */
export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
