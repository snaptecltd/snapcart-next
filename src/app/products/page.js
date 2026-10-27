import CategoryPageContent from "@/app/[...slug]/CategoryPageContent";
import { getFilteredProducts } from "@/lib/api/global.service";
import { getSeoMetadata } from "@/lib/api/seo.service";
import { notFound } from "next/navigation";

export const dynamic = "force-static";
export const revalidate = 3600;

export async function generateMetadata() {
  return getSeoMetadata(
    { type: "page", page: "products" },
    {
      title: "Products",
      description: "Shop all Dotcommerce products.",
    }
  );
}

export default async function ProductsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const initialFilters = {
    keyword: resolvedSearchParams?.q || "",
    min_price: resolvedSearchParams?.min_price ? Number(resolvedSearchParams.min_price) : "",
    max_price: resolvedSearchParams?.max_price ? Number(resolvedSearchParams.max_price) : "",
    brand_ids: resolvedSearchParams?.brands || "",
    colors: resolvedSearchParams?.colors || "",
    offset: Number(resolvedSearchParams?.page || 1),
    limit: Number(resolvedSearchParams?.limit || 12),
    sort: resolvedSearchParams?.sort || "",
    product_type: resolvedSearchParams?.product_type || "",
    offer_type: resolvedSearchParams?.offer_type || "",
  };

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
