import { defineConfig } from 'cf/config';

// @astrojs/cloudflare 15 reads this file instead of wrangler.jsonc (ADR-0003 deviation, see S2-001 handoff).
// Local build and preview need no Cloudflare account. Never run `cf login` or `wrangler login` in S2.
export default defineConfig({
  worker: {
    name: 'ub-photography',
    compatibilityDate: '2026-12-01',
  },
});
