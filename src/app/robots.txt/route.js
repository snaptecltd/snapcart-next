import { fallbackRobotsTxt, getRobotsTxt } from "@/lib/api/seo.service";

export async function GET() {
  let content;

  try {
    content = await getRobotsTxt();
  } catch (error) {
    console.error("Failed to fetch robots.txt:", error);
    content = fallbackRobotsTxt();
  }

  return new Response(content, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
