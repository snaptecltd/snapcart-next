import { getSitemapEntries } from "@/lib/api/seo.service";

export async function GET() {
  try {
    const entries = await getSitemapEntries();
    const xml = buildSitemapXml(entries);

    return new Response(xml, {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    console.error("Failed to generate sitemap:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export function buildSitemapXml(entries) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .filter((entry) => entry?.loc)
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    ${entry.lastmod ? `<lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ""}
    ${entry.changefreq ? `<changefreq>${escapeXml(entry.changefreq)}</changefreq>` : ""}
    ${entry.priority ? `<priority>${escapeXml(String(entry.priority))}</priority>` : ""}
  </url>`
  )
  .join("\n")}
</urlset>`;
}

export function escapeXml(unsafe) {
  return String(unsafe).replace(/[<>&'"]/g, function (c) {
    switch (c) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case "'":
        return "&apos;";
      case '"':
        return "&quot;";
      default:
        return c;
    }
  });
}
