// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

// ADR-0003: static prerendering by default; on-demand routes opt in per route (`export const prerender = false`).
// PD-009: after S2-001 this file is edited only by S2-008 (CSP / security section).
export default defineConfig({
  output: 'static',
  // ADR-0003 / ADR-0018 / PD-010: no SESSION KV and no IMAGES binding; images are not transformed at runtime.
  session: false,
  adapter: cloudflare({ imageService: 'passthrough' }),
  security: {
    csp: {
      algorithm: 'SHA-256',
      scriptDirective: { resources: ["'self'"] },
      styleDirective: { resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }] },
    },
  },
  devToolbar: { enabled: false },
});
