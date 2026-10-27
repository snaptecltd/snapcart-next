import ContactUs from "./ContactUs";
import { generateContactMetadata } from "@/lib/utils/metadata";

export async function generateMetadata() {
  return generateContactMetadata({
    title: "Contact Us",
    description:
      "Get in touch with Dotcommerce for any inquiries, support, or feedback. We're here to help you with your shopping experience.",
  });
}

export default function StoreLocationPage() {
  return (
    <section className="py-5">
        <ContactUs />
    </section>
  );
}
