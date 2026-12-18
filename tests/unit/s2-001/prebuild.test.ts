import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runPrebuild, STEPS } from '../../../scripts/prebuild.mjs';

describe('prebuild runner (PD-009)', () => {
  it('declares tokens -> media:seed -> headers in that order', () => {
    expect(STEPS.map((s: { name: string }) => s.name)).toEqual(['tokens', 'media:seed', 'headers']);
  });

  it('prints SKIPPED <step> (<task id> not landed) for missing scripts, never silently', () => {
    const root = mkdtempSync(join(tmpdir(), 'ub-prebuild-'));
    const lines: string[] = [];
    const result = runPrebuild({ root, log: (l: string) => lines.push(l) });
    expect(lines).toEqual([
      'SKIPPED tokens (S2-003 not landed)',
      'SKIPPED media:seed (S2-006 not landed)',
      'SKIPPED headers (S2-008 not landed)',
    ]);
    expect(result.ok).toBe(true);
    expect(result.skipped).toHaveLength(3);
  });

  it('runs a present step in order and stops on failure', () => {
    const root = mkdtempSync(join(tmpdir(), 'ub-prebuild-'));
    mkdirSync(join(root, 'scripts'));
    writeFileSync(join(root, 'scripts/build-tokens.mjs'), '');
    writeFileSync(join(root, 'scripts/build-headers.mjs'), '');
    const lines: string[] = [];
    const ran: string[] = [];
    const result = runPrebuild({
      root,
      log: (l: string) => lines.push(l),
      exec: (file: string) => { ran.push(file); return ran.length === 1 ? 0 : 3; },
    });
    expect(lines).toEqual(['RUN tokens', 'SKIPPED media:seed (S2-006 not landed)', 'RUN headers']);
    expect(result).toMatchObject({ ok: false, failed: 'headers' });
  });
});
