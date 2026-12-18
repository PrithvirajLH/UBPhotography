// Budget measurement script (P-14): reproduces every number in docs/technical/budget-validation.md.
//   node src/lib/media/measure.mjs            -> markdown tables for the 5 budget-test photos at the chosen quality
//   node src/lib/media/measure.mjs --sweep    -> also the highest AVIF quality that meets each budget, per photo
//   node src/lib/media/measure.mjs --json     -> machine-readable result
import { readFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { BUDGET_TEST_FILES, SOURCE_DIR, QUALITY, BUDGETS, KB } from './config.mjs';
import { encodeWidth } from './process.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const ROLES = [
  ['hero828Avif', 828, 'hero 828 w AVIF'],
  ['thumb640Avif', 640, 'thumbnail 640 w AVIF'],
  ['full1080Avif', 1080, 'full view 1080 w AVIF'],
];

export async function measure({ sweep = false } = {}) {
  const out = [];
  for (const file of BUDGET_TEST_FILES) {
    const input = readFileSync(join(root, SOURCE_DIR, file));
    const row = { file, results: {} };
    for (const [key, width] of ROLES) {
      const { bytes } = await encodeWidth(input, width, 'avif', QUALITY.avif);
      const result = { width, bytes, limit: BUDGETS[key], pass: bytes <= BUDGETS[key] };
      if (sweep) {
        for (let q = QUALITY.avif; q >= 20; q -= 1) {
          const r = await encodeWidth(input, width, 'avif', q);
          if (r.bytes <= BUDGETS[key]) { result.maxQualityWithinBudget = q; result.bytesAtThatQuality = r.bytes; break; }
        }
      }
      row.results[key] = result;
    }
    out.push(row);
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const sweep = process.argv.includes('--sweep');
  const res = await measure({ sweep });
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(`AVIF quality ${QUALITY.avif}; 1 KB = ${KB} bytes (KiB = bytes/1024 also shown)\n`);
    console.log('| photo | role | bytes | KB | KiB | limit KB | verdict |' + (sweep ? ' max q within budget |' : ''));
    console.log('|---|---|---|---|---|---|---|' + (sweep ? '---|' : ''));
    for (const r of res) {
      for (const [key, , label] of ROLES) {
        const x = r.results[key];
        console.log(`| ${r.file} | ${label} | ${x.bytes} | ${(x.bytes / KB).toFixed(1)} | ${(x.bytes / 1024).toFixed(1)} | ${x.limit / KB} | ${x.pass ? 'PASS' : 'EXCEEDS'} |` + (sweep ? ` ${x.maxQualityWithinBudget ?? 'none >=20'} |` : ''));
      }
    }
  }
}
