import { describe, it, expect } from 'vitest';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((e) => {
    const p = join(dir, e);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe('ADR-0012 layout', () => {
  it('has no test file under src/pages/', () => {
    const offenders = walk('src/pages').filter((f) => /\.(test|spec)\.[cm]?[jt]sx?$/.test(f));
    expect(offenders).toEqual([]);
  });
});
