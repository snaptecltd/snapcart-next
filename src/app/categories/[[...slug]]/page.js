import { parseProductFilters, productFilterApiParams } from "@/lib/utils/product-filters";
import CategoryPageContent from "@/app/[...slug]/CategoryPageContent";
import { getFilteredProducts, getNavCategories } from "@/lib/api/global.service";
import { getSeoMetadata } from "@/lib/api/seo.service";
import { findCategoryBySlugPath, getCategorySeoSummary } from "@/lib/utils/category-seo";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
export const revalidate = 3600;
export const dynamicParams = true;

function buildFilters(slug = [], searchParams = {}) {
  const levels = {
    category_slug: slug?.[0] || null,
    sub_category_slug: slug?.[1] || null,
    sub_sub_category_slug: slug?.[2] || null,
  };

  return {
    initialFilters: productFilterApiParams(parseProductFilters(searchParams), levels),
    levels,
  };
}

export async function generateMetadata({ params }) {
  const { slug = [] } = await params;
  const seoSlug = slug?.[slug.length - 1];
  const levels = {
    category_slug: slug?.[0] || null,
    sub_category_slug: slug?.[1] || null,
    sub_sub_category_slug: slug?.[2] || null,
  };

  if (!seoSlug) {
    return getSeoMetadata(
      { type: "page", page: "categories" },
      {
        title: "Categories",
        description: "Browse {{company}} products by category.",
      }
    );
  }

  try {
    const categories = await getNavCategories();
    const category = findCategoryBySlugPath(categories, levels);

    if (category) {
      const description = getCategorySeoSummary(category);

      return getSeoMetadata(
        { type: "category", slug: seoSlug, id: category.id },
        {
          title: category.meta_title || `${category.name} | Products`,
          description: description || "Shop category products at best prices.",
        }
      );
    }
  } catch (error) {
    console.error("Category metadata error:", error);
  }

  return getSeoMetadata(
    { type: "category", slug: seoSlug },
    {
      title: "Category Products",
      description: "Shop category products at best prices.",
    }
  );
}

export default async function CategoriesPage({ params, searchParams }) {
  const { slug = [] } = await params;
  const resolvedSearchParams = await searchParams;
  const { initialFilters, levels } = buildFilters(slug, resolvedSearchParams);

  let initialData;
  let navCategories = [];

  try {
    [initialData, navCategories] = await Promise.all([
      getFilteredProducts(initialFilters),
      getNavCategories().catch(() => []),
    ]);
  } catch (error) {
    console.error("Categories page error:", error);
    notFound();
  }

  if (!initialData) notFound();

  return (
    <CategoryPageContent
      initialData={initialData}
      initialFilters={initialFilters}
      levels={levels}
      selectedCategory={findCategoryBySlugPath(navCategories, levels)}
    />
  );
}
