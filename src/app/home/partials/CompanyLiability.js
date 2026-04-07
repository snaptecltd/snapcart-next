"use client";

import { useState } from "react";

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

export default function CompanyLiability({ initialData }) {
  const [items] = useState(initialData?.items || []);
  
  // If no items, don't render
  if (!items.length) return null;

  return (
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
  );
}