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

import { getGlobalConfig } from '@/lib/api/global.service';
import { cache } from 'react';
import { getSeoHead, seoHeadToMetadata, getHomeFrontendBaseUrl } from '@/lib/api/seo.service';
import { serializeStructuredData } from '@/lib/seo/structured-data';

export const revalidate = 3600;

const getHomeSeo = cache(async () => {
  try {
    return await getSeoHead({ type: 'page', page: 'home' });
  } catch (error) {
    console.error('Failed to fetch homepage SEO:', error);
    return null;
  }
});

export async function generateMetadata() {
  let company = 'Snapcart';

  try {
    const config = await getGlobalConfig();
    company = config?.company_name || 'Snapcart';
  } catch (error) {
    console.error('Failed to fetch global config for metadata:', error);
    // Continue with default company name
  }

  const head = await getHomeSeo();
  return seoHeadToMetadata(
    head || { robots_meta: { page_name: 'home' } },
    {
      title: `Home - ${company}`,
      description: `Welcome to ${company}, your one-stop shop for all your needs. Discover our featured products, latest arrivals, and exclusive deals.`,
      alternates: { canonical: getHomeFrontendBaseUrl() },
    }
  );
}

export default async function HomePage() {
  const head = await getHomeSeo();
  const schema = head?.robots_meta?.structured_data;
  return (
    <div className="container py-4">
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeStructuredData(schema) }} />}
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
