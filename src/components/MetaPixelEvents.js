"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { createMetaEventId, trackMetaEvent } from "@/lib/meta/pixel";

export default function MetaPixelEvents() {
  const pathname = usePathname();
  const lastTrackedUrl = useRef("");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const currentUrl = window.location.href;
    if (lastTrackedUrl.current === currentUrl) return;

    lastTrackedUrl.current = currentUrl;
    trackMetaEvent("PageView", {}, {
      eventId: createMetaEventId("PageView", currentUrl),
    });
  }, [pathname]);

  return null;
}
