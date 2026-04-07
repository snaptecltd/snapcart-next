// src/app/home/partials/HomeSliderWrapper.js
import { getMainBanners } from "@/lib/api/global.service";
import HomeSlider from "./HomeSlider";

// This is a Server Component
export default async function HomeSliderWrapper() {
  try {
    const data = await getMainBanners();
    
    // Process data for the client component
    const sliders = Array.isArray(data?.sliders) 
      ? data.sliders 
      : data?.sliders 
        ? [data.sliders] 
        : [];
    
    const sidebanners = Object.values(data?.sidebanners || {}).slice(0, 2);
    
    const initialData = {
      sliders,
      sidebanners,
      hasData: sliders.length > 0 && sidebanners.length >= 2
    };
    
    // Only render if data exists
    if (sliders.length === 0 || sidebanners.length < 2) {
      return null;
    }
    
    return <HomeSlider initialData={initialData} />;
  } catch (error) {
    console.error("Failed to fetch main banners:", error);
    return null;
  }
}