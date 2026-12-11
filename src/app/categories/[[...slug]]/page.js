import { notFound, permanentRedirect } from 'next/navigation';
import CategoryPageContent from '@/app/[...slug]/CategoryPageContent';
import { getFilteredProducts, getCategoryTree } from '@/lib/api/global.service';
import { getSeoMetadata } from '@/lib/api/seo.service';
import { resolveLegacyCategoryPath, withSearchParams } from '@/lib/utils/category-seo';
import { parseProductFilters, productFilterApiParams } from '@/lib/utils/product-filters';

export const dynamic = 'force-dynamic';

async function redirectLegacyCategory(params, searchParams) {
  const { slug = [] } = await params;
  if (!slug.length) return;
  const path = resolveLegacyCategoryPath(await getCategoryTree(), slug);
  if (!path) notFound();
  permanentRedirect(withSearchParams(path, await searchParams));
}

export async function generateMetadata({ params, searchParams }) {
  await redirectLegacyCategory(params, searchParams);
  return getSeoMetadata({ type: 'page', page: 'categories' }, {
    title: 'Categories', description: 'Browse {{company}} products by category.',
  });
}

export default async function CategoriesPage({ params, searchParams }) {
  await redirectLegacyCategory(params, searchParams);
  const initialFilters = productFilterApiParams(parseProductFilters(await searchParams));
  const initialData = await getFilteredProducts(initialFilters);
  return <CategoryPageContent initialData={initialData} initialFilters={initialFilters} levels={{}} />;
}
