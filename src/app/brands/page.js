import CategoryPageContent from "@/app/[...slug]/CategoryPageContent";
import { getFilteredProducts } from "@/lib/api/global.service";
import { getSeoMetadata } from "@/lib/api/seo.service";
import { notFound } from "next/navigation";

export const dynamic = "force-static";
export const revalidate = 3600;

export async function generateMetadata() {
  return getSeoMetadata(
    { type: "page", page: "brands" },
    {
      title: "Brands",
      description: "Browse Dotcommerce products by brand.",
    }
  );
}

export default async function BrandsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const initialFilters = {
    keyword: resolvedSearchParams?.q || "",
    offset: Number(resolvedSearchParams?.page || 1),
    limit: Number(resolvedSearchParams?.limit || 12),
    sort: resolvedSearchParams?.sort || "",
  };

  let initialData;

  try {
    initialData = await getFilteredProducts(initialFilters);
  } catch (error) {
    console.error("Brands page error:", error);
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
