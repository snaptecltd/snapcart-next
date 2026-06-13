import Slider from './home/partials/HomeSliderWrapper';
import CompanyLiability from "@/app/home/partials/CompanyLiabilityWrapper";
import HomeCategories from "@/app/home/partials/HomeCategoriesWrapper";
import FeaturedProducts from "@/app/home/partials/FeaturedProductsWrapper";
import DealOfTheDay from './home/partials/DealOfTheDayWrapper';
import NewArrivalProducts from './home/partials/NewArrivalProductsWrapper';
import HomeBlockBanner from './home/partials/HomeBlockBanner';
import Brands from './home/partials/BrandsWrapper';
import BottomTextCard from './home/partials/BottomTextCardWrapper';
import FeaturedDeals from './home/partials/FeaturedDealsWrapper';
import MarketingOfferPopup from './home/partials/MarketingOfferPopup';

import { getGlobalConfig } from '@/lib/api/global.service';
import { getSeoMetadata } from '@/lib/api/seo.service';

export const revalidate = 3600;

export async function generateMetadata() {
  let company = 'Snapcart';

  try {
    const config = await getGlobalConfig();
    company = config?.company_name || 'Snapcart';
  } catch (error) {
    console.error('Failed to fetch global config for metadata:', error);
    // Continue with default company name
  }

  return getSeoMetadata(
    { type: "page", page: "default" },
    {
      title: `Home - ${company}`,
      description: `Welcome to ${company}, your one-stop shop for all your needs. Discover our featured products, latest arrivals, and exclusive deals.`,
    }
  );
}

export default function HomePage() {
  return (
    <div className="container py-4">
      <MarketingOfferPopup />
      <Slider />
      <CompanyLiability />
      <HomeCategories />
      <FeaturedProducts />
      <DealOfTheDay />
      <NewArrivalProducts />
      <HomeBlockBanner />
      <Brands />
      <FeaturedDeals />
      <BottomTextCard />

    </div>
  );
}
