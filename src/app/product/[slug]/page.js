// app/product/[slug]/page.js
import ProductDetails from "./ProductDetails";
import { getProductDetails, getGlobalConfig } from "@/lib/api/global.service";
import { getFrontendBaseUrl, getSeoMetadata } from "@/lib/api/seo.service";
import {
  buildProductStructuredData,
  serializeStructuredData,
} from "@/lib/seo/structured-data";
import { companyName } from "@/lib/seo/company-metadata";
import { notFound } from 'next/navigation';

// ISR configuration - Next.js 15+
export const dynamic = 'force-static';
export const revalidate = 3600; // Revalidate every hour
export const dynamicParams = true; // Allow dynamic params

// Generate metadata with cached data
export async function generateMetadata({ params }) {
  const { slug } = await params;
  
  try {
    const product = await getProductDetails(slug);
    const config = await getGlobalConfig();
    const company = companyName(config);

    const image = product.thumbnail_full_url?.path ||
      product.images_full_url?.[0]?.path;

    return getSeoMetadata({
      type: "product",
      slug,
      id: product.id,
    }, {
      title: `${product.name} | ${company}`,
      description: product.short_details?.replace(/<[^>]+>/g, "").slice(0, 160),
      openGraph: {
        type: "website",
        title: product.name,
        description: product.short_details,
        images: image ? [{ url: image }] : [],
      },
      twitter: {
        card: "summary_large_image",
      },
    });
  } catch (error) {
    console.error('Metadata generation error:', error);
    return {
      title: 'Product Not Found',
      description: 'The requested product could not be found.',
    };
  }
}

// Main product page component with ISR - NO Suspense, direct render
export default async function ProductPage({ params }) {
  const { slug } = await params;
  let productData;
  let configData;
  
  try {
    // Prefetch product data with ISR
    productData = await getProductDetails(slug);
    
    if (!productData || !productData.id) {
      notFound();
    }
    
    // Prefetch global config
    configData = await getGlobalConfig();
  } catch (error) {
    console.error('Product page error:', error);
    notFound();
  }

  const structuredData = buildProductStructuredData(productData, {
    baseUrl: getFrontendBaseUrl(),
    companyName: companyName(configData),
    currency:
      configData?.currency_code ||
      configData?.system_default_currency_code ||
      "BDT",
  });

  // Direct render - no Suspense wrapper
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeStructuredData(structuredData),
        }}
      />
      <ProductDetails
        initialProduct={productData}
        initialConfig={configData}
        slug={slug}
      />
    </>
  );
}

// Generate static params for popular products
export async function generateStaticParams() {
  // Optional: Pre-render popular products
  return [];
}
