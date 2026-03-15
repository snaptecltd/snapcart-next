import SectionTitle from "@/components/html/SectionTitle";
import StoreLists from "./partials/StoreLists";

import { generateStoreMetadata } from "@/lib/utils/metadata";

export async function generateMetadata() {
  // return generateStoreMetadata();
  return generateStoreMetadata({ 
    title: "Our Store Locations",
    description: "Visit our physical stores" 
  });
}

export default function StoreLocationPage() {
  return (
    <section className="py-5">
      <div className="container">
        <SectionTitle first="Our" highlight="Store Locations" />
        <StoreLists />
      </div>
    </section>
  );
}
