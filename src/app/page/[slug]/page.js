import PageContent from "../PageContent";
import { generateDynamicPageMetadata } from "@/lib/utils/metadata";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return generateDynamicPageMetadata(slug, {
    title: `${slug.replace(/-/g, ' ')}`,
    description: `Learn more about ${slug.replace(/-/g, ' ')} at Snapcart. Discover our products, services, and company information.`,
  });
}

export default function StoreLocationPage() {
  return (
    <section className="py-5">
        <PageContent />
    </section>
  );
}
