import { NextResponse } from "next/server";

export function proxy(request) {
  const { nextUrl } = request;
  const forwardedHost = request.headers.get("x-forwarded-host");
  const hostHeader = forwardedHost || request.headers.get("host") || nextUrl.host;
  const { hostname, port } = parseHost(hostHeader);

  const url = nextUrl.clone();
  let redirect = false;
  // Normalize route prefixes only; slugs can be case-sensitive.
  const segments = url.pathname.split('/');
  const prefix = segments[1]?.toLowerCase();
  if (['business-page', 'page'].includes(prefix) && /^html-sitemap\/?$/i.test(segments.slice(2).join('/'))) {
    url.pathname = '/sitemap';
    redirect = true;
  }
  else if (['business-page', 'page', 'categories'].includes(prefix) && segments[1] !== prefix) {
    segments[1] = prefix;
    url.pathname = segments.join('/');
    redirect = true;
  }
  // Existing footer and offer links use this legacy listing alias.
  if (url.pathname === '/category') {
    url.pathname = '/products';
    redirect = true;
  }
  if (shouldUseWww(hostname)) {
    url.hostname = `www.${hostname}`;
    url.port = port;
    redirect = true;
  }
  if (!redirect) return NextResponse.next();

  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    url.protocol = `${forwardedProto}:`;
  }

  return NextResponse.redirect(url, 308);
}

function parseHost(hostHeader) {
  const host = String(hostHeader || "").toLowerCase();
  const [hostname, port = ""] = host.split(":");

  return { hostname, port };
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

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
