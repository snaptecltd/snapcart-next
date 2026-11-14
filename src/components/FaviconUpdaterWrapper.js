import { getGlobalConfig } from "@/lib/api/global.service";
import FaviconUpdater from "./FaviconUpdater";

export default async function FaviconUpdaterWrapper() {
  try {
    const config = await getGlobalConfig();
    const faviconPath = config?.data?.company_fav_icon?.path || config?.company_fav_icon?.path || null;

    return <FaviconUpdater faviconPath={faviconPath} />;
  } catch (error) {
    console.error("FaviconUpdaterWrapper error:", error);
    return null;
  }
}
