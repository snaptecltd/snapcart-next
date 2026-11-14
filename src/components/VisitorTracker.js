"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackVisitor } from "@/lib/api/global.service";
import { getOrSetTabEntryPath } from "@/lib/session/tab-entry";

function getProductSlug(pathname) {
  const match = pathname.match(/^\/product\/([^/?#]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export default function VisitorTracker() {
  const pathname = usePathname();
  const lastTracked = useRef("");

  useEffect(() => {
    if (!pathname || typeof window === "undefined") return;

    getOrSetTabEntryPath(pathname);

    const path = `${pathname}${window.location.search || ""}`;
    if (lastTracked.current === path) return;

    lastTracked.current = path;

    trackVisitor({
      path,
      url: window.location.href,
      product_slug: getProductSlug(pathname) || undefined,
    }).catch(() => {
      // Visitor tracking should never interrupt storefront browsing.
    });
  }, [pathname]);

  return null;
}
