// app/[...slug]/page.js
import CategoryPageContent from "./CategoryPageContent";
import { getFilteredProducts, getNavCategories } from "@/lib/api/global.service";
import { getSeoMetadata } from "@/lib/api/seo.service";
import { findCategoryBySlugPath, getCategorySeoSummary } from "@/lib/utils/category-seo";
import { notFound } from 'next/navigation';

// ISR configuration
export const dynamic = 'force-static';
export const revalidate = 3600; // Revalidate every hour
export const dynamicParams = true;

// Generate metadata
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const seoSlug = slug?.[slug.length - 1] || slug?.[0] || "";
  const levels = {
    category_slug: slug?.[0] || null,
    sub_category_slug: slug?.[1] || null,
    sub_sub_category_slug: slug?.[2] || null,
  };
  
  try {
    const categories = await getNavCategories();
    const category = findCategoryBySlugPath(categories, levels);
    
    if (category) {
      const description = getCategorySeoSummary(category);

      return getSeoMetadata({
        type: "category",
        slug: seoSlug,
        id: category.id,
      }, {
        title: category.meta_title || `${category.name} | Products`,
        description: description || `Shop ${category.name} products at best prices`,
      });
    }
    
    return getSeoMetadata({
      type: "category",
      slug: seoSlug,
    }, {
      title: 'Products',
      description: 'Shop our collection of products',
    });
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

  let initialData;
  let navCategories = [];
  
  try {
    // Prefetch initial product data with ISR
    [initialData, navCategories] = await Promise.all([
      getFilteredProducts(initialFilters),
      getNavCategories().catch(() => []),
    ]);
  } catch (error) {
    console.error('Category page error:', error);
    notFound();
  }

  if (!initialData) {
    notFound();
  }

  // Direct render - no Suspense wrapper
  return (
    <CategoryPageContent 
      initialData={initialData}
      initialFilters={initialFilters}
      levels={levels}
      selectedCategory={findCategoryBySlugPath(navCategories, levels)}
    />
  );
}
