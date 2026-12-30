import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { seedDocuments } from '../../../src/content';
import { seedId } from '../../../src/content/ids';
import { loadStaticContent } from '../../../src/lib/data/static';
import manifest from '../../../src/lib/media/seed-manifest.json';

const root = process.cwd();
const entries = (manifest as unknown as { images: Record<string, { alt: string; renditions: { avif: { path: string }[]; webp: { path: string }[] }; og: { path: string }; provenance: { source_file: string } }> }).images;

describe('seed media (PR-01, PR-02, licence records)', () => {
  it('every seed media asset is a licensed demonstration photograph with a manifest entry and alt text', () => {
    expect(seedDocuments.media.length).toBeGreaterThanOrEqual(6);
    for (const m of seedDocuments.media) {
      expect(entries[m.seed_key], m.seed_key).toBeDefined();
      expect(m.alt_text.length).toBeGreaterThan(10);
      expect(m.alt_text).toBe(entries[m.seed_key]!.alt);
      expect(m.status).toBe('ready');
      expect(m.provenance.is_placeholder).toBe(true);
      expect(m.provenance.licence?.source_url).toMatch(/^https:\/\//);
      expect(m.provenance.licence?.licence_name).toMatch(/CC0/);
      expect(m.credit ?? '').toMatch(/^Photo: /);
    }
  });

  it('every rendition referenced by a snapshot exists on disk (PR-02: renditions exist)', () => {
    const paths = new Set<string>();
    for (const s of loadStaticContent().snapshots) {
      for (const media of Object.values(s.media)) {
        for (const r of [...media.renditions.avif, ...media.renditions.webp, media.renditions.og]) paths.add(r.path);
      }
    }
    expect(paths.size).toBeGreaterThan(0);
    for (const p of paths) expect(fs.existsSync(path.join(root, 'public', p)), p).toBe(true);
  });

  it('media ids are unique, stable and valid UUIDs; seed ids never change', () => {
    const ids = seedDocuments.media.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    // Golden values: a change here re-keys every seeded document and every shared link, so it must be deliberate.
    expect(seedId('media/handsHeld')).toBe(seedDocuments.media.find((m) => m.seed_key === 'seed-hands-held-ceremony')!.id);
    expect(seedId('page/home')).toBe('fb1cc9d5-3420-4023-9a38-d27995043b8f');
  });
});
