// src/app/home/partials/FeaturedProductsWrapper.js
import { getFeaturedProducts } from "@/lib/api/global.service";
import FeaturedProducts from "./FeaturedProducts";

export default async function FeaturedProductsWrapper() {
  try {
    // শুধু featured products ISR থেকে fetch করবে
    const data = await getFeaturedProducts();
    const products = data?.products ?? [];
    
    const initialData = {
      featured: {
        products: products,
        hasData: products.length > 0
      }
    };
    
    return <FeaturedProducts initialData={initialData} />;
  } catch (error) {
    console.error("FeaturedProductsWrapper error:", error);
    return <FeaturedProducts initialData={{ featured: { products: [], hasData: false } }} />;
  }
}