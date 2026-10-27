import Faq from "@/app/page/faq/Faq";
import { generateFAQMetadata } from "@/lib/utils/metadata";

export async function generateMetadata() {
  return generateFAQMetadata({
    title: "Frequently Asked Questions",
    description: "Find answers to common questions about Dotcommerce.",
  });
}

export default function HelpTopicPage() {
  return (
    <section className="py-5">
      <Faq />
    </section>
  );
}
