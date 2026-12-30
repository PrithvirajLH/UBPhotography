// QA OD-008 probes: the S2-006 probes re-based on the 6-image seed set (the original pins "exactly 3" and "< 3 MB" are obsolete by design).
// Needs `npm run build` first for the Picture render cases; the rest only reads the manifest, the licence log and public/media-seed.
import { describe, it, expect } from 'vitest';
import sharp from 'sharp';
import * as exifr from 'exifr/dist/full.esm.mjs';
import { readFileSync, statSync, existsSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Picture from '../../../src/components/Picture.astro';

const root = join(__dirname, '../../..');
const KB = 1000;
interface Rend { width: number; bytes: number; path: string }
interface Img {
  id: string; width: number; height: number; dominantColor: string; placeholder: string; alt: string;
  provenance: { is_placeholder: boolean; licence: string; licence_url: string; author: string; source_file: string };
  renditions: { avif: Rend[]; webp: Rend[] }; og: Rend;
}
const manifest = JSON.parse(readFileSync(join(root, 'src/lib/media/seed-manifest.json'), 'utf8')) as { images: Record<string, Img>; qualityOverrides: unknown };
const disk = (p: string) => join(root, 'public', p);
const NEW = ['seed-hands-held-ceremony', 'seed-mehndi-ritual-plate', 'seed-rings-succulent'];
const OLD = ['seed-rippled-dunes', 'seed-submerged-wood', 'seed-weathered-pots'];
const ALL = [...OLD, ...NEW].sort();

function licenceRows(): Map<string, string> {
  const rows = new Map<string, string>();
  for (const line of readFileSync(join(root, 'design/prototypes/_shared/LICENCES.md'), 'utf8').split(/\r?\n/)) {
    if (line.startsWith('| demo-')) rows.set(line.slice(2, line.indexOf(' |', 2)), line);
  }
  return rows;
}
const walkFiles = (dir: string, out: string[] = []): string[] => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) walkFiles(join(dir, e.name), out);
    else out.push(join(dir, e.name));
  }
  return out;
};

describe('OD-008: seed set 3 -> 6', () => {
  it('manifest holds exactly the six ids; dome not shipped; no ranakpur string', () => {
    expect(Object.keys(manifest.images).sort()).toEqual(ALL);
    expect(existsSync(join(root, 'public/media-seed/seed-ranakpur-carved-dome'))).toBe(false);
    expect(JSON.stringify(manifest)).not.toMatch(/ranakpur/i);
  });

  it('SEED_SET in config.mjs lists the same six ids', () => {
    const cfg = readFileSync(join(root, 'src/lib/media/config.mjs'), 'utf8');
    const block = cfg.slice(cfg.indexOf('export const SEED_SET'));
    const ids = [...block.matchAll(/id: '([^']+)'/g)].map((m) => m[1]).sort();
    expect(ids).toEqual(ALL);
    expect(block).not.toMatch(/ranakpur/i);
  });

  it('the three NEW photographs are in the S1-001 licence log as CC0 with the same author and licence URL', () => {
    const rows = licenceRows();
    for (const id of NEW) {
      const img = manifest.images[id]!;
      const row = rows.get(img.provenance.source_file);
      expect(row, `${id}: licence-log row for ${img.provenance.source_file}`).toBeDefined();
      expect(row).toMatch(/CC0 1\.0 Universal \(Public Domain Dedication\)/);
      expect(row).toContain('https://creativecommons.org/publicdomain/zero/1.0/legalcode.en');
      expect(row).toContain(img.provenance.author);
      expect(row).toContain('2026-12-17');
      expect(img.provenance.licence).toMatch(/CC0/);
      expect(img.provenance.is_placeholder).toBe(true);
    }
  });

  it('every one of the six has a licence-log row (no unlicensed file shipped)', () => {
    const rows = licenceRows();
    for (const id of ALL) expect(rows.has(manifest.images[id]!.provenance.source_file), id).toBe(true);
  });

  for (const id of ALL) {
    describe(id, () => {
      const img = manifest.images[id]!;
      it('manifest fields, placeholder <= 300 B, alt present', () => {
        expect(img.dominantColor).toMatch(/^#[0-9a-f]{6}$/);
        expect(Buffer.byteLength(img.placeholder)).toBeLessThanOrEqual(300);
        expect(img.placeholder).toMatch(/^data:image\/webp;base64,/);
        expect(img.alt.replace(/\s/g, '').length).toBeGreaterThan(10);
      });
      it('ladder 320..1920 ascending, no upscaling, disk bytes == manifest bytes', () => {
        for (const fmt of ['avif', 'webp'] as const) {
          const list = img.renditions[fmt];
          expect(list.map((r) => r.width)).toEqual([320, 640, 828, 1080, 1440, 1920]);
          for (const r of list) {
            expect(statSync(disk(r.path)).size, r.path).toBe(r.bytes);
            expect(r.width).toBeLessThanOrEqual(img.width);
          }
        }
        expect(statSync(disk(img.og.path)).size).toBe(img.og.bytes);
      });
      it('S2-006 per-image budgets: 640 AVIF <= 40 KB, 828 AVIF <= 100 KB (LCP), 1080 AVIF <= 180 KB', () => {
        const by = (w: number) => img.renditions.avif.find((r) => r.width === w)!.bytes;
        console.log('QA_BUDGET', id, JSON.stringify({ a640: by(640), a828: by(828), a1080: by(1080), og: img.og.bytes }));
        expect(by(640)).toBeLessThanOrEqual(40 * KB);
        expect(by(828)).toBeLessThanOrEqual(100 * KB);
        expect(by(1080)).toBeLessThanOrEqual(180 * KB);
      });
      it('files have no EXIF/GPS/XMP, are sRGB; OG is 1200x630 JPEG', async () => {
        for (const r of [...img.renditions.avif, ...img.renditions.webp, img.og]) {
          const buf = readFileSync(disk(r.path));
          expect(await exifr.gps(buf).catch(() => undefined)).toBeUndefined();
          const m = await sharp(buf).metadata();
          expect(m.exif).toBeUndefined();
          expect(m.xmp).toBeUndefined();
          expect(m.space).toBe('srgb');
          expect(buf.includes(Buffer.from('GPSLatitude'))).toBe(false);
        }
        const og = await sharp(readFileSync(disk(img.og.path))).metadata();
        expect([og.width, og.height, og.format]).toEqual([1200, 630, 'jpeg']);
      });
    });
  }

  it('the three ORIGINAL images are byte-for-byte unchanged vs S2-006 QA (828 AVIF pots 61,352; dunes 15,879; wood 37,759; pots 640 q59 override 38,961)', () => {
    const a828 = (id: string) => manifest.images[id]!.renditions.avif.find((r) => r.width === 828)!.bytes;
    expect([a828('seed-weathered-pots'), a828('seed-rippled-dunes'), a828('seed-submerged-wood')]).toEqual([61352, 15879, 37759]);
    expect(manifest.qualityOverrides).toEqual({ 'seed-weathered-pots': { '640': 59 } });
    expect(manifest.images['seed-weathered-pots']!.renditions.avif.find((r) => r.width === 640)!.bytes).toBe(38961);
  });

  it('no orphan or unlisted files in public/media-seed: disk set == manifest set', () => {
    const listed = new Set<string>();
    for (const img of Object.values(manifest.images)) for (const r of [...img.renditions.avif, ...img.renditions.webp, img.og]) listed.add(disk(r.path));
    const onDisk = walkFiles(join(root, 'public/media-seed'));
    const extra = onDisk.filter((f) => !listed.has(f)).map((f) => relative(root, f).split(sep).join('/'));
    const missing = [...listed].filter((f) => !existsSync(f));
    let total = 0;
    for (const f of onDisk) total += statSync(f).size;
    console.log('QA_MEDIA_SEED_TOTAL_BYTES', total, 'FILES', onDisk.length, 'EXTRA', JSON.stringify(extra));
    expect(extra).toEqual([]);
    expect(missing).toEqual([]);
    expect(onDisk.length).toBe(ALL.length * 13);
  });

  it('<Picture> renders each new id (default and lcp) with the six-step srcset', async () => {
    for (const id of NEW) {
      const c = await AstroContainer.create();
      const h = await c.renderToString(Picture as never, { props: { id, alt: 'x demo', sizes: '(min-width: 768px) 50vw, 100vw' } });
      const ws = [...h.matchAll(/srcset="([^"]+)"/g)].map((m) => (m[1] ?? '').split(', ').map((x) => Number.parseInt(x.split(' ')[1] ?? '', 10)));
      expect(ws, id).toHaveLength(2);
      for (const w of ws) expect(w).toEqual([320, 640, 828, 1080, 1440, 1920]);
      const c2 = await AstroContainer.create();
      const l = await c2.renderToString(Picture as never, { props: { id, alt: 'x demo', sizes: '100vw', lcp: true } });
      expect(l).toContain('fetchpriority="high"');
      expect(l).not.toContain('loading="lazy"');
    }
  });
});
