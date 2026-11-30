import { getFrontendBaseUrl } from "@/lib/api/seo.service";

const DEFAULT_CURRENCY = "BDT";

function stripHtml(value = "") {
  return String(value)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function compactObject(value) {
  if (Array.isArray(value)) {
    const items = value.map(compactObject).filter((item) => item !== undefined);
    return items.length ? items : undefined;
  }

  if (value && typeof value === "object") {
    const entries = Object.entries(value)
      .map(([key, item]) => [key, compactObject(item)])
      .filter(([, item]) => item !== undefined);

    return entries.length ? Object.fromEntries(entries) : undefined;
  }

  if (value === undefined || value === null || value === "") return undefined;
  return value;
}

function enabledFlag(value) {
  return value === true || value === 1 || value === "1";
}

function dateOnly(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10);
}

function publicUrl(path, baseUrl) {
  try {
    return new URL(path, `${baseUrl.replace(/\/+$/, "")}/`).toString();
  } catch {
    return path;
  }
}

function imageUrls(product) {
  const candidates = [
    product?.thumbnail_full_url?.path,
    ...(Array.isArray(product?.variation)
      ? product.variation.map((variation) => variation?.image_full_url?.path)
      : []),
    ...(Array.isArray(product?.images_full_url)
      ? product.images_full_url.map((image) => image?.path)
      : []),
    product?.meta_image_full_url?.path,
  ];

  return [...new Set(candidates.filter(Boolean))];
}

function discountedPrice(product) {
  const unitPrice = Number(product?.unit_price);
  const discount = Number(product?.discount) || 0;

  if (!Number.isFinite(unitPrice)) return undefined;

  if (product?.discount_type === "percent") {
    return Math.max(0, unitPrice - Math.round((unitPrice * discount) / 100));
  }

  if (product?.discount_type === "flat") {
    return Math.max(0, unitPrice - discount);
  }

  return Math.max(0, unitPrice);
}

function availabilityUrl(product) {
  const explicitlyOutOfStock =
    enabledFlag(product?.force_stock_out) ||
    enabledFlag(product?.is_stock_out) ||
    product?.stock_status === "out_of_stock";
  const canOversell = enabledFlag(product?.allow_overselling);
  const hasStock = Number(product?.current_stock) > 0;
  const active = Number(product?.status) !== 0;

  return active && !explicitlyOutOfStock && (hasStock || canOversell)
    ? "https://schema.org/InStock"
    : "https://schema.org/OutOfStock";
}

function productReviews(product) {
  if (!Array.isArray(product?.reviews)) return undefined;

  const reviews = product.reviews
    .filter((review) => Number(review?.rating) > 0)
    .slice(0, 10)
    .map((review) => ({
      "@type": "Review",
      author: {
        "@type": "Person",
        name: review?.customer?.name || review?.user?.name || "Verified customer",
      },
      datePublished: review?.created_at ? dateOnly(review.created_at) : undefined,
      reviewBody: stripHtml(review?.comment || "") || undefined,
      reviewRating: {
        "@type": "Rating",
        ratingValue: Number(review.rating),
        bestRating: 5,
        worstRating: 1,
      },
    }));

  return reviews.length ? reviews : undefined;
}

function categoryTrail(product, baseUrl) {
  const categories = [
    product?.category,
    product?.sub_category,
    product?.sub_sub_category,
  ].filter((category) => category?.name && category?.slug);
  const slugPath = [];

  return categories.map((category) => {
    slugPath.push(category.slug);
    return {
      name: category.name,
      url: publicUrl(`/categories/${slugPath.join("/")}`, baseUrl),
    };
  });
}

export function buildProductStructuredData(product, options = {}) {
  const baseUrl = options.baseUrl || getFrontendBaseUrl();
  const productUrl = publicUrl(`/product/${product.slug}`, baseUrl);
  const price = discountedPrice(product);
  const averageRating = Number(product?.average_review);
  const reviewCount = Number(product?.reviews_count);
  const categories = categoryTrail(product, baseUrl);
  const description = stripHtml(
    product?.meta_description || product?.short_details || product?.details || ""
  );

  const breadcrumbItems = [
    { name: "Home", url: publicUrl("/", baseUrl) },
    ...categories,
    { name: product.name, url: productUrl },
  ];

  return compactObject({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "@id": `${productUrl}#breadcrumb`,
        itemListElement: breadcrumbItems.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          item: item.url,
        })),
      },
      {
        "@type": "Product",
        "@id": `${productUrl}#product`,
        url: productUrl,
        name: product.name,
        description: description || undefined,
        image: imageUrls(product),
        sku: product?.code || undefined,
        category: categories.map((category) => category.name).join(" > ") || undefined,
        brand: product?.brand?.name
          ? { "@type": "Brand", name: product.brand.name }
          : undefined,
        offers: Number.isFinite(price)
          ? {
              "@type": "Offer",
              url: productUrl,
              priceCurrency: options.currency || DEFAULT_CURRENCY,
              price: price.toFixed(2),
              availability: availabilityUrl(product),
              itemCondition: "https://schema.org/NewCondition",
              seller: {
                "@type": "Organization",
                name: options.companyName || "Online Store",
                url: baseUrl,
              },
            }
          : undefined,
        aggregateRating:
          averageRating > 0 && reviewCount > 0
            ? {
                "@type": "AggregateRating",
                ratingValue: averageRating,
                reviewCount,
                bestRating: 5,
                worstRating: 1,
              }
            : undefined,
        review: productReviews(product),
      },
    ],
  });
}

export function serializeStructuredData(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
