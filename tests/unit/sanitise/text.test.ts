import { describe, expect, it } from 'vitest';
import { codePointLength, hasForbiddenChars, normaliseT1, normaliseT2 } from '../../../src/lib/security/sanitise';

const c = (...cp: number[]) => String.fromCharCode(...cp);
const BIDI = [0x202a, 0x202b, 0x202c, 0x202d, 0x202e, 0x2066, 0x2067, 0x2068, 0x2069, 0x200e, 0x200f, 0x061c];
const INVISIBLE = [0x200b, 0x2060, 0xfeff];

describe('T1 / T2 normalisers', () => {
  it.each(BIDI)('strips bidi control U+%s from T1 and T2', (cp) => {
    expect(normaliseT1(`ab${c(cp)}cd`)).toBe('abcd');
    expect(normaliseT2(`ab${c(cp)}cd\nef`)).toBe('abcd\nef');
  });
  it.each(INVISIBLE)('strips zero-width U+%s', (cp) => {
    expect(normaliseT1(`a${c(cp)}b`)).toBe('ab');
  });
  it('strips the RLO filename-spoof pattern', () => {
    expect(normaliseT1(`invoice${c(0x202e)}fdp.exe`)).toBe('invoicefdp.exe');
  });
  it('turns C0/C1 controls and line separators into spaces (T1) and collapses', () => {
    expect(normaliseT1(`a${c(0)}b${c(7)}c${c(0x7f)}d${c(0x85)}e${c(0x2028)}f${c(0x2029)}g\r\nh\ti`)).toBe('a b c d e f g h i');
  });
  it('T1 never leaves a forbidden character', () => {
    const all = Array.from({ length: 0xa0 }, (_, i) => c(i)).join('x') + BIDI.map((b) => c(b)).join('y') + c(0x2028, 0x2029);
    expect(hasForbiddenChars(normaliseT1(all))).toBe(false);
    expect(hasForbiddenChars(normaliseT2(all), true)).toBe(false);
  });
  it('T2 keeps LF, converts CR/CRLF, collapses blank lines, drops other controls', () => {
    expect(normaliseT2(`a\r\nb\rc${c(0)}d\n\n\n\ne`)).toBe('a\nb\nc d\n\ne');
  });
  it('T1/T2 trim and apply NFC', () => {
    expect(normaliseT1('  e\u0301  ')).toBe('\u00e9');
    expect(normaliseT2('  x \n y  ')).toBe('x\ny');
  });
  it('keeps ZWJ/ZWNJ needed by Indic scripts', () => {
    const s = `\u0915\u094d${c(0x200d)}\u0937`;
    expect(normaliseT1(s)).toBe(s);
    expect(normaliseT1(`a${c(0x200c)}b`)).toBe(`a${c(0x200c)}b`);
  });
  it('does not alter markup-looking text (escaping happens at output)', () => {
    expect(normaliseT1('<script>alert(1)</script>')).toBe('<script>alert(1)</script>');
  });
  it('counts code points', () => {
    expect(codePointLength('a\u{1F600}b')).toBe(3);
  });
});
