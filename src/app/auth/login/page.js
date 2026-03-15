import Login from "./Login";
import { generateLoginMetadata } from "@/lib/utils/metadata";

export async function generateMetadata() {
  return generateLoginMetadata({
    title: "Login",
    description:
      "Access your account to manage your orders, track shipments, and enjoy a personalized shopping experience.",
  });
}

export default function StoreLocationPage() {
  return (
    <section className="py-5">
        <Login />
    </section>
  );
}
