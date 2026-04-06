import Slider from './home/partials/HomeSliderWrapper';
import CompanyLiability from "@/app/home/partials/CompanyLiabilityWrapper";
import HomeCategories from "@/app/home/partials/HomeCategoriesWrapper";
import FeaturedProducts from "@/app/home/partials/FeaturedProductsWrapper";
import DealOfTheDay from './home/partials/DealOfTheDayWrapper';
import NewArrivalProducts from './home/partials/NewArrivalProductsWrapper';
import HomeBlockBanner from './home/partials/HomeBlockBanner';
import Brands from './home/partials/BrandsWrapper';
import BottomTextCard from './home/partials/BottomTextCardWrapper';
import FeaturedDeals from './home/partials/FeaturedDeals';

import { getGlobalConfig } from '@/lib/api/global.service';

export async function generateMetadata() {
  const config = await getGlobalConfig();
  const company = config?.company_name || 'Snapcart';

  return {
    title: `Home - ${company}`,
    description: `Welcome to ${company}, your one-stop shop for all your needs. Discover our featured products, latest arrivals, and exclusive deals.`,
  };
}

export default function HomePage() {
  return (
    <div className="container py-4">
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
