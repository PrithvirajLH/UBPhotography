import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CLIENT_ASSETS_DIR, scanForSecretNames, serverOnlyNames } from './secrets-guard';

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
