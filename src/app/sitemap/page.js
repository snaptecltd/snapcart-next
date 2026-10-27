import { getFrontendBaseUrl, getSeoMetadata, getSitemapEntries } from "@/lib/api/seo.service";
import HtmlSitemapContent from "./HtmlSitemapContent";

export const dynamic = "force-static";
export const revalidate = 3600;

const CORE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "All Products" },
  { href: "/categories", label: "All Categories" },
  { href: "/brands", label: "All Brands" },
  { href: "/offers", label: "Offers" },
  { href: "/discounted-products", label: "Discounted Products" },
  { href: "/order/preorder", label: "Pre-order" },
  { href: "/compare", label: "Compare Products" },
  { href: "/store-location", label: "Store Locations" },
  { href: "/order/tracking", label: "Track an Order" },
  { href: "/page/contact-us", label: "Contact Us" },
  { href: "/page/faq", label: "Frequently Asked Questions" },
  { href: "/sitemap.xml", label: "XML Sitemap" },
];

const SECTION_DETAILS = {
  category: {
    key: "categories",
    title: "Categories",
    description: "Browse every product category and collection.",
    defaultOpen: true,
  },
  brand: {
    key: "brands",
    title: "Brands",
    description: "Explore products from all available brands.",
    defaultOpen: true,
  },
  business_page: {
    key: "information",
    title: "Information Pages",
    description: "Company information, policies and customer resources.",
    defaultOpen: true,
  },
  product: {
    key: "products",
    title: "Products",
    description: "Direct links to every product details page.",
    defaultOpen: false,
  },
};

function humanize(value = "") {
  return String(value)
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase())
    .trim();
}

function itemLabel(entry) {
  if (entry?.name || entry?.title) return entry.name || entry.title;
  if (entry?.type === "brand") return `Brand #${entry.id}`;

  let slug = entry?.slug || String(entry?.path || "").split("/").filter(Boolean).pop() || "Page";

  if (entry?.type === "product") {
    slug = slug.replace(/-[A-Za-z0-9]{6}$/, "");
  }

  return humanize(slug);
}

function internalPath(entry) {
  if (entry?.path?.startsWith("/")) return entry.path;

  try {
    const url = new URL(entry?.loc);
    return `${url.pathname}${url.search}`;
  } catch {
    return "/";
  }
}

function buildSections(entries) {
  const sectionMap = new Map(
    Object.values(SECTION_DETAILS).map((section) => [section.key, { ...section, items: [] }])
  );

  entries.forEach((entry) => {
    const details = SECTION_DETAILS[entry?.type];
    if (!details) return;

    sectionMap.get(details.key).items.push({
      href: internalPath(entry),
      label: itemLabel(entry),
    });
  });

  return [...sectionMap.values()].map((section) => ({
    ...section,
    items: [...new Map(section.items.map((item) => [item.href, item])).values()].sort(
      (first, second) => first.label.localeCompare(second.label, "en", { numeric: true })
    ),
  }));
}

export async function generateMetadata() {
  const baseUrl = getFrontendBaseUrl();

  return getSeoMetadata(
    { type: "page", page: "html-sitemap" },
    {
      title: "HTML Sitemap",
      description:
        "Browse all products, categories, brands and information pages from one organized sitemap.",
      alternates: { canonical: `${baseUrl}/sitemap` },
      robots: { index: true, follow: true },
      openGraph: {
        type: "website",
        title: "HTML Sitemap",
        description: "Find every important page on our website in one place.",
        url: `${baseUrl}/sitemap`,
      },
    }
  );
}

export default async function HtmlSitemapPage() {
  let entries = [];

  try {
    entries = await getSitemapEntries();
  } catch (error) {
    console.error("Failed to load dynamic HTML sitemap links:", error);
  }

  return <HtmlSitemapContent coreLinks={CORE_LINKS} sections={buildSections(entries)} />;
}
