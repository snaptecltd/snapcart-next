import { getNavCategories, getGlobalConfig } from "@/lib/api/global.service";
import Header from "./Header";

// This is a Server Component
export default async function HeaderWrapper() {
  // Parallel data fetching for better performance
  const [categoriesData, configData] = await Promise.all([
    getNavCategories(),
    getGlobalConfig(),
  ]);
  
  const initialCategories = Array.isArray(categoriesData) 
    ? categoriesData 
    : (categoriesData?.data ?? []);
  
  const initialConfig = configData?.data || configData || null;

  return <Header initialCategories={initialCategories} initialConfig={initialConfig} />;
}