import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(new URL('../src/lib/utils/category-seo.js', import.meta.url), 'utf8');
const { findCategoryBySlugPath, resolveLegacyCategoryPath, withSearchParams } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
const categories = [{ id: 1, slug: 'phone', childes: [{ id: 2, slug: 'iphone', childes: [{ id: 3, slug: 'pro-max' }] }] }, { id: 4, slug: 'laptop' }];

test('category resolution validates the complete parent hierarchy', () => {
  assert.equal(findCategoryBySlugPath(categories, { category_slug: 'phone', sub_category_slug: 'iphone', sub_sub_category_slug: 'pro-max' }).id, 3);
  assert.equal(findCategoryBySlugPath(categories, { category_slug: 'laptop', sub_category_slug: 'iphone' }), null);
  assert.equal(findCategoryBySlugPath(categories, { category_slug: 'unknown' }), null);
});

test('old sitemap slug and ID links resolve to the full canonical hierarchy', () => {
  assert.equal(resolveLegacyCategoryPath(categories, ['iphone']), '/phone/iphone');
  assert.equal(resolveLegacyCategoryPath(categories, ['3']), '/phone/iphone/pro-max');
  assert.equal(resolveLegacyCategoryPath(categories, ['phone', 'iphone', 'pro-max']), '/phone/iphone/pro-max');
  assert.equal(resolveLegacyCategoryPath(categories, ['laptop', 'iphone']), null);
  assert.equal(resolveLegacyCategoryPath(categories, ['missing']), null);
  assert.equal(resolveLegacyCategoryPath([...categories, { id: 5, slug: 'iphone' }], ['iphone']), null);
});

test('redirects retain filter and repeated query parameters', () => {
  assert.equal(withSearchParams('/phone/iphone', { brands: ['2', '3'], q: 'pro max', page: '2' }), '/phone/iphone?brands=2&brands=3&q=pro+max&page=2');
});

const proxySource = (await readFile(new URL('../src/proxy.js', import.meta.url), 'utf8'))
  .replace('import { NextResponse } from "next/server";', `const NextResponse = { next: () => null, redirect: (url, status) => ({ url: url.toString(), status }) };`);
const { proxy } = await import(`data:text/javascript;base64,${Buffer.from(proxySource).toString('base64')}`);
function request(url) {
  const parsed = new URL(url);
  parsed.clone = () => new URL(url);
  return { nextUrl: parsed, headers: new Headers({ host: parsed.host }) };
}

test('prefix normalization preserves case-sensitive slugs and query strings', () => {
  assert.deepEqual(proxy(request('http://localhost:3000/Business-page/about-us?q=1')), { url: 'http://localhost:3000/business-page/about-us?q=1', status: 308 });
  assert.deepEqual(proxy(request('https://rsm.com.bd/Business-page/about-us')), { url: 'https://www.rsm.com.bd/business-page/about-us', status: 308 });
  assert.deepEqual(proxy(request('http://localhost:3000/category?product_type=featured_product')), { url: 'http://localhost:3000/products?product_type=featured_product', status: 308 });
  assert.equal(proxy(request('http://localhost:3000/product/Case-AbCdE1')), null);
  assert.equal(proxy(request('http://localhost:3000/page/faq')), null);
  for (const alias of ['/Business-page/html-sitemap', '/business-page/html-sitemap', '/page/html-sitemap']) {
    assert.deepEqual(proxy(request(`http://localhost:3000${alias}?source=test`)), { url: 'http://localhost:3000/sitemap?source=test', status: 308 });
  }
});
