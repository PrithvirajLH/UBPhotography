import { describe, it, expect } from 'vitest';
import { measure } from '../../../src/lib/media/measure.mjs';
import { BUDGETS, BUDGET_TEST_FILES, QUALITY } from '../../../src/lib/media/config.mjs';

type Role = 'hero828Avif' | 'thumb640Avif' | 'full1080Avif';

/**
 * C-0008-5 / C-0014-4. Budgets are never relaxed here. Photos that exceed a budget at the chosen quality are listed
 * as exceptions awaiting a USER decision (docs/technical/budget-validation.md). The list must stay exact: a photo that
 * newly exceeds fails, and an exception that no longer exceeds must be removed.
 */
const PENDING_USER_DECISION: Record<string, Role[]> = {
  'demo-architecture-ranakpur-carved-dome.jpg': ['hero828Avif', 'thumb640Avif'],
  'demo-architecture-weathered-pots-window.jpg': ['thumb640Avif'],
};

describe('real-photo budgets at AVIF quality ' + QUALITY.avif, { timeout: 120_000 }, () => {
  it('measures all 5 budget-test photos; exceedances equal the declared exception list exactly', async () => {
    const results = await measure();
    expect(results.map((r: { file: string }) => r.file)).toEqual(BUDGET_TEST_FILES);
    const exceeded: Record<string, Role[]> = {};
    const roles = Object.keys(BUDGETS) as Role[];
    for (const r of results) {
      for (const role of roles) {
        const x = (r.results as Record<Role, { bytes: number; limit: number; pass: boolean }>)[role];
        expect(x.bytes).toBeGreaterThan(0);
        expect(x.limit).toBe(BUDGETS[role]);
        if (!x.pass) (exceeded[r.file] ??= []).push(role);
      }
    }
    expect(exceeded).toEqual(PENDING_USER_DECISION);
  });

  it('budget limits are the ADR-0014 / C-0008-5 numbers (100 / 40 / 180 KB)', () => {
    expect(BUDGETS).toEqual({ hero828Avif: 100_000, thumb640Avif: 40_000, full1080Avif: 180_000 });
  });
});
