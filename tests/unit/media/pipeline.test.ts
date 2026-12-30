import { describe, it, expect } from 'vitest';
import sharp from 'sharp';
import * as exifr from 'exifr/dist/full.esm.mjs';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { renderSet, encodeWidth, makePlaceholder } from '../../../src/lib/media/process.mjs';
import { LADDER, PLACEHOLDER_MAX_BYTES, OUT_DIR, PUBLIC_BASE } from '../../../src/lib/media/config.mjs';
import { parseLicenceRows } from '../../../src/lib/media/licences.mjs';
import manifest from '../../../src/lib/media/seed-manifest.json';

const root = join(__dirname, '../../..');

/** 2000x1000 noise-free gradient JPEG, EXIF orientation 6 (rotate 90 CW) plus GPS tags and a Display P3 profile. */
async function gpsFixture(): Promise<Buffer> {
  const raw = Buffer.alloc(2000 * 1000 * 3);
  for (let i = 0; i < raw.length; i += 3) { const x = (i / 3) % 2000; raw[i] = x % 256; raw[i + 1] = (x >> 2) % 256; raw[i + 2] = 120; }
  return sharp(raw, { raw: { width: 2000, height: 1000, channels: 3 } })
    .withIccProfile('p3')
    .withMetadata({ orientation: 6 })
    .withExif({
      IFD0: { Make: 'FixtureCam' },
      IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '12/1 58/1 0/1', GPSLongitudeRef: 'E', GPSLongitude: '77/1 35/1 0/1' },
    })
    .jpeg({ quality: 90 })
    .toBuffer();
}

describe('C-0008-4 seed path: EXIF/GPS stripping, orientation, ICC', { timeout: 60_000 }, () => {
  it('the fixture really carries GPS, orientation 6 and an ICC profile (guards against a vacuous test)', async () => {
    const f = await gpsFixture();
    const gps = await exifr.gps(f);
    expect(gps?.latitude).toBeCloseTo(12.9667, 3);
    expect((await sharp(f).metadata()).orientation).toBe(6);
    expect((await sharp(f).metadata()).icc).toBeDefined();
  });

  it('every rendition (AVIF, WebP, OG JPEG) has zero GPS tags and no EXIF block', async () => {
    const f = await gpsFixture();
    const set = await renderSet(f, { x: 0.5, y: 0.5 });
    const all: Buffer[] = [...set.avif, ...set.webp, set.og].map((r: { data: Buffer }) => r.data);
    expect(all.length).toBeGreaterThanOrEqual(5);
    for (const buf of all) {
      expect(await exifr.gps(buf).catch(() => undefined)).toBeUndefined();
      const meta = await sharp(buf).metadata();
      expect(meta.exif).toBeUndefined();
      expect(meta.xmp).toBeUndefined();
      expect(buf.includes(Buffer.from('GPSLatitude'))).toBe(false);
      expect(buf.includes(Buffer.from('FixtureCam'))).toBe(false);
    }
  });

  it('orientation is applied (pixels rotated, no orientation tag left) and the ICC profile is applied, not copied', async () => {
    const f = await gpsFixture();
    const set = await renderSet(f, { x: 0.5, y: 0.5 });
    expect(set.width).toBe(1000); // 2000x1000 tagged orientation 6 => 1000x2000 once applied
    expect(set.height).toBe(2000);
    const meta = await sharp(set.webp[0]!.data).metadata();
    expect(meta.orientation).toBeUndefined();
    expect(meta.icc).toBeUndefined();
    expect(meta.space).toBe('srgb');
  });

  it('never upscales: ladder widths above the source width are skipped', async () => {
    const f = await gpsFixture();
    const set = await renderSet(f, { x: 0.5, y: 0.5 });
    expect(set.avif.map((r: { width: number }) => r.width)).toEqual(LADDER.filter((w: number) => w <= 1000));
  });

  it('encodeWidth returns exact requested width', async () => {
    const f = await gpsFixture();
    expect((await encodeWidth(f, 320, 'avif')).width).toBe(320);
  });
});

describe('seed manifest (ADR-0008 metadata, R-029)', () => {
  const images = Object.values(manifest.images) as Array<Record<string, any>>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const licenceRows = parseLicenceRows(readFileSync(join(root, 'design/prototypes/_shared/LICENCES.md'), 'utf8'));

  it('ships exactly the 6 seed images (3 budget-test photographs, 3 S2-007 wedding photographs)', () => {
    expect(images).toHaveLength(6);
  });

  it.each(images.map((i) => [i.id, i]))('%s: dimensions, colour, placeholder <= 300 bytes, provenance', (_id, img) => {
    expect(img.width).toBeGreaterThan(1920);
    expect(img.height).toBeGreaterThan(0);
    expect(img.dominantColor).toMatch(/^#[0-9a-f]{6}$/);
    expect(img.placeholder.startsWith('data:image/webp;base64,')).toBe(true);
    expect(Buffer.byteLength(img.placeholder)).toBeLessThanOrEqual(PLACEHOLDER_MAX_BYTES);
    expect(img.provenance.is_placeholder).toBe(true);
    const row = licenceRows.get(img.provenance.source_file)!;
    expect(row, 'licence row exists in LICENCES.md').toBeDefined();
    expect(img.provenance.licence).toBe(row['Licence']);
    expect(img.provenance.licence).toMatch(/CC0/);
    expect(img.provenance.author).toBe(row['Author']);
    expect(img.alt.length).toBeGreaterThan(5);
  });

  it.each(images.map((i) => [i.id, i]))('%s: every rendition file exists, matches its manifest size and is gps-free', async (_id, img) => {
    expect(img.renditions.avif.map((r: { width: number }) => r.width)).toEqual(LADDER);
    expect(img.renditions.webp.map((r: { width: number }) => r.width)).toEqual(LADDER);
    for (const r of [...img.renditions.avif, ...img.renditions.webp, img.og]) {
      const file = join(root, r.path.replace(PUBLIC_BASE, OUT_DIR));
      expect(existsSync(file), file).toBe(true);
      const buf = readFileSync(file);
      expect(buf.length).toBe(r.bytes);
      expect(await exifr.gps(buf).catch(() => undefined)).toBeUndefined();
      expect((await sharp(buf).metadata()).exif).toBeUndefined();
    }
    expect([img.og.width, img.og.height]).toEqual([1200, 630]);
  });

  it('placeholder generator meets the byte limit on a real photo', async () => {
    const buf = readFileSync(join(root, 'design/prototypes/_shared/assets/demo-texture-submerged-wood.jpg'));
    expect(Buffer.byteLength(await makePlaceholder(buf))).toBeLessThanOrEqual(PLACEHOLDER_MAX_BYTES);
  });
});
