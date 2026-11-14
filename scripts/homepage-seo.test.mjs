import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

// Keep the mapper and fetch implementation intact; replace only Next's extensionless config imports.
const source = (await readFile(new URL('../src/lib/api/seo.service.js', import.meta.url), 'utf8'))
  .replace('import { API_CONFIG } from "./config";', 'const API_CONFIG = { BASE_URL: "https://api.test" };')
  .replace('import { ENDPOINTS } from "./endpoints";', 'const ENDPOINTS = { SEO_HEAD: "/seo/head" };');
const { seoHeadToMetadata, getSeoHead } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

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
