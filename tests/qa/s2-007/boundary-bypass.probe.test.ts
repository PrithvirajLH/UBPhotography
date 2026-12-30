// QA: prove the import forms that the S2-007 boundary checker does NOT follow are real, resolvable imports of src/content.
import { describe, it, expect } from 'vitest';
import * as viaTrailingSlash from '../../../src/content/';
const viaGlob = import.meta.glob('../../../src/content/index.ts', { eager: true }) as Record<string, { seedDocuments: unknown }>;

describe('boundary bypass forms resolve to the real seed module', () => {
  it("`from '../content/'` (trailing slash) resolves to src/content/index.ts", () => {
    expect(Object.keys(viaTrailingSlash)).toContain('seedDocuments');
  });
  it('import.meta.glob(eager) reaches src/content/index.ts', () => {
    const mod = Object.values(viaGlob)[0];
    expect(mod?.seedDocuments).toBeDefined();
  });
});
