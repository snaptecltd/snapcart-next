// src/app/home/partials/CompanyLiabilityWrapper.js
import { getCompanyLiabilities } from "@/lib/api/global.service";
import CompanyLiability from "./CompanyLiability";

// This is a Server Component
export default async function CompanyLiabilityWrapper() {
  try {
    const data = await getCompanyLiabilities();
    
    const list = Array.isArray(data) ? data : data?.data ?? [];
    const items = list.filter((x) => Number(x.status) === 1);
    
    const initialData = {
      items,
      hasData: items.length > 0
    };
    
    return <CompanyLiability initialData={initialData} />;
  } catch (error) {
    console.error("Failed to fetch company liabilities:", error);
    return <CompanyLiability initialData={{ items: [], hasData: false }} />;
  }
}