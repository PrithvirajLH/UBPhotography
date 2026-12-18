import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PUBLIC_RULES, renderHeadersFile, SECURITY_HEADERS, CSP_HEADER_VALUE } from '../../../src/lib/security/headers';

// Reads the PRODUCTION BUILD output (ADR-0018), not public/_headers. Fails (never skips) if the build is missing: run `npm run build` first.
const ASSETS = '.cloudflare/output/v1/workers/default/assets';

function countFiles(dir: string): number {
  return readdirSync(dir).reduce((n, e) => {
    const p = join(dir, e);
    return n + (statSync(p).isDirectory() ? countFiles(p) : 1);
  }, 0);
}

interface ParsedRule { pattern: string; headers: [string, string][] }
function parseHeadersFile(text: string): ParsedRule[] {
  const rules: ParsedRule[] = [];
  for (const raw of text.split(/\r?\n/)) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    if (!/^\s/.test(raw)) rules.push({ pattern: raw.trim(), headers: [] });
    else {
      const i = raw.indexOf(':');
      rules.at(-1)!.headers.push([raw.slice(0, i).trim().toLowerCase(), raw.slice(i + 1).trim()]);
    }
  }
  return rules;
}

/** Cloudflare pattern -> regex: `*` splat only (the rules used here). */
const matches = (pattern: string, path: string) =>
  new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`).test(path);

describe('shared header table', () => {
  it('public/_headers is exactly the rendering of the table (generated, in sync)', () => {
    expect(readFileSync('public/_headers', 'utf8')).toBe(renderHeadersFile());
  });
  it('has the required public static headers', () => {
    expect(SECURITY_HEADERS['Strict-Transport-Security']).toMatch(/max-age=\d{7,}/);
    expect(SECURITY_HEADERS['X-Content-Type-Options']).toBe('nosniff');
    expect(SECURITY_HEADERS['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
    expect(SECURITY_HEADERS['Permissions-Policy']).toBe('camera=(), microphone=(), geolocation=()');
    expect(SECURITY_HEADERS['X-Frame-Options']).toBe('DENY');
    expect(CSP_HEADER_VALUE).toContain("frame-ancestors 'none'");
    expect(CSP_HEADER_VALUE).toContain("object-src 'none'");
    expect(CSP_HEADER_VALUE).not.toMatch(/unsafe-(inline|eval)/);
  });
  it('img-src allows data: for the Picture LQIP and data: appears nowhere else', () => {
    expect(CSP_HEADER_VALUE).toContain("img-src 'self' data:");
    expect(CSP_HEADER_VALUE.match(/data:/g)).toHaveLength(1);
  });
});

describe('built _headers (production build output)', () => {
  it('build output exists and is not empty', () => {
    expect(existsSync(ASSETS), `${ASSETS} missing; run npm run build`).toBe(true);
    expect(countFiles(ASSETS)).toBeGreaterThan(0);
  });

  const built = () => parseHeadersFile(readFileSync(join(ASSETS, '_headers'), 'utf8'));

  it('contains every header-table rule for public static pages', () => {
    const rules = built();
    for (const want of PUBLIC_RULES) {
      const got = rules.find((r) => r.pattern === want.pattern);
      expect(got, `rule ${want.pattern} missing`).toBeDefined();
      for (const [k, v] of Object.entries(want.headers)) {
        expect(got!.headers, `${want.pattern} ${k}`).toContainEqual([k.toLowerCase(), v]);
      }
    }
  });

  it("keeps the adapter's /_astro/* immutable Cache-Control rule", () => {
    const rule = built().find((r) => r.pattern === '/_astro/*');
    expect(rule, '/_astro/* rule missing').toBeDefined();
    expect(rule!.headers).toContainEqual(['cache-control', 'public, max-age=31536000, immutable']);
  });

  it('gives no path two values for the same header (Cloudflare would comma-merge them)', () => {
    const rules = built();
    for (const probe of ['/', '/about', '/_astro/x.js', '/media-seed/a/b.avif']) {
      const seen = new Map<string, number>();
      for (const r of rules) if (matches(r.pattern, probe)) for (const [k] of r.headers) seen.set(k, (seen.get(k) ?? 0) + 1);
      for (const [k, n] of seen) expect(n, `${probe}: ${k} set by ${n} rules`).toBe(1);
    }
  });
});

describe('Astro hash-based CSP on the built home page (A21 resolved: security.csp, <meta>)', () => {
  const html = () => readFileSync(join(ASSETS, 'index.html'), 'utf8');
  const policy = () => {
    const m = /<meta http-equiv="content-security-policy" content="([^"]*)"/i.exec(html());
    expect(m, 'CSP <meta> missing').not.toBeNull();
    return m![1] as string;
  };
  const directive = (name: string) => policy().split(';').map((d) => d.trim()).find((d) => d.startsWith(`${name} `));

  it('script-src has no unsafe-inline / unsafe-eval; it is hash + self based', () => {
    const s = directive('script-src');
    expect(s).toBeDefined();
    expect(s).not.toMatch(/unsafe-inline|unsafe-eval/);
    expect(s).toMatch(/'sha256-/);
  });
  it("style-src has no unsafe-inline for elements; style-src-attr 'unsafe-inline' only covers style attributes (Picture)", () => {
    expect(directive('style-src')).not.toMatch(/unsafe-inline/);
    expect(directive('style-src-attr')).toBe("style-src-attr 'unsafe-inline'");
  });
  it('every inline <script> and <style> in the page is allowed by a hash in the meta policy', async () => {
    const { createHash } = await import('node:crypto');
    const h = html();
    const hash = (c: string) => `'sha256-${createHash('sha256').update(c).digest('base64')}'`;
    for (const m of h.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) expect(directive('script-src')).toContain(hash(m[1] as string));
    for (const m of h.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) expect(directive('style-src')).toContain(hash(m[1] as string));
  });
});
