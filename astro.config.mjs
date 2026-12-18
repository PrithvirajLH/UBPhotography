// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

// ADR-0003: static prerendering by default; on-demand routes opt in per route (`export const prerender = false`).
// PD-009: after S2-001 this file is edited only by S2-008 (CSP / security section).
export default defineConfig({
  output: 'static',
  adapter: cloudflare(),
  devToolbar: { enabled: false },
});
