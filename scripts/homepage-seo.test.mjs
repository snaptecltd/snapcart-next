import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

// Keep the mapper and fetch implementation intact; replace only Next's extensionless config imports.
const source = (await readFile(new URL('../src/lib/api/seo.service.js', import.meta.url), 'utf8'))
  .replace('import { API_CONFIG } from "./config";', 'const API_CONFIG = { BASE_URL: "https://api.test" };')
  .replace('import { ENDPOINTS } from "./endpoints";', 'const ENDPOINTS = { SEO_HEAD: "/seo/head" };')
  .replace('import { getGlobalConfig } from "./global.service";', 'const getGlobalConfig = async () => ({ company_name: "RSM International" });')
  .replace('import { guardCanonicalMetadata, metadataPath } from "../seo/canonical-url";',
    await readFile(new URL('../src/lib/seo/canonical-url.js', import.meta.url), 'utf8'))
  .replace('import { brandMetadata, companyName } from "../seo/company-metadata";',
    await readFile(new URL('../src/lib/seo/company-metadata.js', import.meta.url), 'utf8'));
const { seoHeadToMetadata, getSeoHead, getSeoMetadata, brandMetadata } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

test('company metadata replaces legacy branding in text without changing URLs or custom copy', () => {
  const result = brandMetadata({ title: 'Contact {{company}}', description: 'Shop at SNAPCART.',
    alternates: { canonical: 'https://snapcart.test' },
    openGraph: { title: 'Custom title', siteName: 'Snapcart', images: [{ url: '/snapcart/logo.png', alt: 'Snapcart logo' }] },
  }, 'Company $& Ltd');
  assert.equal(result.title, 'Contact Company $& Ltd');
  assert.equal(result.description, 'Shop at Company $& Ltd.');
  assert.equal(result.alternates.canonical, 'https://snapcart.test');
  assert.equal(result.openGraph.title, 'Custom title');
  assert.equal(result.openGraph.images[0].url, '/snapcart/logo.png');
  assert.equal(result.openGraph.images[0].alt, 'Company $& Ltd logo');
});

test('SEO API and failed-request fallback both use the configured company', async () => {
  const original = globalThis.fetch;
  const originalError = console.error;
  try {
    globalThis.fetch = async () => ({ ok: true, json: async () => ({ robots_meta: { meta_title: 'Snapcart products', meta_description: 'Buy from Snapcart' } }) });
    const metadata = await getSeoMetadata({ type: 'page', page: 'products' });
    assert.equal(metadata.title, 'RSM International products');
    assert.equal(metadata.openGraph.description, 'Buy from RSM International');
    globalThis.fetch = async () => ({ ok: false, status: 503 });
    console.error = () => {};
    const fallback = await getSeoMetadata({}, { title: '{{company}}', description: 'Welcome to Snapcart' });
    assert.equal(fallback.title, 'RSM International');
    assert.equal(fallback.description, 'Welcome to RSM International');
  } finally { globalThis.fetch = original; console.error = originalError; }
});

test('homepage maps independent social images, alt text and preserves canonical hostname', () => {
  const metadata = seoHeadToMetadata({
    robots_meta: {
      page_name: 'home', meta_title: 'Search title', meta_description: 'Search description',
      canonical_url: 'https://store.test/', meta_image: 'https://cdn.test/main.webp',
      robots: { content: 'index, follow' },
      open_graph: { title: 'Facebook title', image: 'https://cdn.test/og.webp', image_alt: 'OG alt', site_name: 'Store', locale: 'en_US' },
      twitter: { title: 'Tweet title', image: 'https://cdn.test/tweet.webp', image_alt: 'Twitter alt', site: '@store', card: 'summary_large_image' },
    },
    webmaster_tools: { tools: { google: { meta_name: 'google-site-verification', verification_content: 'verified' } } },
  });
  assert.equal(metadata.alternates.canonical, 'https://store.test');
  assert.equal(metadata.openGraph.images[0].url, 'https://cdn.test/og.webp');
  assert.equal(metadata.openGraph.images[0].alt, 'OG alt');
  assert.equal(metadata.openGraph.siteName, 'Store');
  assert.equal(metadata.twitter.images[0].url, 'https://cdn.test/tweet.webp');
  assert.equal(metadata.twitter.site, '@store');
  assert.equal(metadata.verification.google, 'verified');
});

test('legacy pages retain existing canonical normalization and fallback', () => {
  const result = seoHeadToMetadata({ robots_meta: { page_name: 'default', meta_title: 'Default', canonical_url: 'https://store.test', meta_image: 'https://cdn.test/main.webp' } });
  assert.equal(result.alternates.canonical, 'https://www.store.test');
  assert.equal(result.openGraph.images[0].url, 'https://cdn.test/main.webp');
});

test('home requests preserve host and include dedicated cache tag', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    assert.equal(url.searchParams.get('page'), 'home');
    assert.equal(url.searchParams.get('base_url'), 'https://store.test');
    assert.equal(options.headers['X-Frontend-Base-Url'], 'https://store.test');
    assert.ok(options.next.tags.includes('seo-home'));
    return { ok: true, json: async () => ({ data: { robots_meta: { page_name: 'home' } } }) };
  };
  try { assert.equal((await getSeoHead({ type: 'page', page: 'home', base_url: 'https://store.test/' })).robots_meta.page_name, 'home'); }
  finally { globalThis.fetch = original; }
});

test('JSON-LD serialization prevents script termination in administrator text', async () => {
  const schemaSource = (await readFile(new URL('../src/lib/seo/structured-data.js', import.meta.url), 'utf8'))
    .replace('import { getFrontendBaseUrl } from "@/lib/api/seo.service";', 'const getFrontendBaseUrl = () => "https://store.test";');
  const { serializeStructuredData } = await import(`data:text/javascript;base64,${Buffer.from(schemaSource).toString('base64')}`);
  const text = serializeStructuredData({ name: '</script><script>alert(1)</script>' });
  assert.ok(!text.includes('<'));
  assert.equal(JSON.parse(text).name, '</script><script>alert(1)</script>');
});

test('product SEO rejects imported domains and sitemap always declares its actual route', async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () => ({ ok: true, json: async () => ({ robots_meta: {
      canonical_url: 'https://commerce.thedotsys.com/product/google-pixel',
      open_graph: { url: 'https://commerce.thedotsys.com/product/google-pixel' },
    } }) });
    const product = await getSeoMetadata({ type: 'product', slug: 'google-pixel', base_url: 'https://www.store.test' });
    assert.equal(product.alternates.canonical, 'https://www.store.test/product/google-pixel');
    assert.equal(product.openGraph.url, product.alternates.canonical);
    globalThis.fetch = async () => ({ ok: true, json: async () => ({ robots_meta: { canonical_url: 'https://www.store.test/business-page/html-sitemap' } }) });
    const sitemap = await getSeoMetadata({ type: 'page', page: 'html-sitemap', base_url: 'https://www.store.test' });
    assert.equal(sitemap.alternates.canonical, 'https://www.store.test/sitemap');
  } finally { globalThis.fetch = original; }
});
