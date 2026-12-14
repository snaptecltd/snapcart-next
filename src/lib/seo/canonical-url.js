export function storefrontCanonical(candidate, fallback, baseUrl) {
  const base = new URL(baseUrl);
  let fallbackUrl;
  try { fallbackUrl = new URL(fallback || '/', base); } catch { fallbackUrl = new URL('/', base); }
  if (fallbackUrl.origin !== base.origin) fallbackUrl = new URL('/', base);
  let url;
  try { url = new URL(candidate || fallbackUrl, base); } catch { return fallbackUrl.toString(); }
  const host = value => value.replace(/^www\./i, '').toLowerCase();
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
      host(url.hostname) !== host(base.hostname) || url.port !== base.port) return fallbackUrl.toString();
  url.protocol = base.protocol;
  url.host = base.host;
  url.hash = '';
  if (/^\/(?:business-page|page)\/html-sitemap\/?$/i.test(url.pathname)) url.pathname = '/sitemap';
  return url.toString();
}

export function metadataPath(params = {}, fallback = {}) {
  if (params.type === 'product' && params.slug) return `/product/${encodeURIComponent(params.slug)}`;
  if (params.type === 'brand' && params.id) return `/brands/${encodeURIComponent(params.id)}`;
  if (['business_page', 'businesspage'].includes(params.type) && params.slug) return `/business-page/${encodeURIComponent(params.slug)}`;
  if (fallback.alternates?.canonical) return fallback.alternates.canonical;
  if (params.path) return params.path;
  const page = params.page || params.page_name;
  const paths = { home: '/', default: '/', 'html-sitemap': '/sitemap', sitemap: '/sitemap',
    products: '/products', categories: '/categories', brands: '/brands', offers: '/offers',
    contacts: '/contacts', 'contact-us': '/contacts', helpTopic: '/helpTopic', faq: '/helpTopic', 'track-order': '/track-order',
    'store-location': '/store-location', preorder: '/order/preorder', cart: '/cart', checkout: '/checkout',
    login: '/auth/login', register: '/auth/register',
    'discounted-products': '/discounted-products' };
  return paths[page] || null;
}

export function guardCanonicalMetadata(metadata, fallbackPath, baseUrl) {
  const canonical = storefrontCanonical(metadata.alternates?.canonical, fallbackPath, baseUrl);
  return { ...metadata, alternates: { ...metadata.alternates, canonical },
    openGraph: { ...metadata.openGraph, url: canonical } };
}
