// src/components/HeaderWrapper.js
import { getNavCategories, getGlobalConfig } from "@/lib/api/global.service";
import Header from "./Header";

export default async function HeaderWrapper() {
  try {
    const [categoriesData, configData] = await Promise.all([
      getNavCategories(),
      getGlobalConfig(),
    ]);
    
    const initialCategories = Array.isArray(categoriesData) 
      ? categoriesData 
      : (categoriesData?.data ?? []);
    
    const initialConfig = configData?.data || configData || null;
    
    return <Header initialCategories={initialCategories} initialConfig={initialConfig} />;
  } catch (error) {
    console.error("HeaderWrapper error:", error);
    return <Header initialCategories={[]} initialConfig={null} />;
  }
}