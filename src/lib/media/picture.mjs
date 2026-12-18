// Pure helpers behind <Picture>: no sharp, no Node APIs, so they are safe to bundle for the Worker.
import manifest from './seed-manifest.json';

/** @typedef {{width:number,height:number,bytes:number,path:string}} Rendition */
/** @typedef {{id:string,width:number,height:number,aspectRatio:number,dominantColor:string,placeholder:string,
 *   focalPoint:{x:number,y:number},alt:string,renditions:{avif:Rendition[],webp:Rendition[]},og:Rendition,
 *   provenance:{is_placeholder:boolean,licence:string}}} MediaEntry */

/** @returns {MediaEntry} */
export function getSeedImage(id) {
  const entry = /** @type {Record<string, MediaEntry>} */ (manifest.images)[id];
  if (!entry) throw new Error(`Unknown seed image "${id}"`);
  return entry;
}

/** srcset string: `<url> <w>w, ...` in ascending width. */
export function buildSrcset(renditions) {
  return [...renditions].sort((a, b) => a.width - b.width).map((r) => `${r.path} ${r.width}w`).join(', ');
}

/** CSS object-position from a 0..1 focal point. Pure CSS: changing it never re-encodes (C-0008-6 seed path). */
export function focalToObjectPosition(focal) {
  const pct = (v) => `${Math.round(Math.min(1, Math.max(0, v)) * 1000) / 10}%`;
  return `${pct(focal.x)} ${pct(focal.y)}`;
}

/** Largest AVIF rendition no wider than `maxWidth`, used for the fallback src (WebP, widest-compatible). */
export function fallbackSrc(entry, maxWidth = 828) {
  const list = [...entry.renditions.webp].sort((a, b) => a.width - b.width);
  return (list.filter((r) => r.width <= maxWidth).pop() ?? list[0]).path;
}

/**
 * Props for the LCP preload link. `imagesrcset`/`imagesizes` make the preload select the same candidate as the
 * <img>; AVIF is preloaded because every browser that supports `type` preloads here also picks the AVIF source.
 */
export function preloadAttrs(entry, sizes) {
  return { rel: 'preload', as: 'image', type: 'image/avif', imagesrcset: buildSrcset(entry.renditions.avif), imagesizes: sizes, fetchpriority: 'high' };
}
