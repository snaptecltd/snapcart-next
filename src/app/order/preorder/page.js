import Preorder from "./Preorder";
import { generatePreOrderMetaData } from "@/lib/utils/metadata";

export async function generateMetadata() {
  return generatePreOrderMetaData({
    title: "Preorder",
    description: "Preorder the latest products before they hit the shelves. Be the first to get your hands on our exclusive pre-order items and enjoy special discounts.",
  });
}

export default function StoreLocationPage() {
  return (
    <section className="py-5">
        <Preorder />
    </section>
  );
}
