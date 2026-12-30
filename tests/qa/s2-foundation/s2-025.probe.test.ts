import { it, expect } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Picture from '../../../src/components/Picture.astro';
const base = { id: 'seed-rippled-dunes', sizes: '100vw' };
const r = async (props: Record<string, unknown>) => (await AstroContainer.create()).renderToString(Picture as never, { props });
const imgTag = (h: string) => h.match(/<img[^>]*>/)![0];
it('dynamic alt="" without decorative throws naming the prop', async () => {
  const a: string = ''.slice(0);
  await expect(r({ ...base, alt: a })).rejects.toThrow(/decorative/);
});
it('decorative=false with alt="" throws', async () => {
  await expect(r({ ...base, alt: '', decorative: false })).rejects.toThrow(/decorative/);
});
it('decorative with non-empty alt throws', async () => {
  await expect(r({ ...base, alt: 'x', decorative: true })).rejects.toThrow(/decorative/);
});
it('missing alt throws', async () => {
  await expect(r({ ...base })).rejects.toThrow(/alt is required/);
});
it('whitespace-only alt is not treated as decorative (documented gap probe)', async () => {
  const h = await r({ ...base, alt: ' ' });
  expect(imgTag(h)).toContain('alt=" "');
});
it('decorative renders empty alt (bare attribute) and no alt text', async () => {
  const t = imgTag(await r({ ...base, alt: '', decorative: true }));
  expect(t).toMatch(/\salt[\s>]|\salt=""/);
  expect(t).not.toMatch(/alt="[^"]+"/);
});
it('informative alt unchanged', async () => {
  expect(imgTag(await r({ ...base, alt: 'dunes' }))).toContain('alt="dunes"');
});
