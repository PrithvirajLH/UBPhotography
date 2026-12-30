import { describe, it, expect } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { buildSrcset, focalToObjectPosition, getSeedImage } from '../../../src/lib/media/picture.mjs';
import Picture from '../../../src/components/Picture.astro';

const SIZES = 'calc(100vw - 64px)';
async function render(props: Record<string, unknown>) {
  const c = await AstroContainer.create();
  return c.renderToString(Picture, { props });
}

describe('picture helpers', () => {
  it('buildSrcset lists ascending widths with w descriptors', () => {
    const s: string = buildSrcset(getSeedImage('seed-weathered-pots').renditions.avif);
    expect(s.split(', ').map((p) => p.split(' ')[1])).toEqual(['320w', '640w', '828w', '1080w', '1440w', '1920w']);
  });
  it('focalToObjectPosition clamps to 0..100%', () => {
    expect(focalToObjectPosition({ x: 0.25, y: 1.4 })).toBe('25% 100%');
  });
});

describe('<Picture>', () => {
  it('emits AVIF then WebP sources with the caller sizes, explicit dimensions and lazy loading', async () => {
    const html = await render({ id: 'seed-weathered-pots', alt: 'Weathered pots', sizes: SIZES });
    const img = getSeedImage('seed-weathered-pots');
    expect(html.indexOf('type="image/avif"')).toBeGreaterThan(-1);
    expect(html.indexOf('type="image/avif"')).toBeLessThan(html.indexOf('type="image/webp"'));
    expect(html.match(new RegExp(`sizes="${SIZES.replace(/[()]/g, '\\$&')}"`, 'g'))).toHaveLength(2);
    expect(html).toContain(`width="${img.width}"`);
    expect(html).toContain(`height="${img.height}"`);
    expect(html).toContain('loading="lazy"');
    expect(html).not.toContain('fetchpriority');
    expect(html).not.toContain('rel="preload"');
  });

  it('sizes is a per-use prop, never hard-coded', async () => {
    const a = await render({ id: 'seed-weathered-pots', alt: 'x', sizes: '64px' });
    const b = await render({ id: 'seed-weathered-pots', alt: 'x', sizes: '100vw' });
    expect(a).toContain('sizes="64px"');
    expect(b).toContain('sizes="100vw"');
    expect(a).not.toContain('100vw');
    await expect(render({ id: 'seed-weathered-pots', alt: 'x', sizes: '' })).rejects.toThrow(/sizes is required/);
  });

  it('LCP image: fetchpriority=high, eager, never lazy, with an image preload carrying srcset and sizes', async () => {
    const html = await render({ id: 'seed-rippled-dunes', alt: 'Dunes', sizes: '100vw', lcp: true });
    // DEF-S2-006-01: assert on the <img> element itself; the preload <link> also carries fetchpriority="high",
    // so a whole-document match cannot detect it being dropped from the <img>.
    const imgTag = html.match(/<img\b[^>]*>/)?.[0] ?? '';
    expect(imgTag).toMatch(/\sfetchpriority="high"/);
    expect(imgTag).toContain('loading="eager"');
    expect(imgTag).not.toContain('loading="lazy"');
    expect(html).toMatch(/<link[^>]*rel="preload"[^>]*fetchpriority="high"/);
    expect(html).not.toContain('loading="lazy"');
    expect(html).toMatch(/<link[^>]*rel="preload"[^>]*as="image"/);
    expect(html).toMatch(/<link[^>]*imagesrcset="[^"]*828w/);
    expect(html).toMatch(/<link[^>]*imagesizes="100vw"/);
  });

  it('focal point and crop are CSS only: object-position + aspect-ratio, the same files for any focal point', async () => {
    const a = await render({ id: 'seed-weathered-pots', alt: 'x', sizes: SIZES, aspectRatio: '4 / 5', focal: { x: 0.2, y: 0.8 } });
    const b = await render({ id: 'seed-weathered-pots', alt: 'x', sizes: SIZES, aspectRatio: '4 / 5', focal: { x: 0.9, y: 0.1 } });
    expect(a).toContain('aspect-ratio:4 / 5');
    expect(a).toContain('object-position:20% 80%');
    expect(b).toContain('object-position:90% 10%');
    const srcsets = (h: string) => [...h.matchAll(/srcset="([^"]+)"/g)].map((m) => m[1]);
    expect(srcsets(a)).toEqual(srcsets(b));
  });

  it('requires alt', async () => {
    await expect(render({ id: 'seed-weathered-pots', sizes: SIZES })).rejects.toThrow(/alt is required/);
  });

  // DEF-S2-006-02: explicit decorative flag.
  it('rejects alt="" without decorative, naming the prop', async () => {
    await expect(render({ id: 'seed-weathered-pots', alt: '', sizes: SIZES })).rejects.toThrow(/decorative/);
    await expect(render({ id: 'seed-weathered-pots', alt: '', decorative: false, sizes: SIZES })).rejects.toThrow(/requires the explicit .decorative. prop/);
  });

  it('renders alt="" for alt="" decorative', async () => {
    const html = await render({ id: 'seed-weathered-pots', alt: '', decorative: true, sizes: SIZES });
    // Astro serialises an empty string attribute as a bare `alt`, which HTML defines as alt="".
    expect(html).toMatch(/<img [^>]*\balt(=""|\s|>)/);
    expect(html).not.toMatch(/<img [^>]*\balt="[^"]/);
  });

  it('rejects decorative together with non-empty alt', async () => {
    await expect(render({ id: 'seed-weathered-pots', alt: 'A pot', decorative: true, sizes: SIZES })).rejects.toThrow(/decorative.*requires alt=""/);
  });

  it('non-empty alt without decorative renders that alt', async () => {
    const html = await render({ id: 'seed-weathered-pots', alt: 'A pot', sizes: SIZES });
    expect(html).toMatch(/<img [^>]*\balt="A pot"/);
  });

  it('rejects unknown image ids', async () => {
    await expect(render({ id: 'nope', alt: 'x', sizes: SIZES })).rejects.toThrow(/Unknown seed image/);
  });
});
