import PageContent from "@/app/page/PageContent";
import { generateDynamicPageMetadata } from "@/lib/utils/metadata";

export async function generateMetadata({ params }) {
  const { slug } = await params;

  return generateDynamicPageMetadata(slug, {
    title: slug.replace(/-/g, " "),
    description: `Learn more about ${slug.replace(/-/g, " ")} at Snapcart.`,
  });
}

export default function BusinessPage() {
  return (
    <section className="py-5">
      <PageContent />
    </section>
  );
}
