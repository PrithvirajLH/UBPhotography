import { describe, expect, it } from 'vitest';
import { serialiseJsonLd } from '../../../src/lib/security/sanitise';

const LS = String.fromCharCode(0x2028);
const PS = String.fromCharCode(0x2029);

describe('JSON-LD serialiser', () => {
  it('escapes </script and friends', () => {
    const out = serialiseJsonLd({ name: '</script><script>alert(1)</script><!-- & x' });
    expect(out.toLowerCase()).not.toContain('</script');
    expect(out).not.toContain('<');
    expect(out).not.toContain('>');
    expect(out).not.toContain('&');
    expect(out).toContain('\\u003c/script\\u003e');
  });
  it('escapes U+2028 / U+2029 as text', () => {
    const out = serialiseJsonLd({ a: `x${LS}y${PS}z` });
    expect(out).not.toContain(LS);
    expect(out).not.toContain(PS);
    expect(out).toContain('x\\u2028y\\u2029z');
  });
  it('round-trips through JSON.parse', () => {
    const data = { '@context': 'https://schema.org', name: `</script>${LS}&"quote"\\`, list: [1, null, true], nested: { k: '<b>' } };
    expect(JSON.parse(serialiseJsonLd(data))).toEqual(data);
  });
  it('escapes hostile keys too', () => {
    expect(serialiseJsonLd({ '</script>': 1 })).not.toContain('<');
  });
  it('throws on values that are not JSON-serialisable', () => {
    expect(() => serialiseJsonLd(undefined)).toThrow(TypeError);
    expect(() => serialiseJsonLd(() => 1)).toThrow(TypeError);
  });
});
