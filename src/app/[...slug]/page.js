// app/[...slug]/page.js
import CategoryPageContent from "./CategoryPageContent";
import { getFilteredProducts } from "@/lib/api/global.service";
import { notFound } from 'next/navigation';

// ISR configuration
export const dynamic = 'force-static';
export const revalidate = 3600; // Revalidate every hour
export const dynamicParams = true;

// Generate metadata
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const categorySlug = slug?.[0] || '';
  
  try {
    const result = await getFilteredProducts({
      category_slug: categorySlug,
      limit: 1
    });
    
    const category = result?.category || null;
    
    if (category) {
      return {
        title: `${category.name} | Products`,
        description: `Shop ${category.name} products at best prices`,
      };
    }
    
    return {
      title: 'Products',
      description: 'Shop our collection of products',
    };
  } catch (error) {
    return {
      title: 'Products',
      description: 'Shop our collection of products',
    };
  }
}

// Main page component - NO Suspense, direct render
export default async function CategoryPage({ params, searchParams }) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  
  // Build initial filter state from URL
  const levels = {
    category_slug: slug?.[0] || null,
    sub_category_slug: slug?.[1] || null,
    sub_sub_category_slug: slug?.[2] || null,
  };
  
  // Parse search params
  const initialFilters = {
    q: resolvedSearchParams?.q || "",
    min_price: resolvedSearchParams?.min_price ? Number(resolvedSearchParams.min_price) : "",
    max_price: resolvedSearchParams?.max_price ? Number(resolvedSearchParams.max_price) : "",
    brands: resolvedSearchParams?.brands ? resolvedSearchParams.brands.split(",") : [],
    colors: resolvedSearchParams?.colors ? resolvedSearchParams.colors.split(",") : [],
    page: Number(resolvedSearchParams?.page || 1),
    limit: Number(resolvedSearchParams?.limit || 12),
    sort: resolvedSearchParams?.sort || "",
    product_type: resolvedSearchParams?.product_type || "",
    offer_type: resolvedSearchParams?.offer_type || "",
    attrs: (() => {
      const raw = resolvedSearchParams?.attrs;
      if (!raw) return {};
      const out = {};
      raw.split(";").forEach((pair) => {
        const [k, vals] = pair.split(":");
        if (!k) return;
        out[k] = (vals || "").split("|").filter(Boolean);
      });
      return out;
    })(),
    ...levels,
  };
  
  try {
    // Prefetch initial product data with ISR
    const initialData = await getFilteredProducts(initialFilters);
    
    if (!initialData) {
      notFound();
    }
    
    // Direct render - no Suspense wrapper
    return (
      <CategoryPageContent 
        initialData={initialData}
        initialFilters={initialFilters}
        levels={levels}
      />
    );
  } catch (error) {
    console.error('Category page error:', error);
    notFound();
  }
}