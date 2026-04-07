import { getNavCategories, getGlobalConfig } from "@/lib/api/global.service";
import Header from "./Header";

// This is a Server Component
export default async function HeaderWrapper() {
  let initialCategories = [];
  let initialConfig = null;

  try {
    // Parallel data fetching for better performance
    const [categoriesData, configData] = await Promise.all([
      getNavCategories().catch(err => {
        console.error('Failed to fetch nav categories:', err);
        return [];
      }),
      getGlobalConfig().catch(err => {
        console.error('Failed to fetch global config:', err);
        return null;
      }),
    ]);

    initialCategories = Array.isArray(categoriesData)
      ? categoriesData
      : (categoriesData?.data ?? []);

    initialConfig = configData?.data || configData || null;
  } catch (error) {
    console.error('Error fetching header data:', error);
    // Continue with empty data - header will render with fallbacks
  }

  return <Header initialCategories={initialCategories} initialConfig={initialConfig} />;
}