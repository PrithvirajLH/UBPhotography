import { describe, it, expect } from 'vitest';
import manifest from '../../../src/lib/media/seed-manifest.json';
import { measure } from '../../../src/lib/media/measure.mjs';
import { BUDGETS, BUDGET_TEST_FILES, QUALITY, QUALITY_FLOOR, AVIF_QUALITY_OVERRIDES, SEED_SET, avifQualityFor } from '../../../src/lib/media/config.mjs';

type Role = 'hero828Avif' | 'thumb640Avif' | 'full1080Avif';

/**
 * C-0008-5 / C-0014-4 at the global q60 (OD-001). The dome is a documented heavy-photo sample and is NOT shipped; the pots
 * 640 w thumbnail is fixed by a q59 override (see the shipped-seed tests below). The list must stay exact.
 */
const EXCEEDS_AT_GLOBAL_Q60: Record<string, Role[]> = {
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
    expect(exceeded).toEqual(EXCEEDS_AT_GLOBAL_Q60);
  });

  it('budget limits are the ADR-0014 / C-0008-5 numbers (100 / 40 / 180 KB)', () => {
    expect(BUDGETS).toEqual({ hero828Avif: 100_000, thumb640Avif: 40_000, full1080Avif: 180_000 });
  });
});

describe('shipped seeds (OD-001): every rendition within budget, no exceptions', () => {
  type R = { width: number; bytes: number };
  const roles: [string, number][] = [['hero828Avif', 828], ['thumb640Avif', 640], ['full1080Avif', 1080]];
  const images = manifest.images as Record<string, { renditions: { avif: R[] } }>;

  it('ships exactly the pinned seed set (dunes, pots, wood, plus the three S2-007 wedding photographs) and not the dome', () => {
    expect(SEED_SET.map((s: { id: string }) => s.id)).toEqual([
      'seed-rippled-dunes',
      'seed-weathered-pots',
      'seed-submerged-wood',
      'seed-hands-held-ceremony',
      'seed-mehndi-ritual-plate',
      'seed-rings-succulent',
    ]);
    expect(Object.keys(images)).toEqual(SEED_SET.map((s: { id: string }) => s.id));
    expect(JSON.stringify(manifest)).not.toContain('ranakpur');
  });

  it.each(Object.keys(images))('%s: 828 / 640 / 1080 w AVIF are within budget', (id) => {
    for (const [role, width] of roles) {
      const r = images[id]!.renditions.avif.find((x) => x.width === width)!;
      expect(r.bytes, id + ' ' + width + 'w').toBeLessThanOrEqual((BUDGETS as Record<string, number>)[role]!);
    }
  });

  it('per-image quality overrides are exactly the pinned list and respect the q58 floor', () => {
    expect(QUALITY_FLOOR).toBe(58);
    expect(AVIF_QUALITY_OVERRIDES).toEqual({ 'seed-weathered-pots': { 640: 59 } });
    expect(avifQualityFor('seed-weathered-pots', 640)).toBe(59);
    expect(avifQualityFor('seed-weathered-pots', 828)).toBe(QUALITY.avif);
    expect(avifQualityFor('seed-rippled-dunes', 640)).toBe(QUALITY.avif);
    expect(manifest.qualityOverrides).toEqual(AVIF_QUALITY_OVERRIDES);
  });
});

describe('quality floor', () => {
  it('rejects an override below q58', async () => {
    const cfg = await import('../../../src/lib/media/config.mjs');
    cfg.AVIF_QUALITY_OVERRIDES['seed-x' as never] = { 640: 57 } as never;
    try { expect(() => cfg.avifQualityFor('seed-x', 640)).toThrow(/below the floor/); }
    finally { delete (cfg.AVIF_QUALITY_OVERRIDES as Record<string, unknown>)['seed-x']; }
  });
});
