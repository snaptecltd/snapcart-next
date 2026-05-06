import { buildSitemapXml } from "@/app/sitemap/route";
import { getSitemapEntries } from "@/lib/api/seo.service";

export async function GET() {
  try {
    const entries = await getSitemapEntries();
    console.log(entries);
    return new Response(buildSitemapXml(entries), {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    console.error("Failed to generate sitemap.xml:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
