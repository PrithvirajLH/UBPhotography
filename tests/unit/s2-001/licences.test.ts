import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkLicences, isAllowed } from '../../../scripts/check-licences.mjs';

function fixture(pkgs: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), 'ub-lic-'));
  for (const [name, licence] of Object.entries(pkgs)) {
    const dir = join(root, 'node_modules', ...name.split('/'));
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name, version: '1.0.0', license: licence }));
  }
  return root;
}

describe('licence allowlist check (C-0002-4)', () => {
  it('passes allowlisted and named-exception licences', () => {
    const root = fixture({ a: 'MIT', b: '(MIT OR Apache-2.0)', 'c-gsap-free': 'ISC', gsap: 'Standard "no charge" licence' });
    expect(checkLicences(root).failures).toEqual([]);
  });

  it('fails on an unlisted licence (GPL, AGPL, missing)', () => {
    const root = fixture({ ok: 'MIT', bad: 'GPL-3.0-or-later', worse: 'AGPL-3.0', nolic: '' });
    const names = checkLicences(root).failures.map((f: { name: string }) => f.name).sort();
    expect(names).toEqual(['bad', 'nolic', 'worse']);
  });

  it('accepts the sharp libvips LGPL binaries only for @img/sharp-*', () => {
    expect(isAllowed('@img/sharp-win32-x64', 'Apache-2.0 AND LGPL-3.0-or-later')).toBe(true);
    expect(isAllowed('other-pkg', 'Apache-2.0 AND LGPL-3.0-or-later')).toBe(false);
  });
});
