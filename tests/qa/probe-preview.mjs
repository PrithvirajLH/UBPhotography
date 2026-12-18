// Records whether `astro preview` (workerd, ADR-0018) returns compressed responses.
// Usage: node tests/qa/probe-preview.mjs [outDir] [port]   (default port 4399)
import fs from 'node:fs'; import path from 'node:path';
import { ROOT, assertBuildOutput, startPreview, waitFor, fetchRaw, killTree } from './lib/common.mjs';

const outDir = path.resolve(ROOT, process.argv[2] || 'evidence/performance/S2-013');
const port = Number(process.argv[3] || 4399);
fs.mkdirSync(outDir, { recursive: true });
assertBuildOutput();
const child = startPreview(port, path.join(outDir, 'astro-preview.log'));
let code = 1;
try {
  const base = `http://127.0.0.1:${port}`;
  await waitFor(base + '/');
  const rows = [];
  for (const ae of ['br, gzip', 'gzip', 'identity']) {
    const r = await fetchRaw(base + '/', ae);
    rows.push({ url: base + '/', accept_encoding: ae, status: r.status, content_encoding: r.headers['content-encoding'] ?? null,
      content_type: r.headers['content-type'] ?? null, transferred_bytes: r.bytes });
  }
  const compresses = rows.filter((r) => r.accept_encoding !== 'identity').every((r) => !!r.content_encoding);
  const result = { probed_at: new Date().toISOString(), preview_pid: child.pid, rows, astro_preview_compresses: compresses,
    decision: compresses ? 'astro preview may be used for Lighthouse' : 'astro preview does NOT compress: Lighthouse uses the local compressing static server' };
  fs.writeFileSync(path.join(outDir, 'preview-compression.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2)); code = 0;
} catch (e) { console.error('PROBE FAILED:', e.message); }
finally { killTree(child.pid); }
process.exit(code);
