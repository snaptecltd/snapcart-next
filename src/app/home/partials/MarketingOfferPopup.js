"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { getMarketingPopupBanner } from "@/lib/api/global.service";
import {
  getOrSetTabEntryPath,
  getTabSessionValue,
  HOME_MARKETING_POPUP_SEEN_KEY,
  setTabSessionValue,
} from "@/lib/session/tab-entry";

const POPUP_DELAY_MS = 2500;

function normalizeBanner(response) {
  return response?.data || response || null;
}

function getBannerImage(banner) {
  return banner?.photo_full_url?.path || banner?.image || "";
}

function getBannerSeenMarker(banner) {
  return String(banner?.id || getBannerImage(banner) || "");
}

function hasSeenHomePopup(banner) {
  const marker = getBannerSeenMarker(banner);
  return Boolean(marker) && getTabSessionValue(HOME_MARKETING_POPUP_SEEN_KEY) === marker;
}

function markHomePopupSeen(banner) {
  const marker = getBannerSeenMarker(banner);
  if (marker) {
    setTabSessionValue(HOME_MARKETING_POPUP_SEEN_KEY, marker);
  }
}

export default function MarketingOfferPopup() {
  const pathname = usePathname();
  const [banner, setBanner] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || pathname !== "/") {
      return;
    }

    const entryPath = getOrSetTabEntryPath(pathname);
    if (entryPath !== "/") {
      return;
    }

    const timer = window.setTimeout(async () => {
      try {
        const response = await getMarketingPopupBanner();
        const nextBanner = normalizeBanner(response);

        if (getBannerImage(nextBanner) && !hasSeenHomePopup(nextBanner)) {
          markHomePopupSeen(nextBanner);
          setBanner(nextBanner);
          setIsOpen(true);
        }
      } catch {
        // Popup availability should never block the home page.
      }
    }, POPUP_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  if (!isOpen || !banner) {
    return null;
  }

  const imageUrl = getBannerImage(banner);
  const content = (
    <img
      src={imageUrl}
      alt={banner.title || "Marketing offer"}
      className="marketing-popup-image"
      onError={() => setIsOpen(false)}
    />
  );

  return (
    <div
      className="marketing-popup-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          setIsOpen(false);
        }
      }}
    >
      <div
        className="marketing-popup-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={banner.title || "Marketing offer"}
      >
        <button
          type="button"
          className="marketing-popup-close"
          aria-label="Close"
          onClick={() => setIsOpen(false)}
        >
          <i className="fas fa-times" aria-hidden="true"></i>
        </button>

        {banner.url ? (
          <a href={banner.url} className="marketing-popup-link">
            {content}
          </a>
        ) : (
          content
        )}
      </div>
    </div>
  );
}
