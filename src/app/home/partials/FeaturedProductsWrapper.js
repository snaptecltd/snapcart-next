// src/app/home/partials/FeaturedProductsWrapper.js
import {
  getBestSellingProducts,
  getFeaturedProducts,
  getTopRatedProducts,
} from "@/lib/api/global.service";
import { toProductCardList } from "@/lib/utils/product-card-data";
import FeaturedProducts from "./FeaturedProducts";

export default async function FeaturedProductsWrapper() {
  try {
    const [featuredData, bestSellingData, topRatedData] = await Promise.all([
      getFeaturedProducts(),
      getBestSellingProducts(),
      getTopRatedProducts(),
    ]);

    const featuredProducts = toProductCardList(featuredData?.products ?? []);
    const bestSellingProducts = toProductCardList(bestSellingData?.products ?? []);
    const topRatedProducts = toProductCardList(topRatedData?.products ?? []);

    return (
      <FeaturedProducts
        initialData={{
          featured: {
            products: featuredProducts,
            hasData: featuredProducts.length > 0,
          },
          best_selling: {
            products: bestSellingProducts,
            hasData: bestSellingProducts.length > 0,
          },
          top_rated: {
            products: topRatedProducts,
            hasData: topRatedProducts.length > 0,
          },
        }}
      />
    );
  } catch (error) {
    console.error("FeaturedProductsWrapper error:", error);
    return (
      <FeaturedProducts
        initialData={{
          featured: { products: [], hasData: false },
          best_selling: { products: [], hasData: false },
          top_rated: { products: [], hasData: false },
        }}
      />
    );
  }
}
