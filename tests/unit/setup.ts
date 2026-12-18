// Offline-by-default: any unexpected network call in a unit/integration test fails loudly (C-0013-2).
// Tests that need an external service use an in-process fake from tests/unit/fakes/ or are skipped with a visible reason.
import { beforeEach, afterEach, vi } from 'vitest';

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: unknown) => {
      throw new Error(`Network disabled in tests (C-0013-2): fetch(${String(input)}). Use a fake from tests/unit/fakes/.`);
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});
