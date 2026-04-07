// src/app/home/partials/HomeCategoriesWrapper.js
import { getNavCategories } from "@/lib/api/global.service";
import HomeCategories from "./HomeCategories";

// This is a Server Component
export default async function HomeCategoriesWrapper() {
  try {
    const data = await getNavCategories();
    
    const list = Array.isArray(data) ? data : data?.data ?? [];
    const featured = list
      .filter((c) => Number(c.home_status) === 1)
      .sort((a, b) => (a.priority ?? 999) - (b.priority ?? 999));
    
    const initialData = {
      featured,
      hasData: featured.length > 0
    };
    
    // Only render if featured exists
    if (featured.length === 0) {
      return null;
    }
    
    return <HomeCategories initialData={initialData} />;
  } catch (error) {
    console.error("Failed to fetch home categories:", error);
    return null;
  }
}