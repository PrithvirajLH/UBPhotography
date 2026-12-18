# Licences (C-0002-4)

Allowlist (ADR-0002 as amended by ADR-0002 Amendment 1, enforced by `scripts/check-licences.mjs`, `npm run licences`): MIT, ISC, BSD-2-Clause, BSD-3-Clause,
Apache-2.0, MPL-2.0 (unmodified, dev only), BlueOak-1.0.0, CC0-1.0 and 0BSD. GPL and AGPL are rejected. The checker scans every `package.json` under `node_modules`
(635 packages at the S2-001 rework; the count printed by `npm run licences`), splits `OR`/`AND` expressions and fails on any unlisted licence. Fixture test:
`tests/unit/s2-001/licences.test.ts`. Last run on the S2-001 tree: exit 0.

## Direct dependencies (exact pins)

| Package | Version | Kind | Licence | Used by |
|---|---|---|---|---|
| astro | 7.5.1 | prod | MIT | framework (ADR-0003) |
| @astrojs/cloudflare | 15.0.0 | prod | MIT | Workers adapter |
| zod | 4.6.7 | prod | MIT | S2-004 / S2-005 schemas |
| sharp | 0.35.6 | prod | Apache-2.0 (binary `@img/sharp-win32-x64` is Apache-2.0 AND LGPL-3.0-or-later) | S2-006 seed media (build time only) |
| exifr | 7.1.3 | dev | MIT | S2-006 EXIF reader for tests (C-0008-4) |
| cf | 1.1.0 | dev | MIT OR Apache-2.0 | Cloudflare config (`cf/config`) and CLI; replaces wrangler for adapter 15 |
| typescript | 5.9.3 | dev | Apache-2.0 | strict typing (ADR-0002 pin) |
| @astrojs/check | 0.9.12 | dev | MIT | `astro check` |
| @types/node | 24.0.0 | dev | MIT | Node typings |
| eslint | 10.17.0 | dev | MIT | lint |
| @eslint/js | 10.0.1 | dev | MIT | ESLint recommended rules |
| typescript-eslint | 8.75.0 | dev | MIT | TS lint |
| eslint-plugin-astro | 3.2.3 | dev | MIT | `.astro` lint |
| eslint-plugin-jsx-a11y-x | 0.2.1 | dev | MIT | JSX accessibility lint (ADR-0011 option 5) |
| globals | 17.15.0 | dev | MIT | ESLint globals |
| vitest | 5.1.2 | dev | MIT | unit/integration tests |
| @playwright/test | 1.66.0 | dev | Apache-2.0 | QA (user-approved S0-008(b)) |
| @axe-core/playwright | 4.14.1 | dev | MPL-2.0 | QA; file-level copyleft, used unmodified, do not vendor |
| axe-core | 4.14.1 | dev | MPL-2.0 | QA; same terms |
| lighthouse | 13.8.0 | dev | Apache-2.0 | QA |
| @lhci/cli | 0.17.0 | dev | Apache-2.0 | QA |

`package.json` `overrides` pins `playwright-core` to 1.66.0 (Apache-2.0) so `@axe-core/playwright` does not pull a second copy
(1.66.1) with incompatible types.

## Named transitive dependencies and exceptions

| Package | Licence | Status |
|---|---|---|
| kysely | MIT | Arrives with better-auth (S5). Not installed in S2-001; MIT is on the allowlist. |
| gsap | GSAP Standard "no charge" licence | Named exception (ADR-0005). Not installed in S2-001; the checker accepts the name `gsap` only. |
| @img/sharp-* (libvips binaries) | Apache-2.0 AND LGPL-3.0-or-later | Named prefix exception: dynamically linked native binaries, build/dev tooling only (ADR-0002). |
| argparse 3.0.4 | PSF-2.0 | Named exception, permissive, transitive. |
| tslib | 0BSD | Added to the allowlist, permissive. |
| @isaacs/nonrecursive-glob-match, common-ancestor-path, graceful-fs, lru-cache, minimatch, sax | BlueOak-1.0.0 | Added to the allowlist, permissive. |
| @speed-highlight/core, mdn-data, language-subtag-registry | CC0-1.0 | Added to the allowlist, public-domain dedication. |
| workerd, miniflare, @cloudflare/vite-plugin, playwright-core, vite | Apache-2.0 / MIT | On the allowlist. |

## Allowlist extension (accepted — ADR-0002 Amendment 1)

The transitive tree contains BlueOak-1.0.0, CC0-1.0 and 0BSD packages. They are permissive with no copyleft obligation, so the checker allows them (`ALLOWED` in `scripts/check-licences.mjs`). Named exceptions: `argparse` (PSF-2.0) and the `@img/sharp-*` prefix (LGPL libvips binaries). Conditions:

1. Any CC0-1.0 package that ends up in a client or Worker bundle is listed here by name. Currently none is bundled; the three CC0 packages above are build/dev tooling.
2. `sharp` and `@img/sharp-*` are build-time only and never enter a Worker or client bundle.
