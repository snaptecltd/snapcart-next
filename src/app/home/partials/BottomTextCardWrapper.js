// src/app/home/partials/BottomTextCardWrapper.js
import { getBottomTextCards } from "@/lib/api/global.service";
import BottomTextCard from "./BottomTextCard";

export default async function BottomTextCardWrapper() {
  try {
    const data = await getBottomTextCards();
    
    const banners = Array.isArray(data?.banner) 
      ? data.banner 
      : data?.banner 
        ? [data.banner] 
        : [];
    
    const cards = data?.cards ?? [];
    
    // Only render if cards exist
    if (cards.length === 0) {
      return null;
    }
    
    return <BottomTextCard initialCards={cards} initialBanners={banners} />;
  } catch (error) {
    console.error("BottomTextCardWrapper error:", error);
    return null;
  }
}