import { parseProductFilters, productFilterApiParams } from "@/lib/utils/product-filters";
import CategoryPageContent from "@/app/[...slug]/CategoryPageContent";
import { getFilteredProducts } from "@/lib/api/global.service";
import { getSeoMetadata } from "@/lib/api/seo.service";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
export const revalidate = 3600;

export async function generateMetadata() {
  return getSeoMetadata(
    { type: "page", page: "products" },
    {
      title: "Products",
      description: "Shop all {{company}} products.",
    }
  );
}

export default async function ProductsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const initialFilters = productFilterApiParams(parseProductFilters(resolvedSearchParams), {});

  let initialData;

  try {
    initialData = await getFilteredProducts(initialFilters);
  } catch (error) {
    console.error("Products page error:", error);
    notFound();
  }

  if (!initialData) notFound();

  return (
    <CategoryPageContent
      initialData={initialData}
      initialFilters={initialFilters}
      levels={{
        category_slug: null,
        sub_category_slug: null,
        sub_sub_category_slug: null,
      }}
    />
  );
}
