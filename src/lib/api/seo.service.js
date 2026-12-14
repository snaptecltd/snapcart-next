import { API_CONFIG } from "./config";
import { ENDPOINTS } from "./endpoints";
import { getGlobalConfig } from "./global.service";
import { brandMetadata, companyName } from "../seo/company-metadata";
import { guardCanonicalMetadata, metadataPath } from "../seo/canonical-url";

const DEFAULT_REVALIDATE = 3600;
const DEFAULT_SITEMAP_TYPES = "products,categories,brands,business_pages";

function trimSlash(value = "") {
  return String(value).replace(/\/+$/, "");
}

export function normalizePublicUrl(value) {
  if (!value) return value;

  try {
    const url = new URL(String(value));

    if (shouldUseWww(url.hostname)) {
      url.hostname = `www.${url.hostname}`;
    }

    return trimSlash(url.toString());
  } catch {
    return trimSlash(String(value));
  }
}

function shouldUseWww(hostname) {
  const host = String(hostname || "").toLowerCase();
  const labels = host.split(".");

  if (
    !host ||
    host === "localhost" ||
    host.startsWith("www.") ||
    host.endsWith(".localhost") ||
    host.endsWith(".vercel.app") ||
    /^\d{1,3}(\.\d{1,3}){3}$/.test(host) ||
    host.includes(":")
  ) {
    return false;
  }

  if (labels.length === 2) return true;

  const secondLevelTlds = new Set([
    "com.bd",
    "net.bd",
    "org.bd",
    "co.uk",
    "com.au",
    "com.sg",
    "co.in",
    "com.my",
  ]);

  return labels.length === 3 && secondLevelTlds.has(labels.slice(1).join("."));
}

function getApiBaseUrl() {
  return trimSlash(process.env.NEXT_PUBLIC_API_BASE_URL || API_CONFIG.BASE_URL);
}

export function getFrontendBaseUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return normalizePublicUrl(process.env.NEXT_PUBLIC_SITE_URL);
  }

  if (process.env.SITE_URL) {
    return normalizePublicUrl(process.env.SITE_URL);
  }

  if (process.env.VERCEL_URL) {
    return normalizePublicUrl(`https://${trimSlash(process.env.VERCEL_URL)}`);
  }

  return "http://localhost:3000";
}

function toUrl(endpoint, params = {}) {
  const url = new URL(`${getApiBaseUrl()}${endpoint}`);
  const baseUrl = requestBaseUrl(params);

  url.searchParams.set("base_url", baseUrl);

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    if (key === "baseUrl" || key === "base_url") return;
    url.searchParams.set(key, String(value));
  });

  return url;
}

async function fetchSeoJson(endpoint, params = {}, options = {}) {
  const baseUrl = requestBaseUrl(params);
  const cacheTags = [
    "seo",
    params.page === "home" ? "seo-home" : null,
    params.type ? `seo-${params.type}` : null,
    params.type && (params.slug || params.id)
      ? `seo-${params.type}-${params.slug || params.id}`
      : null,
  ].filter(Boolean);
  const response = await fetch(toUrl(endpoint, params), {
    headers: {
      Accept: "application/json",
      "X-Frontend-Base-Url": baseUrl,
    },
    next: {
      revalidate: options.revalidate ?? DEFAULT_REVALIDATE,
      tags: cacheTags,
    },
  });

  if (!response.ok) {
    throw new Error(`SEO API request failed: ${response.status} ${endpoint}`);
  }

  const json = await response.json();
  return json?.data ?? json;
}

function removeEmpty(value) {
  if (Array.isArray(value)) {
    const next = value.map(removeEmpty).filter((item) => item !== undefined);
    return next.length ? next : undefined;
  }

  if (value && typeof value === "object") {
    const next = {};

    Object.entries(value).forEach(([key, item]) => {
      const cleaned = removeEmpty(item);
      if (cleaned !== undefined) next[key] = cleaned;
    });

    return Object.keys(next).length ? next : undefined;
  }

  if (value === null || value === undefined || value === "") return undefined;
  return value;
}

function imageToMetadata(image, alt) {
  if (!image) return undefined;
  return typeof image === "string" ? [{ url: image, ...(alt ? { alt } : {}) }] : [image];
}

function normalizeOpenGraphType(type) {
  const allowed = new Set([
    "website",
    "article",
    "book",
    "profile",
    "music.song",
    "music.album",
    "music.playlist",
    "music.radio_station",
    "video.movie",
    "video.episode",
    "video.tv_show",
    "video.other",
  ]);

  return allowed.has(type) ? type : "website";
}

export function webmasterToolsToMetadata(webmasterTools) {
  const tools = webmasterTools?.tools || {};
  const verification = {};
  const other = {};

  Object.values(tools).forEach((tool) => {
    const metaName = tool?.meta_tag?.name || tool?.meta_name;
    const content = tool?.meta_tag?.content || tool?.verification_content;

    if (!metaName || !content) return;

    if (metaName === "google-site-verification") {
      verification.google = content;
      return;
    }

    if (metaName === "yandex-verification") {
      verification.yandex = content;
      return;
    }

    other[metaName] = content;
  });

  if (Object.keys(other).length) {
    verification.other = other;
  }

  return removeEmpty({ verification }) || {};
}

export function robotsMetaToMetadata(robotsMeta, fallback = {}) {
  if (!robotsMeta) return normalizeMetadataUrls(fallback);

  const og = robotsMeta.open_graph || {};
  const twitter = robotsMeta.twitter || {};
  const title = robotsMeta.meta_title || robotsMeta.title || fallback.title;
  const description = robotsMeta.meta_description || fallback.description;
  const image = robotsMeta.meta_image || og.image || twitter.image;
  const canonical = robotsMeta.canonical_url || fallback?.alternates?.canonical;
  const normalize = robotsMeta.page_name === "home" ? trimSlash : normalizePublicUrl;
  const normalizedCanonical = normalize(canonical);
  const normalizedOgUrl = normalize(og.url || canonical);

  const metadata = {
    ...fallback,
    title,
    description,
    alternates: {
      ...(fallback.alternates || {}),
      canonical: normalizedCanonical,
    },
    robots: robotsMeta.robots?.content || fallback.robots,
    openGraph: {
      ...(fallback.openGraph || {}),
      type: normalizeOpenGraphType(og.type || fallback.openGraph?.type || "website"),
      title: og.title || title,
      description: og.description || description,
      url: normalizedOgUrl,
      siteName: og.site_name || fallback.openGraph?.siteName,
      locale: og.locale || fallback.openGraph?.locale,
      images: imageToMetadata(og.image || image, og.image_alt) || fallback.openGraph?.images,
    },
    twitter: {
      ...(fallback.twitter || {}),
      card: twitter.card || fallback.twitter?.card || "summary_large_image",
      site: twitter.site || fallback.twitter?.site,
      title: twitter.title || title,
      description: twitter.description || description,
      images: imageToMetadata(twitter.image || image, twitter.image_alt) || fallback.twitter?.images,
    },
  };

  return removeEmpty(metadata) || {};
}

export function seoHeadToMetadata(headData, fallback = {}, company, canonicalContext) {
  const metadata = robotsMetaToMetadata(headData?.robots_meta, fallback);
  const verification = webmasterToolsToMetadata(headData?.webmaster_tools);

  const result = removeEmpty({
    ...metadata,
    ...verification,
  }) || fallback;
  const normalized = headData?.robots_meta?.page_name === "home" ? result : normalizeMetadataUrls(result);
  const guarded = canonicalContext
    ? guardCanonicalMetadata(normalized, canonicalContext.path, canonicalContext.baseUrl)
    : normalized;
  return company ? brandMetadata(guarded, company) : guarded;
}

export function getHomeFrontendBaseUrl() {
  return trimSlash(process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"));
}

function requestBaseUrl(params) {
  return params.page === "home"
    ? trimSlash(params.base_url || params.baseUrl || getHomeFrontendBaseUrl())
    : normalizePublicUrl(params.base_url || params.baseUrl || getFrontendBaseUrl());
}

export async function getSeoHead(params = {}) {
  return fetchSeoJson(ENDPOINTS.SEO_HEAD, params);
}

export async function getSeoMetadata(params = {}, fallback = {}) {
  const company = companyName(await getGlobalConfig().catch(() => null));
  const baseUrl = requestBaseUrl(params);
  const path = metadataPath(params, fallback);
  try {
    const data = await getSeoHead(params);
    // Category/brand paths can come from the API; never inherit a default
    // record's root canonical when a concrete route is already known.
    const canonicalContext = { baseUrl, path: path || data?.robots_meta?.frontend_url || '/' };
    const metadata = seoHeadToMetadata(data, fallback, company, canonicalContext);
    if ((params.page || params.page_name) === 'html-sitemap') {
      return guardCanonicalMetadata({ ...metadata, alternates: { ...metadata.alternates, canonical: '/sitemap' } }, '/sitemap', baseUrl);
    }
    return metadata;
  } catch (error) {
    console.error("Failed to fetch SEO metadata:", error);
    return brandMetadata(guardCanonicalMetadata(normalizeMetadataUrls(fallback), path || '/', baseUrl), company);
  }
}

export async function getWebmasterTools() {
  return fetchSeoJson(ENDPOINTS.SEO_WEBMASTER_TOOLS);
}

export async function getMarketingTools({ includeInactive = false } = {}) {
  const data = await fetchSeoJson(ENDPOINTS.SEO_MARKETING_TOOLS, {
    include_inactive: includeInactive ? 1 : undefined,
  });
  const tools = data?.tools || [];

  return Array.isArray(tools) ? tools : Object.values(tools);
}

export async function getSitemapEntries(params = {}) {
  const data = await fetchSeoJson(ENDPOINTS.SEO_SITEMAP, {
    types: process.env.NEXT_PUBLIC_SITEMAP_TYPES || DEFAULT_SITEMAP_TYPES,
    // Separate the cache from older sitemap responses containing leaf-only URLs.
    path_version: 2,
    ...params,
  });

  return (data?.entries || []).map((entry) => ({
    ...entry,
    loc: normalizePublicUrl(entry.loc),
  }));
}

export async function getRobotsTxt(params = {}) {
  const baseUrl = normalizePublicUrl(params.base_url || params.baseUrl || getFrontendBaseUrl());
  const response = await fetch(toUrl(ENDPOINTS.SEO_ROBOTS_TXT, params), {
    headers: {
      Accept: "text/plain",
      "X-Frontend-Base-Url": baseUrl,
    },
    next: { revalidate: DEFAULT_REVALIDATE },
  });

  if (!response.ok) {
    throw new Error(`Robots API request failed: ${response.status}`);
  }

  return normalizeRobotsTxt(await response.text(), baseUrl);
}

export function fallbackRobotsTxt() {
  return [
    "User-agent: *",
    "Allow: /",
    `Sitemap: ${getFrontendBaseUrl()}/sitemap.xml`,
    "",
  ].join("\n");
}

function normalizeRobotsTxt(content, baseUrl = getFrontendBaseUrl()) {
  const sitemap = `Sitemap: ${trimSlash(baseUrl)}/sitemap.xml`;
  const lines = String(content || "")
    .split(/\r?\n/)
    .filter((line) => !/^sitemap:/i.test(line.trim()));

  return `${lines.join("\n").trim()}\n${sitemap}\n`;
}

function normalizeMetadataUrls(metadata = {}) {
  if (!metadata || typeof metadata !== "object") return metadata;

  return removeEmpty({
    ...metadata,
    alternates: metadata.alternates
      ? {
          ...metadata.alternates,
          canonical: normalizePublicUrl(metadata.alternates.canonical),
        }
      : metadata.alternates,
    openGraph: metadata.openGraph
      ? {
          ...metadata.openGraph,
          url: normalizePublicUrl(metadata.openGraph.url),
        }
      : metadata.openGraph,
  }) || {};
}
