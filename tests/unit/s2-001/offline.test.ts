import { describe, it, expect } from 'vitest';
import { createFakeTurnstile } from '../fakes/turnstile';

describe('offline fake convention (C-0013-2)', () => {
  it('a sample external-service test passes with the network disabled', async () => {
    const turnstile = createFakeTurnstile();
    expect(await turnstile.verify('ok-token')).toEqual({ success: true });
    expect(await turnstile.verify('bad')).toEqual({ success: false });
  });

  it('an accidental real network call fails loudly', async () => {
    await expect(fetch('https://example.com/')).rejects.toThrow(/Network disabled/);
  });
});
