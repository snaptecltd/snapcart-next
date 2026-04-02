"use client";

import { useEffect, useState } from "react";
import { getCompanyLiabilities } from "@/lib/api/global.service";
import { useAutoCacheUpdate } from "@/hooks/useAutoCacheUpdate";

// icon map based on item keys from API
const ICON_MAP = {
  delivery_info: "fa-truck-fast",
  safe_payment: "fa-shield-halved",
  return_policy: "fa-rotate-left",
  authentic_product: "fa-circle-check",
  emi: "fa-calculator",
  exchange: "fa-right-left",
  best_price: "fa-tags",
  after_sell: "fa-headset",
};

// Skeleton component for loading state (optional, will rarely show)
function Skeleton() {
  return (
    <section className="py-3">
      <div className="container p-0">
        <div className="border rounded-3 bg-gray px-3 px-md-4 py-4 shadow-sm">
          <div className="d-flex flex-column flex-md-row flex-wrap align-items-start justify-content-start justify-content-md-between gap-3 gap-md-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="d-flex align-items-center gap-2 gap-md-3" style={{ minWidth: "220px" }}>
                <span
                  className="d-inline-flex align-items-center justify-content-center rounded-circle border bg-light"
                  style={{
                    width: 40,
                    height: 40,
                    flex: "0 0 40px",
                  }}
                >
                  <div className="bg-secondary rounded-circle" style={{ width: 22, height: 22, opacity: 0.3 }} />
                </span>
                <div className="bg-secondary rounded" style={{ width: 120, height: 16, opacity: 0.3 }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function CompanyLiability({ initialData }) {
  const [items, setItems] = useState(initialData?.items || []);
  
  // Auto-update for company liabilities
  const { isUpdating } = useAutoCacheUpdate(
    'company-liabilities',
    async (forceRefresh) => {
      const data = await getCompanyLiabilities(forceRefresh);
      const list = Array.isArray(data) ? data : data?.data ?? [];
      const newItems = list.filter((x) => Number(x.status) === 1);
      setItems(newItems);
      return newItems;
    },
    {
      debounceMs: 100,
      enablePolling: true,
      pollInterval: 30000,
      showToast: false
    }
  );

  // Show skeleton only if no data and not updating
  const hasNoData = items.length === 0;
  
  if (hasNoData && !isUpdating) {
    return <Skeleton />;
  }
  
  if (!items.length) return null;

  return (
    <>
      {/* Updating indicator */}
      {isUpdating && (
        <div className="position-fixed top-0 end-0 m-3 z-3" style={{ zIndex: 9999 }}>
          <div className="bg-primary text-white rounded-pill px-3 py-1 small shadow">
            <i className="fas fa-sync-alt fa-spin me-1"></i>
            Updating...
          </div>
        </div>
      )}
      
      <section className="py-3">
        <div className="container p-0">
          {/* Outer rounded box */}
          <div className="border rounded-3 bg-gray px-3 px-md-4 py-4 shadow-sm">
            <div className="d-flex flex-column flex-md-row flex-wrap align-items-start justify-content-start justify-content-md-between gap-3 gap-md-4">
              {items.map((it, idx) => {
                const icon = ICON_MAP[it.item] || "fa-star";

                return (
                  <div
                    key={`${it.item}-${it.id || idx}`}
                    className="d-flex align-items-center gap-2 gap-md-3"
                    style={{ minWidth: "220px" }}
                  >
                    {/* Icon circle */}
                    <span
                      className="d-inline-flex align-items-center justify-content-center rounded-circle border"
                      style={{
                        width: 40,
                        height: 40,
                        flex: "0 0 40px",
                      }}
                    >
                      {/* if image from api then can show here image */}
                      {it.image ? (
                        <img
                          src={it.image}
                          alt={it.title || "icon"}
                          width="22"
                          height="22"
                          style={{ objectFit: "contain" }}
                          loading="lazy"
                        />
                      ) : (
                        <i className={`fa-solid ${icon}`} style={{ fontSize: "18px" }} />
                      )}
                    </span>

                    {/* Text */}
                    <div className="small fw-semibold text-dark" style={{ lineHeight: 1.2 }}>
                      {it.title}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}