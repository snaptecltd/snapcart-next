// src/app/home/partials/BrandsWrapper.js
import { getBrands } from "@/lib/api/global.service";
import { toProductCardList } from "@/lib/utils/product-card-data";
import Brands from "./Brands";

export default async function BrandsWrapper() {
  try {
    const data = await getBrands();
    const brands = (data?.brands ?? []).map((brand) => ({
      id: brand.id,
      name: brand.name,
      slug: brand.slug,
      image_full_url: brand.image_full_url?.path
        ? { path: brand.image_full_url.path }
        : brand.image_full_url,
      brand_products: toProductCardList(brand.brand_products || []),
    }));
    
    // Only render if brands exist
    if (brands.length === 0) {
      return null;
    }
    
    return <Brands initialBrands={brands} />;
  } catch (error) {
    console.error("BrandsWrapper error:", error);
    return null;
  }
}
