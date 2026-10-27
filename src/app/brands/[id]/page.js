import CategoryPageContent from "@/app/[...slug]/CategoryPageContent";
import { getFilteredProducts } from "@/lib/api/global.service";
import { getSeoMetadata } from "@/lib/api/seo.service";
import { notFound } from "next/navigation";

export const dynamic = "force-static";
export const revalidate = 3600;
export const dynamicParams = true;

export async function generateMetadata({ params }) {
  const { id } = await params;

  return getSeoMetadata(
    { type: "brand", id },
    {
      title: "Brand Products",
      description: "Shop products from this brand at Dotcommerce.",
    }
  );
}

export default async function BrandProductsPage({ params, searchParams }) {
  const { id } = await params;
  const resolvedSearchParams = await searchParams;
  const initialFilters = {
    keyword: resolvedSearchParams?.q || "",
    brand_ids: id,
    offset: Number(resolvedSearchParams?.page || 1),
    limit: Number(resolvedSearchParams?.limit || 12),
    sort: resolvedSearchParams?.sort || "",
  };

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
      fixedFilters={{ brand_ids: id }}
      levels={{
        category_slug: null,
        sub_category_slug: null,
        sub_sub_category_slug: null,
      }}
    />
  );
}
