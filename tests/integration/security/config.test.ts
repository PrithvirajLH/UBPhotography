import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// PD-010 / ADR-0003 / ADR-0008 / ADR-0018: configuration guards (source level). The built-worker binding check is
// tests/integration/build-bindings.test.ts (reads .cloudflare/output/v1/workers/*/worker.config.json).
const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

describe('adapter configuration', () => {
  const astro = strip(readFileSync('astro.config.mjs', 'utf8'));
  it('keeps session: false and imageService passthrough; never the binding/cloudflare image services', () => {
    expect(astro).toMatch(/session:\s*false/);
    expect(astro).toMatch(/imageService:\s*'passthrough'/);
    expect(astro).not.toMatch(/cloudflare-binding|imageService:\s*'cloudflare'/);
  });
  it('enables hash-based security.csp', () => {
    expect(astro).toMatch(/security:\s*\{\s*csp:/);
    expect(astro).not.toMatch(/unsafe-eval/);
  });
  it('cloudflare.config.ts declares no bindings in S2', () => {
    const cf = strip(readFileSync('cloudflare.config.ts', 'utf8'));
    expect(cf).not.toMatch(/\b(kv|r2|d1|images|queues|ai|hyperdrive|durableObjects|vars|secrets|bindings|env)\b\s*[:(]/i);
    expect(cf).toMatch(/name:\s*'ub-photography'/);
  });
});
