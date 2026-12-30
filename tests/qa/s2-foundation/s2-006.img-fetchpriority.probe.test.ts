import { it, expect } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Picture from '../../../src/components/Picture.astro';
it('img element itself carries fetchpriority=high in lcp mode and not otherwise', async () => {
  const c = await AstroContainer.create();
  const lcp = await c.renderToString(Picture, { props: { id: 'seed-rippled-dunes', alt: 'a', sizes: '100vw', lcp: true } });
  const dflt = await c.renderToString(Picture, { props: { id: 'seed-rippled-dunes', alt: 'a', sizes: '100vw' } });
  expect(lcp.match(/<img[^>]*>/)![0]).toContain('fetchpriority="high"');
  expect(dflt.match(/<img[^>]*>/)![0]).not.toContain('fetchpriority');
});
