// ADR-0002 Amendment 1: sharp is build-time only. Scans a production build output directory and reports anything that
// would mean sharp or libvips was bundled into the client assets or the Worker.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

export const BUILD_ROOT = '.cloudflare/output/v1';
export const ASSETS_DIR = '.cloudflare/output/v1/workers/default/assets';
const NAME_PATTERNS = [/(^|[\\/._-])sharp([\\/._-]|$)/i, /@img[\\/]sharp/i, /libvips/i];
const TEXT_PATTERNS = [/@img\/sharp/i, /sharp-libvips/i, /libvips/i, /from\s*["']sharp["']/, /require\(\s*["']sharp["']\s*\)/, /import\(\s*["']sharp["']\s*\)/];
const BINARY_EXT = new Set(['.node', '.so', '.dll', '.dylib', '.wasm']);
const TEXT_EXT = new Set(['.js', '.mjs', '.cjs', '.json', '.map', '.html', '.txt', '.css', '.ts']);

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) yield* walk(p);
    else yield p;
  }
}

/**
 * @returns {{ filesScanned: number, matches: {file:string,reason:string}[] }}
 * @throws if `dir` is missing or contains no files (an empty scan proves nothing).
 */
export function scanBuildOutput(dir) {
  if (!existsSync(dir)) throw new Error(`build output directory missing: ${dir} (run npm run build first)`);
  const matches = [];
  let filesScanned = 0;
  for (const file of walk(dir)) {
    filesScanned += 1;
    const rel = file.slice(dir.length + 1);
    if (NAME_PATTERNS.some((re) => re.test(rel))) matches.push({ file: rel, reason: 'file name' });
    const ext = extname(file).toLowerCase();
    if (BINARY_EXT.has(ext)) {
      // A native addon or wasm module of any kind is checked for libvips/sharp strings too.
      const text = readFileSync(file).toString('latin1');
      if (/libvips|sharp-libvips/i.test(text)) matches.push({ file: rel, reason: 'binary contains libvips' });
    } else if (TEXT_EXT.has(ext)) {
      const text = readFileSync(file, 'utf8');
      const hit = TEXT_PATTERNS.find((re) => re.test(text));
      if (hit) matches.push({ file: rel, reason: `content matches ${hit}` });
    }
  }
  if (filesScanned === 0) throw new Error(`build output scan read 0 files in ${dir}`);
  return { filesScanned, matches };
}
