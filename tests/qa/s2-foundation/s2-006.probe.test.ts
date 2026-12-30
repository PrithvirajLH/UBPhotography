// QA independent probes for S2-006. Copy into tests/unit/qa-probes/ of a clean worktree built with `npm run build`.
import { describe, it, expect } from 'vitest';
import sharp from 'sharp';
import * as exifr from 'exifr/dist/full.esm.mjs';
import { readFileSync, statSync, existsSync, readdirSync, mkdtempSync, cpSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Picture from '../../../src/components/Picture.astro';
import { scanBuildOutput, BUILD_ROOT } from '../../../src/lib/media/scan-build-output.mjs';
import { encodeWidth } from '../../../src/lib/media/process.mjs';

const root = join(__dirname, '../../..');
const manifest = JSON.parse(readFileSync(join(root, 'src/lib/media/seed-manifest.json'), 'utf8')) as { images: Record<string, SeedImage>; qualityOverrides: unknown };
const diskPath = (p: string) => join(root, 'public', p);
const KB = 1000;
function seedImage(id: string): SeedImage {
  const img = manifest.images[id];
  if (!img) throw new Error(`manifest has no image ${id}`);
  return img;
}
function avifAt(id: string, width: number): Rendition {
  const r = seedImage(id).renditions.avif.find((x) => x.width === width);
  if (!r) throw new Error(`no ${width}w AVIF for ${id}`);
  return r;
}
interface Rendition { width: number; bytes: number; path: string }
interface SeedImage { id: string; width: number; height: number; dominantColor: string; placeholder: string; alt: string; provenance: { is_placeholder: boolean; licence: string }; renditions: { avif: Rendition[]; webp: Rendition[] }; og: Rendition }

describe('QA shipped renditions on disk', () => {
  const imgs = Object.values(manifest.images) as SeedImage[];
  it('exactly the OD-001 shipped set (dome not shipped)', () => {
    expect(Object.keys(manifest.images).sort()).toEqual(['seed-rippled-dunes', 'seed-submerged-wood', 'seed-weathered-pots']);
    expect(existsSync(join(root, 'public/media-seed/seed-ranakpur-carved-dome'))).toBe(false);
    expect(JSON.stringify(manifest)).not.toMatch(/ranakpur/i);
  });
  for (const img of imgs) {
    describe(img.id, () => {
      it('manifest fields', () => {
        expect(img.width).toBeGreaterThan(0); expect(img.height).toBeGreaterThan(0);
        expect(img.dominantColor).toMatch(/^#[0-9a-f]{6}$/);
        expect(Buffer.byteLength(img.placeholder)).toBeLessThanOrEqual(300);
        expect(img.placeholder).toMatch(/^data:image\/webp;base64,/);
        expect(img.provenance.is_placeholder).toBe(true);
        expect(img.provenance.licence).toMatch(/CC0/);
        expect(img.alt.length).toBeGreaterThan(10);
      });
      it('every file exists, byte count matches manifest, ascending, within the ladder, no upscaling', () => {
        for (const fmt of ['avif', 'webp'] as const) {
          const list = img.renditions[fmt];
          expect(list.map((r: Rendition) => r.width)).toEqual([...list.map((r: Rendition) => r.width)].sort((a: number, b: number) => a - b));
          expect(list.map((r: Rendition) => r.width)).toEqual([320, 640, 828, 1080, 1440, 1920]);
          for (const r of list) { expect(statSync(diskPath(r.path)).size).toBe(r.bytes); expect(r.width).toBeLessThanOrEqual(img.width); }
        }
        expect(statSync(diskPath(img.og.path)).size).toBe(img.og.bytes);
      });
      it('budgets: 828 AVIF <= 100 KB, 640 AVIF <= 40 KB, 1080 AVIF <= 180 KB', () => {
        const by = (w: number) => avifAt(img.id, w).bytes;
        expect(by(828)).toBeLessThanOrEqual(100 * KB); expect(by(640)).toBeLessThanOrEqual(40 * KB); expect(by(1080)).toBeLessThanOrEqual(180 * KB);
      });
      it('files have no EXIF/GPS/XMP and are sRGB; OG is 1200x630 JPEG', async () => {
        const all = [...img.renditions.avif, ...img.renditions.webp, img.og];
        for (const r of all) {
          const buf = readFileSync(diskPath(r.path));
          expect(await exifr.gps(buf).catch(() => undefined)).toBeUndefined();
          const m = await sharp(buf).metadata();
          expect(m.exif).toBeUndefined(); expect(m.xmp).toBeUndefined(); expect(m.space).toBe('srgb');
          expect(buf.includes(Buffer.from('GPSLatitude'))).toBe(false);
          expect(buf.includes(Buffer.from('Exif'))).toBe(false);
        }
        const og = await sharp(readFileSync(diskPath(img.og.path))).metadata();
        expect([og.width, og.height, og.format]).toEqual([1200, 630, 'jpeg']);
      });
    });
  }
  it('hero 828 AVIF sizes recorded in the doc match disk (pots 61,352; dunes 15,879; wood 37,759)', () => {
    const by = (id: string) => avifAt(id, 828).bytes;
    expect([by('seed-weathered-pots'), by('seed-rippled-dunes'), by('seed-submerged-wood')]).toEqual([61352, 15879, 37759]);
  });
  it('pots 640 AVIF is the q59 override (38,961 B); no other overrides; floor q58', () => {
    expect(manifest.qualityOverrides).toEqual({ 'seed-weathered-pots': { '640': 59 } });
    expect(avifAt('seed-weathered-pots', 640).bytes).toBe(38961);
  });
  it('public/media-seed total size', () => {
    let total = 0; const walk = (d: string) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p);
        else total += statSync(p).size; } };
    walk(join(root, 'public/media-seed'));
    console.log('QA_MEDIA_SEED_BYTES', total); expect(total).toBeLessThan(3_000_000);
  });
});

describe('QA independent GPS/orientation/ICC fixture through encodeWidth', () => {
  it('orientation 8 + P3 + GPS: output has no GPS/EXIF, no orientation tag, sRGB, rotated dimensions', async () => {
    const raw = Buffer.alloc(1200 * 600 * 3, 128);
    for (let i = 0; i < raw.length; i += 3) { raw[i] = (i / 3) % 251; }
    const src = await sharp(raw, { raw: { width: 1200, height: 600, channels: 3 } }).withIccProfile('p3')
      .withExif({ IFD0: { Make: 'QACam' }, IFD3: { GPSLatitudeRef: 'S', GPSLatitude: '33/1 51/1 0/1', GPSLongitudeRef: 'E', GPSLongitude: '151/1 12/1 0/1' } })
      .withMetadata({ orientation: 8 }).jpeg({ quality: 92 }).toBuffer();
    expect((await exifr.gps(src))?.latitude).toBeLessThan(0);
    for (const fmt of ['avif', 'webp'] as const) {
      const out = await encodeWidth(src, 320, fmt);
      expect(out.width).toBe(320); expect(out.height).toBe(640); // rotated: 600x1200 scaled to 320 wide
      expect(await exifr.gps(out.data).catch(() => undefined)).toBeUndefined();
      const m = await sharp(out.data).metadata();
      expect(m.exif).toBeUndefined(); expect(m.orientation).toBeUndefined(); expect(m.icc).toBeUndefined(); expect(m.space).toBe('srgb');
      expect(out.data.includes(Buffer.from('QACam'))).toBe(false);
    }
  });
});

describe('QA <Picture> render', () => {
  const render = async (props: Record<string, unknown>) => (await AstroContainer.create()).renderToString(Picture, { props });
  it('default: avif before webp, ascending srcset, sizes on both sources, w/h, lazy, decoding async, no fetchpriority/preload', async () => {
    const h = await render({ id: 'seed-weathered-pots', alt: 'a', sizes: '(min-width: 768px) 50vw, 100vw' });
    expect(h.indexOf('image/avif')).toBeLessThan(h.indexOf('image/webp'));
    const ws = [...h.matchAll(/srcset="([^"]+)"/g)].map((m) => (m[1] ?? '').split(', ').map((x) => Number.parseInt(x.split(' ')[1] ?? '', 10)));
    expect(ws).toHaveLength(2); for (const w of ws) expect(w).toEqual([320, 640, 828, 1080, 1440, 1920]);
    expect(h.match(/sizes="\(min-width: 768px\) 50vw, 100vw"/g)).toHaveLength(2);
    expect(h).toMatch(/width="3840"/); expect(h).toMatch(/height="2560"/);
    expect(h).toContain('loading="lazy"'); expect(h).toContain('decoding="async"');
    expect(h).not.toContain('fetchpriority'); expect(h).not.toContain('rel="preload"');
  });
  it('lcp: eager, fetchpriority high, preload link w/ imagesrcset+imagesizes, never lazy', async () => {
    const h = await render({ id: 'seed-rippled-dunes', alt: 'a', sizes: '100vw', lcp: true });
    expect(h).toContain('loading="eager"'); expect(h).not.toContain('loading="lazy"'); expect(h).toContain('fetchpriority="high"');
    expect(h).toMatch(/<link[^>]*rel="preload"[^>]*as="image"[^>]*imagesrcset="[^"]+"[^>]*imagesizes="100vw"/);
  });
  it('required props: missing sizes / empty sizes throws; alt undefined throws; alt "" allowed', async () => {
    await expect(render({ id: 'seed-rippled-dunes', alt: 'a' })).rejects.toThrow();
    await expect(render({ id: 'seed-rippled-dunes', alt: 'a', sizes: '' })).rejects.toThrow();
    await expect(render({ id: 'seed-rippled-dunes', sizes: '100vw' })).rejects.toThrow();
    await expect(render({ id: 'seed-rippled-dunes', alt: '', sizes: '100vw' })).resolves.toMatch(/<img[^>]*\salt(=""|\s)/);
    await expect(render({ id: 'nope', alt: 'a', sizes: '100vw' })).rejects.toThrow(/Unknown seed image/);
  });
  it('focal point: CSS only; override changes style, not srcset/files', async () => {
    const a = await render({ id: 'seed-rippled-dunes', alt: 'a', sizes: '100vw', focal: { x: 0.1, y: 0.9 }, aspectRatio: '4 / 5' });
    const b = await render({ id: 'seed-rippled-dunes', alt: 'a', sizes: '100vw', focal: { x: 0.9, y: 0.1 }, aspectRatio: '4 / 5' });
    expect(a).toContain('object-position:10% 90%'); expect(b).toContain('object-position:90% 10%'); expect(a).toContain('aspect-ratio:4 / 5');
    const strip = (s: string) => s.replace(/style="[^"]*"/, '');
    expect(strip(a)).toBe(strip(b));
  });
});

describe('QA build-output scan can fail', () => {
  const build = join(root, BUILD_ROOT);
  it('clean real build: >0 files and 0 matches (requires npm run build first)', () => {
    expect(existsSync(build)).toBe(true);
    const r = scanBuildOutput(build); console.log('QA_SCAN_FILES', r.filesScanned);
    expect(r.filesScanned).toBeGreaterThan(0); expect(r.matches).toEqual([]);
  });
  it('planting sharp / @img/sharp / libvips in a COPY of the build makes the scan report matches', () => {
    const copy = mkdtempSync(join(tmpdir(), 'qa-scan-'));
    cpSync(build, copy, { recursive: true });
    expect(scanBuildOutput(copy).matches).toEqual([]);
    const plant = (rel: string, body: string) => { const f = join(copy, rel); mkdirSync(join(f, '..'), { recursive: true }); writeFileSync(f, body); };
    plant('workers/default/assets/_astro/planted.js', 'import sharp from "sharp"; export default sharp;');
    plant('workers/default/node_modules/@img/sharp-linux-x64/lib/sharp-linux-x64.node', 'ELF');
    plant('workers/default/libvips-cpp.so.42', 'x');
    const r = scanBuildOutput(copy);
    console.log('QA_PLANTED_MATCHES', JSON.stringify(r.matches));
    expect(r.matches.length).toBeGreaterThanOrEqual(3);
  });
});
