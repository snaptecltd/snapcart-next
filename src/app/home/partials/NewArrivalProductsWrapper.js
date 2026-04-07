// src/app/home/partials/NewArrivalProductsWrapper.js
import { getNewArrivalProducts } from "@/lib/api/global.service";
import NewArrivalProducts from "./NewArrivalProducts";

export default async function NewArrivalProductsWrapper() {
  try {
    const data = await getNewArrivalProducts();
    const products = data?.products ?? [];
    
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