import { describe, expect, it } from 'vitest';
import { seedDocuments } from '../../../src/content';
import { validateEmail } from '../../../src/lib/security/sanitise/phone';
import { loadStaticContent } from '../../../src/lib/data/static';
import { PLACEHOLDER_EMAIL } from '../../../src/content/brand-facts';
import { edit } from './support';

/** Every string value in a JSON-shaped value whose key suggests an email, or that looks like an address or a mailto link. */
function emailValues(value: unknown, key = '', into: { path: string; value: string }[] = [], path = ''): { path: string; value: string }[] {
  if (typeof value === 'string') {
    if (/(^|_)email$/i.test(key) || /^mailto:/i.test(value) || /^[^\s@]+@[^\s@]+$/.test(value)) into.push({ path, value: value.replace(/^mailto:/i, '') });
  } else if (Array.isArray(value)) value.forEach((v, i) => emailValues(v, key, into, `${path}[${i}]`));
  else if (typeof value === 'object' && value !== null) {
    for (const [k, v] of Object.entries(value)) emailValues(v, k, into, path ? `${path}.${k}` : k);
  }
  return into;
}

describe('PD-023 / DEF-S2-021-03: every seed email passes the S2-005 validateEmail directly', () => {
  it('finds the seed email(s) and validates each with validateEmail', () => {
    const found = emailValues(seedDocuments);
    expect(found.length).toBeGreaterThan(0);
    expect(found.map((f) => f.value)).toContain(PLACEHOLDER_EMAIL);
    for (const f of found) {
      const r = validateEmail(f.value);
      expect(r.ok, `${f.path}: ${f.value}`).toBe(true);
      // Already canonical: validateEmail lower-cases the domain and trims; the stored value must equal that form.
      if (r.ok) expect(r.email, f.path).toBe(f.value);
    }
  });

  it('the built snapshots carry only validateEmail-clean addresses too', () => {
    for (const s of loadStaticContent().snapshots) {
      for (const f of emailValues(s.data)) expect(validateEmail(f.value).ok, `${s.docType} ${f.path}`).toBe(true);
    }
  });

  it('the checker can fail: a non-canonical or display-name address is detected', () => {
    const bad = edit((d) => (d.site.doc['email'] = 'Studio <a@b.co>'));
    expect(emailValues(bad).some((f) => !validateEmail(f.value).ok)).toBe(true);
    const upper = edit((d) => (d.site.doc['email'] = 'a@B.CO'));
    expect(emailValues(upper).some((f) => { const r = validateEmail(f.value); return !r.ok || r.email !== f.value; })).toBe(true);
  });
});
