// src/app/home/partials/NewArrivalProductsWrapper.js
import { getNewArrivalProducts } from "@/lib/api/global.service";
import { toProductCardList } from "@/lib/utils/product-card-data";
import NewArrivalProducts from "./NewArrivalProducts";

export default async function NewArrivalProductsWrapper() {
  try {
    const data = await getNewArrivalProducts();
    const products = toProductCardList(data?.products ?? []);
    
    // Only render if products exist
    if (products.length === 0) {
      return null;
    }
    
    return <NewArrivalProducts initialProducts={products} />;
  } catch (error) {
    console.error("NewArrivalProductsWrapper error:", error);
    return null;
  }
}
