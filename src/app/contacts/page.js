import ContactUs from "@/app/page/contact-us/ContactUs";
import { generateContactMetadata } from "@/lib/utils/metadata";

export async function generateMetadata() {
  return generateContactMetadata({
    title: "Contact Us",
    description: "Get in touch with {{company}} for any inquiries, support, or feedback.",
  });
}

export default function ContactsPage() {
  return (
    <section className="py-5">
      <ContactUs />
    </section>
  );
}
