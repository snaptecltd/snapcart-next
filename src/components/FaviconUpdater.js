"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useGlobalConfig } from "@/context/GlobalConfigContext";

export default function FaviconUpdater() {
  const { data: config } = useGlobalConfig();
  const pathname = usePathname();

  useEffect(() => {
    const href = config?.company_fav_icon?.path;
    if (!href) return;

    let link = document.querySelector("link[rel='icon']");

    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      link.type = "image/png";
      document.head.appendChild(link);
    }

    link.href = href + "?v=" + Date.now();

  }, [config, pathname]);

  return null;
}