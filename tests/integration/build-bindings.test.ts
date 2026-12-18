import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// DEF-S2-001-02 / ADR-0003 / ADR-0018 / PD-010: the built Workers declare no SESSION KV and no IMAGES binding.
// Reads the production build output; fails (not skips) if the build is missing. Run `npm run build` first.
const workersDir = '.cloudflare/output/v1/workers';

describe('built worker configs declare no KV or Images bindings', () => {
  it('has built worker configs for default and prerender', () => {
    for (const w of ['default', 'prerender']) {
      expect(existsSync(join(workersDir, w, 'worker.config.json')), `${w} worker.config.json missing; run npm run build`).toBe(true);
    }
  });

  it('declares only the ASSETS binding (no SESSION, no IMAGES, no kv/images types)', () => {
    const dirs = readdirSync(workersDir);
    expect(dirs).toEqual(expect.arrayContaining(['default', 'prerender']));
    for (const w of dirs) {
      const cfg = JSON.parse(readFileSync(join(workersDir, w, 'worker.config.json'), 'utf8')) as { env?: Record<string, { type: string }> };
      const env = cfg.env ?? {};
      expect(env.SESSION, `${w}: SESSION`).toBeUndefined();
      expect(env.IMAGES, `${w}: IMAGES`).toBeUndefined();
      for (const [name, b] of Object.entries(env)) {
        if (name !== 'ASSETS') expect(['kv', 'images'], `${w}: ${name}`).not.toContain(b.type);
      }
    }
  });
});
