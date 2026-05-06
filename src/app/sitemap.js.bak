import { getFrontendBaseUrl, getSitemapEntries } from "@/lib/api/seo.service";

function toSitemapEntry(entry) {
  return {
    url: entry.loc,
    lastModified: entry.lastmod ? new Date(entry.lastmod) : new Date(),
    changeFrequency: entry.changefreq,
    priority: entry.priority,
  };
}

export default async function sitemap() {
  try {
    const entries = await getSitemapEntries();
    return entries.filter((entry) => entry?.loc).map(toSitemapEntry);
  } catch (error) {
    console.error("Failed to fetch sitemap entries:", error);

    return [
      {
        url: getFrontendBaseUrl(),
        lastModified: new Date(),
        changeFrequency: "daily",
        priority: 1,
      },
    ];
  }
}
