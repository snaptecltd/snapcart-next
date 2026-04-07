// src/app/home/partials/CompanyLiabilityWrapper.js
import { getCompanyLiabilities } from "@/lib/api/global.service";
import CompanyLiability from "./CompanyLiability";

export default async function CompanyLiabilityWrapper() {
  try {
    const data = await getCompanyLiabilities();
    const list = Array.isArray(data) ? data : data?.data ?? [];
    const items = list.filter((x) => Number(x.status) === 1);
    
    // Only render if items exist
    if (items.length === 0) {
      return null;
    }
    
    return <CompanyLiability initialData={{ items }} />;
  } catch (error) {
    console.error("CompanyLiabilityWrapper error:", error);
    return null;
  }
}