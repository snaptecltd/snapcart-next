import { getFeaturedDealProducts } from "@/lib/api/global.service";
import { toProductCardList } from "@/lib/utils/product-card-data";
import FeaturedDeals from "./FeaturedDeals";

export default async function FeaturedDealsWrapper() {
  try {
    const data = await getFeaturedDealProducts();
    const rawDeals = Array.isArray(data) ? data : data?.data ?? [];
    const deals = rawDeals.map((deal) => ({
      id: deal.id,
      title: deal.title,
      products: toProductCardList(deal.products || []),
    }));

    if (deals.length === 0) {
      return null;
    }

    return <FeaturedDeals initialDeals={deals} />;
  } catch (error) {
    console.error("FeaturedDealsWrapper error:", error);
    return null;
  }
}
