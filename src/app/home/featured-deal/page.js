import { getFeaturedDealProducts } from "@/lib/api/global.service";
import { toProductCardList } from "@/lib/utils/product-card-data";
import FeaturedDeals from "./FeaturedDeals";

export const revalidate = 3600;

export default async function Page() {
  try {
    const data = await getFeaturedDealProducts();
    const rawDeals = Array.isArray(data) ? data : data?.data ?? [];
    const deals = rawDeals.map((deal) => ({
      id: deal.id,
      title: deal.title,
      products: toProductCardList(deal.products || []),
    }));

    return <FeaturedDeals initialDeals={deals} />;
  } catch (error) {
    console.error("FeaturedDealPage error:", error);
    return <FeaturedDeals initialDeals={[]} />;
  }
}
