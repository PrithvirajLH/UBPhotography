// Build-time image processing with sharp (ADR-0002 Amendment 1: sharp never enters the Worker or client bundle).
import sharp from 'sharp';
import { LADDER, QUALITY, AVIF_EFFORT, OG, PLACEHOLDER_MAX_BYTES } from './config.mjs';

/** @param {Buffer} input @param {number} width @param {'avif'|'webp'} format @param {number} [quality] */
export async function encodeWidth(input, width, format, quality = QUALITY[format]) {
  // rotate() applies EXIF orientation. sharp drops all metadata (EXIF, GPS, XMP) unless keepMetadata() is called, and
  // converts an embedded ICC profile to sRGB, so the output carries neither GPS nor a foreign profile.
  let p = sharp(input, { failOn: 'error' }).rotate().resize({ width, withoutEnlargement: true });
  p = format === 'avif' ? p.avif({ quality, effort: AVIF_EFFORT }) : p.webp({ quality, effort: 4 });
  const { data, info } = await p.toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height, bytes: data.length };
}

/** Oriented pixel size of the source. */
export async function orientedSize(input) {
  const { data, info } = await sharp(input).rotate().raw().toBuffer({ resolveWithObject: true });
  void data;
  return { width: info.width, height: info.height };
}

/** Tiny inline placeholder: shrink width until the full data URI is <= PLACEHOLDER_MAX_BYTES. */
export async function makePlaceholder(input) {
  for (const [w, q] of [[16, 30], [12, 30], [10, 25], [8, 25], [6, 20], [4, 20]]) {
    const buf = await sharp(input).rotate().resize({ width: w }).blur(0.4).webp({ quality: q, effort: 6 }).toBuffer();
    const uri = `data:image/webp;base64,${buf.toString('base64')}`;
    if (uri.length <= PLACEHOLDER_MAX_BYTES) return uri;
  }
  throw new Error('placeholder cannot meet the 300 byte limit');
}

/** Mean colour via a 1x1 box-filter resize (stats().dominant is a coarse 4-bit histogram bin). */
export async function dominantColour(input) {
  const { data } = await sharp(input).rotate().resize(1, 1, { kernel: 'cubic', fit: 'cover' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return '#' + [data[0], data[1], data[2]].map((v) => (v ?? 0).toString(16).padStart(2, '0')).join('');
}

/** OG JPEG 1200x630 cropped around the focal point (sharp `position` is not continuous, so extract explicitly). */
export async function ogJpeg(input, focal) {
  const { width: w, height: h } = await orientedSize(input);
  const scale = Math.max(OG.width / w, OG.height / h);
  const rw = Math.max(OG.width, Math.round(w * scale));
  const rh = Math.max(OG.height, Math.round(h * scale));
  const left = Math.min(rw - OG.width, Math.max(0, Math.round(focal.x * rw - OG.width / 2)));
  const top = Math.min(rh - OG.height, Math.max(0, Math.round(focal.y * rh - OG.height / 2)));
  const data = await sharp(input)
    .rotate()
    .resize({ width: rw, height: rh, fit: 'fill' })
    .extract({ left, top, width: OG.width, height: OG.height })
    .jpeg({ quality: QUALITY.jpeg, mozjpeg: true })
    .toBuffer();
  return { data, width: OG.width, height: OG.height, bytes: data.length };
}

/** Full rendition set for one source buffer. Ladder widths above the source width are skipped (never upscale). */
export async function renderSet(input, focal, avifQuality = () => QUALITY.avif) {
  const { width, height } = await orientedSize(input);
  const widths = LADDER.filter((w) => w <= width);
  const avif = [];
  const webp = [];
  for (const w of widths) {
    avif.push(await encodeWidth(input, w, 'avif', avifQuality(w)));
    webp.push(await encodeWidth(input, w, 'webp'));
  }
  return {
    width,
    height,
    avif,
    webp,
    og: await ogJpeg(input, focal),
    placeholder: await makePlaceholder(input),
    dominantColor: await dominantColour(input),
  };
}
