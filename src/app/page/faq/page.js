import Faq from "./Faq";

import { generateFAQMetadata } from "@/lib/utils/metadata";

export async function generateMetadata() {
  return generateFAQMetadata({
    title: "Frequently Asked Questions (FAQ)",
    description: "Find answers to common questions about {{company}}. Learn about our products, services, shipping, returns, and more.",
  });
}

export default function StoreLocationPage() {
  return (
    <section className="py-5">
        <Faq />
    </section>
  );
}
