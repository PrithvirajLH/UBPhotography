/**
 * JSON-LD serialiser for `<script type="application/ld+json">` (content model 6.1 S-*; ADR-0015 stored XSS).
 * Output is valid JSON and safe to place inside a script element: `<`, `>`, `&`, U+2028 and U+2029 are escaped as \uXXXX,
 * so `</script`, `<!--` and `<script` can never appear, and the text is also safe in legacy JS line-terminator contexts.
 */
const LS = String.fromCharCode(0x2028);
const PS = String.fromCharCode(0x2029);
const ESCAPES: Record<string, string> = {
  '<': '\\u003c',
  '>': '\\u003e',
  '&': '\\u0026',
  [LS]: String.raw`\u2028`,
  [PS]: String.raw`\u2029`,
};

const NEEDS_ESCAPE = new RegExp(`[<>&${LS}${PS}]`, 'g');

export function serialiseJsonLd(data: unknown): string {
  const json = JSON.stringify(data);
  if (typeof json !== 'string') throw new TypeError('serialiseJsonLd: value is not JSON-serialisable');
  return json.replace(NEEDS_ESCAPE, (c) => ESCAPES[c]!);
}
