import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
const source = await readFile(new URL('../src/lib/seo/canonical-url.js', import.meta.url), 'utf8');
const { storefrontCanonical, guardCanonicalMetadata, metadataPath } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
const base = 'https://www.store.test';

test('imported canonical origins cannot override the current storefront', () => {
  for (const candidate of ['https://commerce.thedotsys.com/product/pixel', '//commerce.thedotsys.com/product/pixel', 'javascript:alert(1)', 'https://store.test.evil.test/product/pixel', 'https://user@store.test/product/pixel']) {
    assert.equal(storefrontCanonical(candidate, '/product/pixel', base), `${base}/product/pixel`);
  }
  assert.equal(storefrontCanonical('http://store.test/product/pixel#reviews', '/product/pixel', base), `${base}/product/pixel`);
  assert.equal(storefrontCanonical('/custom-page', '/', base), `${base}/custom-page`);
  assert.equal(storefrontCanonical('https://commerce.thedotsys.com', 'https://commerce.thedotsys.com', base), `${base}/`);
});

test('sitemap canonical aliases converge without changing other business paths', () => {
  assert.equal(storefrontCanonical('/business-page/html-sitemap', '/sitemap', base), `${base}/sitemap`);
  assert.equal(metadataPath({ page: 'html-sitemap' }), '/sitemap');
  assert.equal(metadataPath({ type: 'product', slug: 'Pixel-AbC12' }), '/product/Pixel-AbC12');
  assert.equal(metadataPath({}, { alternates: { canonical: '/phone/iphone' } }), '/phone/iphone');
});

test('canonical and Open Graph URL agree while CDN images remain intact', () => {
  const result = guardCanonicalMetadata({ alternates: { canonical: 'https://commerce.thedotsys.com/pixel' }, openGraph: { images: [{ url: 'https://cdn.test/pixel.webp' }] } }, '/product/pixel', base);
  assert.equal(result.alternates.canonical, `${base}/product/pixel`);
  assert.equal(result.openGraph.url, result.alternates.canonical);
  assert.equal(result.openGraph.images[0].url, 'https://cdn.test/pixel.webp');
});
