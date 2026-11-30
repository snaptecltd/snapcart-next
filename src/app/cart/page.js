import Cart from "./Cart";
import { generateCartMetadata } from "@/lib/utils/metadata";

export async function generateMetadata() {
  return generateCartMetadata({
    title: "Your Cart",
    description:
      "View and manage your shopping cart on {{company}}. Add, remove, or update items before checkout.",
  });
}

export default function StoreLocationPage() {
  return (
    <section className="py-5">
        <Cart />
    </section>
  );
}
