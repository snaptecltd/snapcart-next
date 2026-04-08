// app/product/[slug]/page.js
import ProductDetails from "./ProductDetails";
import { getProductDetails, getGlobalConfig } from "@/lib/api/global.service";
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import ProductSkeleton from "@/components/ui/ProductSkeleton";

// ISR configuration - Next.js 15+
export const dynamic = 'force-static';
export const revalidate = 3600; // Revalidate every hour
export const dynamicParams = true; // Allow dynamic params

// Generate static paths for popular products (optional)
// export async function generateStaticParams() {
//   // You can fetch popular product slugs here
//   // For now, return empty array - will generate on-demand
//   return [];
// }

// Generate metadata with cached data
export async function generateMetadata({ params }) {
  const { slug } = await params;
  
  try {
    // Use ISR cached data for metadata
    const product = await getProductDetails(slug);
    const config = await getGlobalConfig();
    const company = config?.company_name || 'Snapcart';

    const image = product.thumbnail_full_url?.path ||
      product.images_full_url?.[0]?.path;

    return {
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
    };
  } catch (error) {
    console.error('Metadata generation error:', error);
    return {
      title: 'Product Not Found',
      description: 'The requested product could not be found.',
    };
  }
}

// Main product page component with ISR
export default async function ProductPage({ params }) {
  const { slug } = await params;
  
  try {
    // Prefetch product data with ISR
    const productData = await getProductDetails(slug);
    
    if (!productData || !productData.id) {
      notFound();
    }
    
    // Prefetch global config
    const configData = await getGlobalConfig();
    
    return (
      <Suspense fallback={<ProductSkeleton />}>
        <ProductDetails 
          initialProduct={productData}
          initialConfig={configData}
          slug={slug}
        />
      </Suspense>
    );
  } catch (error) {
    console.error('Product page error:', error);
    notFound();
  }
}

// Add revalidation endpoint for webhooks
export async function generateStaticParams() {
  // Optional: Pre-render popular products
  return [];
}