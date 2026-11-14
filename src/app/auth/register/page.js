import Register from "./Register";
import { generateRegisterMetadata } from "@/lib/utils/metadata";

export async function generateMetadata() {
  return generateRegisterMetadata({
    title: "Register",
    description:
      "Create a new account to enjoy personalized shopping, track orders, and access exclusive offers.",
  });
}

export default function StoreLocationPage() {
  return (
    <section className="py-5">
        <Register />
    </section>
  );
}
