"use client";

import { useEffect, useRef } from "react";

export default function FaviconUpdater({ faviconPath }) {
  const previousFaviconRef = useRef(null);

  useEffect(() => {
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
  }, [faviconPath]);

  return null;
}
