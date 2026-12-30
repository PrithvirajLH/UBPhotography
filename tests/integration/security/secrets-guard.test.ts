import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { CLIENT_ASSETS_DIR, scanForSecretNames, scanReachableFromRoots, serverOnlyNames } from './secrets-guard';

const FIXTURE_NAME = 'FIXTURE_SERVER_ONLY_SECRET';
let tmp: string;
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'secrets-guard-')); });
afterAll(() => { rmSync(tmp, { recursive: true, force: true }); });

describe('secrets guard (C-0015-6)', () => {
  it('derives server-only names from .env.example runtime section, excluding PUBLIC_ names', () => {
    const names = serverOnlyNames();
    expect(names).toEqual(expect.arrayContaining(['DATABASE_URL', 'BETTER_AUTH_SECRET', 'TURNSTILE_SECRET_KEY', 'R2_SECRET_ACCESS_KEY']));
    expect(names.some((n) => n.startsWith('PUBLIC_'))).toBe(false);
    expect(names).not.toContain('ASTRO_TELEMETRY_DISABLED');
  });

  it('fails (reports a hit) when a fixture secret name appears in the client-served output', () => {
    const dir = join(tmp, 'assets');
    mkdirSync(dir);
    writeFileSync(join(dir, 'leak.js'), `const k = "${FIXTURE_NAME}";`);
    const r = scanForSecretNames([{ dir, required: true }], [FIXTURE_NAME]);
    expect(r.hits).toEqual([{ file: join(dir, 'leak.js'), name: FIXTURE_NAME }]);
  });

  it('fails (reports a hit) when a fixture secret name appears in a studio / client-script module', () => {
    const studio = join(tmp, 'studio');
    mkdirSync(studio);
    writeFileSync(join(studio, 'page.ts'), `import.meta.env.${FIXTURE_NAME}`);
    const r = scanForSecretNames([{ dir: studio, required: false }], [FIXTURE_NAME]);
    expect(r.hits).toHaveLength(1);
  });

  it('refuses to pass when it scans 0 files or a required directory is missing', () => {
    const empty = join(tmp, 'empty');
    mkdirSync(empty);
    expect(() => scanForSecretNames([{ dir: empty, required: true }], [FIXTURE_NAME])).toThrow(/0 files/);
    expect(() => scanForSecretNames([{ dir: join(tmp, 'nope'), required: true }], [FIXTURE_NAME])).toThrow(/missing/);
  });

  it('the production build output and studio/client-script sources contain no server-only secret names', () => {
    const r = scanForSecretNames(
      [
        { dir: CLIENT_ASSETS_DIR, required: true },
        { dir: 'src/studio', required: false },
        { dir: 'src/scripts-client', required: false },
      ],
      serverOnlyNames(),
    );
    expect(r.filesScanned).toBeGreaterThan(0);
    expect(r.hits).toEqual([]);
  });
});

describe('secrets guard: import-graph reachability (DEF-S2-008-01)', () => {
  const NAME = 'TURNSTILE_SECRET_KEY';
  function tree(id: string, files: Record<string, string>) {
    const src = join(tmp, id, 'src');
    for (const [rel, body] of Object.entries(files)) {
      const p = join(src, rel);
      mkdirSync(dirname(p), { recursive: true });
      writeFileSync(p, body);
    }
    return { src, roots: [join(src, 'studio'), join(src, 'scripts-client')] };
  }
  const base = (f: string) => f.replace(/\\/g, '/').split('/').pop();

  it('QA repro: studio module importing a server module that holds a secret name fails', () => {
    const t = tree('repro', {
      'lib/server/secret.ts': `export const k = '${NAME}';`,
      'studio/p.ts': `import { k } from '../lib/server/secret';\nconsole.log(k);`,
    });
    const r = scanReachableFromRoots(t.roots, t.src, [NAME]);
    expect(r.hits.map((h) => [h.name, base(h.file)])).toEqual([[NAME, 'secret.ts']]);
  });

  it('transitive: two levels deep through a re-export (export * from, index resolution) fails', () => {
    const t = tree('transitive', {
      'lib/server/secret.ts': `export const k = '${NAME}';`,
      'lib/server/index.ts': `export * from './secret';`,
      'lib/barrel.ts': `export * from './server';`,
      'scripts-client/a.ts': `import { k } from '../lib/barrel';\nvoid k;`,
    });
    const r = scanReachableFromRoots(t.roots, t.src, [NAME]);
    expect(r.hits.map((h) => base(h.file))).toEqual(['secret.ts']);
  });

  it('dynamic import("literal") and import type are followed', () => {
    const t = tree('dynamic', {
      'lib/server/secret.mjs': `export default '${NAME}';`,
      'lib/server/types.ts': `export type T = '${NAME}';`,
      'studio/d.ts': `export const load = () => import('../lib/server/secret.mjs');`,
      'studio/t.ts': `import type { T } from '../lib/server/types';\nexport type U = T;`,
    });
    const r = scanReachableFromRoots(t.roots, t.src, [NAME]);
    expect(r.hits.map((h) => base(h.file)).sort()).toEqual(['secret.mjs', 'types.ts']);
  });

  it('astro imports resolve', () => {
    const t = tree('astro', {
      'components/Bad.astro': `---\nconst k = '${NAME}';\n---`,
      'studio/s.ts': `import Bad from '../components/Bad.astro';\nvoid Bad;`,
    });
    expect(scanReachableFromRoots(t.roots, t.src, [NAME]).hits).toHaveLength(1);
  });

  it('a clean graph passes; secrets in modules NOT reachable from the roots are not flagged', () => {
    const t = tree('clean', {
      'lib/server/secret.ts': `export const k = '${NAME}';`,
      'lib/ok.ts': `export const ok = 1;`,
      'studio/p.ts': `import { ok } from '../lib/ok';\nimport 'astro';\nvoid ok;`,
    });
    const r = scanReachableFromRoots(t.roots, t.src, [NAME]);
    expect(r.hits).toEqual([]);
    expect(r.modulesScanned).toBe(2);
  });

  it('reports absent roots explicitly instead of silently passing', () => {
    const t = tree('absent', { 'lib/x.ts': 'export {};' });
    const r = scanReachableFromRoots(t.roots, t.src, [NAME]);
    expect(r.rootsAbsent).toHaveLength(2);
    expect(r.entryFiles).toBe(0);
  });

  it('real repo: modules reachable from src/studio and src/scripts-client hold no server-only names', () => {
    const r = scanReachableFromRoots(['src/studio', 'src/scripts-client'], 'src', serverOnlyNames());
    if (r.rootsAbsent.length) console.warn(`secrets guard: import-graph roots absent (expected in S2): ${r.rootsAbsent.join(', ')}`);
    expect(r.hits).toEqual([]);
  });
});
