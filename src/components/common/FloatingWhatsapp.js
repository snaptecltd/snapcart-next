import { getGlobalConfig } from "@/lib/api/global.service";
import FloatingWhatsappClient from "./FloatingWhatsappClient";

export default async function FloatingWhatsapp() {
  try {
    const config = await getGlobalConfig();
    const companyWhatsapp = config?.data?.company_whatsapp || config?.company_whatsapp;
    const whatsappActive = String(companyWhatsapp?.status) === "1";
    const whatsappNumber = (companyWhatsapp?.phone || "").replace(/^\+/, "");

    if (!whatsappActive || !whatsappNumber) return null;

    return <FloatingWhatsappClient whatsappNumber={whatsappNumber} />;
  } catch (error) {
    console.error("FloatingWhatsapp error:", error);
    return null;
  }
}
