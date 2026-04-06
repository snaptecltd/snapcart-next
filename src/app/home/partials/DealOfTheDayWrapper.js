// src/app/home/partials/DealOfTheDayWrapper.js
import { getDealOfTheDay } from "@/lib/api/global.service";
import DealOfTheDay from "./DealOfTheDay";

export default async function DealOfTheDayWrapper() {
  try {
    const data = await getDealOfTheDay();
    
    const banner = data?.banner || null;
    const products = data?.products || [];
    
    // Only render if products exist
    if (products.length === 0) {
      return null;
    }
    
    const initialData = {
      banner: banner,
      products: products,
      hasData: products.length > 0
    };
    
    return <DealOfTheDay initialData={initialData} />;
  } catch (error) {
    console.error("DealOfTheDayWrapper error:", error);
    return null;
  }
}