// S2-008 prebuild step: writes public/_headers from the shared header table (src/lib/security/headers.ts).
// Astro copies public/ into the build output, then the Cloudflare adapter adds its `/_astro/*` Cache-Control rule.
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHeadersFile } from '../src/lib/security/headers.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'public/_headers');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, renderHeadersFile());
console.log('headers: wrote public/_headers');
