import PageContent from "@/app/page/PageContent";
import { getBusinessPage } from "@/lib/api/global.service";
import { generateDynamicPageMetadata, generatePageMetadata } from "@/lib/utils/metadata";
import { notFound } from "next/navigation";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = await getBusinessPage(slug);

  if (page) {
    return generatePageMetadata(page, {
      canonical: `/business-page/${slug}`,
    });
  }

  return generateDynamicPageMetadata(slug, {
    title: slug.replace(/-/g, " "),
    description: `Learn more about ${slug.replace(/-/g, " ")} at {{company}}.`,
  });
}

export default async function BusinessPage({ params }) {
  const { slug } = await params;
  const page = await getBusinessPage(slug);

  if (!page) notFound();

  return (
    <section className="py-5">
      <PageContent page={page} />
    </section>
  );
}
