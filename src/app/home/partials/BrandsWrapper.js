// src/app/home/partials/BrandsWrapper.js
import { getBrands } from "@/lib/api/global.service";
import Brands from "./Brands";

export default async function BrandsWrapper() {
  try {
    const data = await getBrands();
    const brands = data?.brands ?? [];
    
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