import { getGlobalConfig } from "@/lib/api/global.service";
import { getSeoMetadata } from "@/lib/api/seo.service";

// Cache config to avoid multiple calls
let configCache = null;
let configPromise = null;

function normalizeOpenGraphType(type) {
  return type === "product" ? "website" : type;
}

async function getConfig() {
  if (configCache) return configCache;
  if (configPromise) return configPromise;
  
  configPromise = getGlobalConfig();
  configCache = await configPromise;
  configPromise = null;
  
  return configCache;
}

/**
 * Base metadata generator - automatically fetches company name
 */
export async function generateMetadata(options = {}) {
  const config = await getConfig();
  const company = config?.company_name || "Dotcommerce";
  
  const {
    title,
    description,
    appendCompany = true,
    images,
    ogType = "website",
    ogTitle,
    ogDescription,
    ogImages,
    twitterCard = "summary_large_image",
    noIndex = false,
    useSeoApi = true,
    seoType = "page",
    seoPage,
    page,
    pageName,
    path,
    slug,
    id,
    ...rest
  } = options;

  // Process title
  const fullTitle = title ?
    (!appendCompany || title.includes(company) ? title : `${title} | ${company}`) :
    company;

  // Process description
  const defaultDescription = `Welcome to ${company}, your one-stop shop for all your needs.`;
  const metaDescription = description || defaultDescription;

  // Process images
  const metaImages = images || ogImages || [];
  const formattedImages = metaImages.map(img => 
    typeof img === 'string' ? { url: img } : img
  );

  const metadata = {
    title: fullTitle,
    description: metaDescription,
    openGraph: {
      type: normalizeOpenGraphType(ogType),
      title: ogTitle || fullTitle,
      description: ogDescription || metaDescription,
      images: formattedImages,
      siteName: company,
    },
    twitter: {
      card: twitterCard,
      title: ogTitle || fullTitle,
      description: ogDescription || metaDescription,
      images: formattedImages,
    },
    alternates: {
      canonical: options.canonical,
    },
  };

  if (noIndex) {
    metadata.robots = {
      index: false,
      follow: false,
      googleBot: {
        index: false,
        follow: false,
      },
    };
  }

  const fallbackMetadata = { ...metadata, ...rest };

  if (!useSeoApi) {
    return fallbackMetadata;
  }

  return getSeoMetadata(
    {
      type: seoType,
      page: seoPage || page || pageName,
      page_name: pageName,
      path,
      slug,
      id,
    },
    fallbackMetadata
  );
}

/**
 * Generate metadata for product pages
 */
export async function generateProductMetadata(product, options = {}) {
  const image = product.thumbnail_full_url?.path || 
                product.images_full_url?.[0]?.path ||
                options.image;
  
  const cleanDescription = product.short_details?.replace(/<[^>]+>/g, "").slice(0, 160) || 
                          options.description;

  return generateMetadata({
    title: product.name,
    description: cleanDescription,
    images: image ? [image] : [],
    ogType: "product",
    seoType: "product",
    slug: product.slug,
    id: product.id,
    ...options,
  });
}

/**
 * Generate metadata for category pages
 */
export async function generateCategoryMetadata(category, options = {}) {
  const image = category.image_full_url?.path || options.image;
  const description = category.meta_description?.replace(/<[^>]+>/g, "").slice(0, 160) ||
                     category.description?.replace(/<[^>]+>/g, "").slice(0, 160) ||
                     `Browse ${category.name} products`;

  return generateMetadata({
    title: category.meta_title || category.name,
    description: description,
    images: image ? [image] : [],
    ogType: "website",
    seoType: "category",
    slug: category.slug,
    id: category.id,
    ...options,
  });
}

/**
 * Generate metadata for blog/pages
 */
export async function generatePageMetadata(page, options = {}) {
  const image = page.banner_full_url?.path ||
                page.featured_image?.full_url ||
                options.image;
  const cleanDescription = page.meta_description ||
                          page.excerpt?.replace(/<[^>]+>/g, "").slice(0, 160) ||
                          page.description?.replace(/<[^>]+>/g, "").slice(0, 160) ||
                          options.description;

  return generateMetadata({
    title: page.meta_title || page.title,
    description: cleanDescription,
    images: image ? [image] : [],
    ogType: "article",
    seoType: "business_page",
    slug: page.slug,
    id: page.id,
    appendCompany: !page.meta_title,
    ...options,
  });
}

/**
 * Generate metadata for store locations
 */
export async function generateStoreMetadata(options = {}) {
  return generateMetadata({
    title: "Store Locations",
    description: "Find our store locations and visit us today!",
    seoPage: "store-location",
    ...options,
  });
}

/**
 * Generate metadata for contact page
 */
export async function generateContactMetadata(options = {}) {
    
  return generateMetadata({
    title: "Contact Us",
    description: "Get in touch with us for any queries or support",
    seoPage: "contact-us",
    ...options,
  });
}

/**
 * Generate metadata for about page
 */
export async function generateAboutMetadata(options = {}) {
  return generateMetadata({
    title: "About Us",
    description: "Learn more about our company and journey",
    seoType: "business_page",
    slug: "about-us",
    ...options,
  });
}

/**
 * Generate metadata for preorder page
 */
export async function generatePreOrderMetaData(options = {}) {
  return generateMetadata({
    title: "Preorder - Dotcommerce",
    description: "Preorder your favorite products on Dotcommerce and be the first to receive them when they launch.",
    seoPage: "preorder",
    ...options,
  });
}

/**
 * Generate metadata for pages dynamically based on slug
 */
export async function generateDynamicPageMetadata(slug, options = {}) {
  const config = await getConfig();
  const company = config?.company_name || "Dotcommerce";
    return generateMetadata({
        title: `${slug.replace(/-/g, ' ')} | ${company}`,
        description: `Learn more about ${slug.replace(/-/g, ' ')} at ${company}.`,
        seoType: "business_page",
        slug,
        ...options,
    });
}

/**
 * Meta data generator for FAQ page
 */
export async function generateFAQMetadata(options = {}) {
  const config = await getConfig();
  const company = config?.company_name || "Dotcommerce";
    return generateMetadata({
        title: `FAQ - ${company}`,
        description: `Find answers to frequently asked questions about our products, services, and policies at ${company}.`,
        seoPage: "faq",
        ...options,
    });
}

/**
 * Meta data generator for Cart page
 */
export async function generateCartMetadata(options = {}) {
    const config = await getConfig();
    const company = config?.company_name || "Dotcommerce";
    return generateMetadata({
        title: `Your Cart`,
        description: `Review the items in your cart and proceed to checkout at ${company}.`,
        seoPage: "cart",
        ...options,
    });
}

/**
 * Meta data generator for Checkout page
 */
export async function generateCheckoutMetadata(options = {}) {
    const config = await getConfig();
    const company = config?.company_name || "Dotcommerce";
    return generateMetadata({
        title: `Checkout`,
        description: `Complete your purchase and checkout securely at ${company}.`,
        seoPage: "checkout",
        ...options,
    });
}

/**
 * Meta data generator for Login page
 */
export async function generateLoginMetadata(options = {}) {
    const config = await getConfig();
    const company = config?.company_name || "Dotcommerce";
    return generateMetadata({
        title: `Login`,
        description: `Access your account and manage your orders at ${company}.`,
        seoPage: "login",
        ...options,
    });
}

/**
 * meta data generator for Register page
 */
export async function generateRegisterMetadata(options = {}) {
    const config = await getConfig();
    const company = config?.company_name || "Dotcommerce";
    return generateMetadata({
        title: `Register`,
        description: `Create an account to enjoy personalized shopping experience at ${company}.`,
        seoPage: "register",
        ...options,
    });
}
