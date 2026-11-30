import { parseProductFilters, productFilterApiParams } from "@/lib/utils/product-filters";
import CategoryPageContent from "@/app/[...slug]/CategoryPageContent";
import { getFilteredProducts } from "@/lib/api/global.service";
import { getSeoMetadata } from "@/lib/api/seo.service";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
export const revalidate = 3600;
export const dynamicParams = true;

export async function generateMetadata({ params }) {
  const { id } = await params;

  return getSeoMetadata(
    { type: "brand", id },
    {
      title: "Brand Products",
      description: "Shop products from this brand at {{company}}.",
    }
  );
}

export default async function BrandProductsPage({ params, searchParams }) {
  const { id } = await params;
  const resolvedSearchParams = await searchParams;
  const initialFilters = productFilterApiParams(parseProductFilters(resolvedSearchParams), {}, { context_brand_id: id });

  let initialData;

  try {
    initialData = await getFilteredProducts(initialFilters);
  } catch (error) {
    console.error("Brand products page error:", error);
    notFound();
  }

  if (!initialData) notFound();

  return (
    <CategoryPageContent
      initialData={initialData}
      initialFilters={initialFilters}
      fixedFilters={{ context_brand_id: id }}
      levels={{
        category_slug: null,
        sub_category_slug: null,
        sub_sub_category_slug: null,
      }}
    />
  );
}
