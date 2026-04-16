"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import useSWR from "swr";
import { getGlobalConfig } from "@/lib/api/global.service";

export default function FaviconUpdater() {
  const { data: config } = useSWR('global-config', getGlobalConfig);
  const pathname = usePathname();
  const previousFaviconRef = useRef(null);

  useEffect(() => {
    const faviconPath = config?.company_fav_icon?.path;
    if (!faviconPath) return;

    // Only update if favicon has changed
    if (previousFaviconRef.current === faviconPath) return;
    previousFaviconRef.current = faviconPath;

    let link = document.querySelector("link[rel='icon']");

    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      link.type = "image/png";
      document.head.appendChild(link);
    }

    link.href = faviconPath + "?v=" + Date.now();
  }, [config]);

  return null;
}