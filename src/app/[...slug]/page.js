import { notFound } from 'next/navigation';
import CategoryPageContent from './CategoryPageContent';
import { getFilteredProducts, getCategoryTree } from '@/lib/api/global.service';
import { getSeoMetadata } from '@/lib/api/seo.service';
import { findCategoryBySlugPath, getCategorySeoSummary } from '@/lib/utils/category-seo';
import { parseProductFilters, productFilterApiParams } from '@/lib/utils/product-filters';

export const dynamic = 'force-dynamic';

async function resolveCategory(params) {
  const { slug = [] } = await params;
  if (!slug.length || slug.length > 3) notFound();
  const levels = {
    category_slug: slug[0],
    sub_category_slug: slug[1] || null,
    sub_sub_category_slug: slug[2] || null,
  };
  const category = findCategoryBySlugPath(await getCategoryTree(), levels);
  if (!category) notFound();
  return { category, levels };
}

export async function generateMetadata({ params }) {
  const { category, levels } = await resolveCategory(params);
  return getSeoMetadata({ type: 'category', slug: category.slug, id: category.id }, {
    alternates: { canonical: '/' + [levels.category_slug, levels.sub_category_slug, levels.sub_sub_category_slug].filter(Boolean).map(encodeURIComponent).join('/') },
    title: category.meta_title || `${category.name} | Products`,
    description: getCategorySeoSummary(category) || `Shop ${category.name} products at best prices`,
  });
}

export default async function CategoryPage({ params, searchParams }) {
  // Unknown paths must never become an indexable all-products listing.
  // Upstream API failures remain server errors, rather than false 404s.
  const { category, levels } = await resolveCategory(params);
  const initialFilters = productFilterApiParams(parseProductFilters(await searchParams), levels);
  const initialData = await getFilteredProducts(initialFilters);
  return <CategoryPageContent initialData={initialData} initialFilters={initialFilters}
    levels={levels} selectedCategory={category} />;
}
