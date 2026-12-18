// S2-006 seed media pipeline (ADR-0008 seed path). Build-time only: sharp is a build tool here and is never bundled.
// Writes renditions to public/media-seed/<id>/ and the manifest to src/lib/media/seed-manifest.json.
// Idempotent: unchanged inputs (source bytes + settings) are skipped, so the prebuild step costs ~0 s when warm.
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  LADDER, QUALITY, AVIF_EFFORT, OG, PIPELINE_VERSION, AVIF_QUALITY_OVERRIDES, avifQualityFor, SEED_SET, SOURCE_DIR, LICENCES_FILE, OUT_DIR, PUBLIC_BASE,
} from '../src/lib/media/config.mjs';
import { renderSet } from '../src/lib/media/process.mjs';
import { loadLicenceRows, provenanceFor } from '../src/lib/media/licences.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const MANIFEST_PATH = join(root, 'src/lib/media/seed-manifest.json');

function inputHash(sourceBytes) {
  return createHash('sha256')
    .update(JSON.stringify({ PIPELINE_VERSION, LADDER, QUALITY, AVIF_EFFORT, OG, AVIF_QUALITY_OVERRIDES }))
    .update(sourceBytes)
    .digest('hex')
    .slice(0, 16);
}

export async function run({ log = console.log } = {}) {
  const licences = loadLicenceRows(join(root, LICENCES_FILE));
  const previous = existsSync(MANIFEST_PATH) ? JSON.parse(readFileSync(MANIFEST_PATH, 'utf8')) : { images: {} };
  const images = {};
  let encoded = 0;
  for (const seed of SEED_SET) {
    const srcPath = join(root, SOURCE_DIR, seed.file);
    const bytes = readFileSync(srcPath);
    const hash = inputHash(bytes);
    const row = licences.get(seed.file);
    if (!row) throw new Error(`${seed.file}: no licence row in ${LICENCES_FILE} (R-029)`);
    const prev = previous.images?.[seed.id];
    const outDir = join(root, OUT_DIR, seed.id);
    const filesPresent = prev && [...prev.renditions.avif, ...prev.renditions.webp, prev.og].every((r) => existsSync(join(root, r.path.replace(PUBLIC_BASE, OUT_DIR))));
    if (prev && prev.inputHash === hash && filesPresent && prev.provenance.licence === row['Licence']) {
      images[seed.id] = prev;
      continue;
    }
    rmSync(outDir, { recursive: true, force: true });
    mkdirSync(outDir, { recursive: true });
    const set = await renderSet(bytes, seed.focal, (w) => avifQualityFor(seed.id, w));
    const entry = (r, ext, suffix) => {
      const name = `${seed.id}-${suffix}.${ext}`;
      writeFileSync(join(outDir, name), r.data);
      return { width: r.width, height: r.height, bytes: r.bytes, path: `${PUBLIC_BASE}/${seed.id}/${name}` };
    };
    images[seed.id] = {
      id: seed.id,
      inputHash: hash,
      width: set.width,
      height: set.height,
      aspectRatio: Number((set.width / set.height).toFixed(4)),
      dominantColor: set.dominantColor,
      placeholder: set.placeholder,
      focalPoint: seed.focal,
      alt: row['Draft alt text'],
      renditions: {
        avif: set.avif.map((r) => entry(r, 'avif', r.width)),
        webp: set.webp.map((r) => entry(r, 'webp', r.width)),
      },
      og: entry(set.og, 'jpg', 'og'),
      provenance: provenanceFor(row),
    };
    encoded += 1;
    log(`media:seed encoded ${seed.id} (${set.width}x${set.height})`);
  }
  const manifest = { pipeline: PIPELINE_VERSION, quality: QUALITY, qualityOverrides: AVIF_QUALITY_OVERRIDES, ladder: LADDER, images };
  const next = JSON.stringify(manifest, null, 2) + '\n';
  if (!existsSync(MANIFEST_PATH) || readFileSync(MANIFEST_PATH, 'utf8') !== next) writeFileSync(MANIFEST_PATH, next);
  log(`media:seed ok (${SEED_SET.length} images, ${encoded} re-encoded, ${SEED_SET.length - encoded} cached)`);
  return manifest;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  run().catch((err) => {
    console.error(`media:seed FAILED: ${err.message}`);
    process.exit(1);
  });
}
