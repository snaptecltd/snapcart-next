// src/app/home/partials/HomeCategories.js
"use client";

import { useState } from "react";
import Link from "next/link";
import SectionTitle from "@/components/html/SectionTitle";

// Skeleton component for loading state
function Skeleton() {
  return (
    <section className="py-3">
      <div className="container">
        {/* Skeleton Title */}
        <div className="text-center mb-4">
          <div className="bg-secondary rounded mx-auto" style={{ width: 200, height: 32, opacity: 0.3 }} />
        </div>
        
        {/* Skeleton Grid */}
        <div className="row g-4 g-md-5 row-cols-3 row-cols-sm-4 row-cols-md-6 row-cols-lg-8">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="col">
              <div className="d-flex flex-column align-items-center text-center">
                <div
                  className="d-flex align-items-center justify-content-center bg-light rounded-circle"
                  style={{ width: 56, height: 56 }}
                >
                  <div className="bg-secondary rounded-circle" style={{ width: 44, height: 44, opacity: 0.3 }} />
                </div>
                <div className="mt-2 bg-secondary rounded" style={{ width: 60, height: 14, opacity: 0.3 }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomeCategories({ initialData }) {
  const [featured] = useState(initialData?.featured || []);
  const [showAllMobile, setShowAllMobile] = useState(false);

  // Show skeleton only if no data
  if (featured.length === 0) {
    return <Skeleton />;
  }

  const MOBILE_LIMIT = 6;

  return (
    <section className="py-3">
      <div className="container">
        <SectionTitle first="Featured" highlight="Categories" />

        {/* Grid */}
        <div className="row g-4 g-md-5 row-cols-3 row-cols-sm-4 row-cols-md-6 row-cols-lg-8">
          {featured.map((cat, index) => {
            const icon = cat?.icon_full_url?.path;
            const href = `/${cat.slug}`;
            const hideExtraOnMobile = !showAllMobile && index >= MOBILE_LIMIT;

            return (
              <div
                key={cat.id}
                className={`col ${hideExtraOnMobile ? "home-category-mobile-extra" : ""}`}
              >
                <Link
                  href={href}
                  className="text-decoration-none d-flex flex-column align-items-center text-center"
                >
                  <div
                    className="d-flex align-items-center justify-content-center"
                    style={{ width: 56, height: 56 }}
                  >
                    {icon ? (
                      <img
                        src={icon}
                        alt={cat.name}
                        width="44"
                        height="44"
                        style={{ objectFit: "contain" }}
                        loading="lazy"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          const parent = e.target.parentElement;
                          if (parent) {
                            const fallback = document.createElement('div');
                            fallback.className = 'border rounded-3 d-flex align-items-center justify-content-center';
                            fallback.style.cssText = 'width: 44px; height: 44px';
                            fallback.innerHTML = '<i class="fas fa-store text-secondary" style="font-size: 20px"></i>';
                            parent.appendChild(fallback);
                          }
                        }}
                      />
                    ) : (
                      <div 
                        className="border rounded-3 d-flex align-items-center justify-content-center"
                        style={{ width: 44, height: 44 }}
                      >
                        <i className="fas fa-store text-secondary" style={{ fontSize: 20 }} />
                      </div>
                    )}
                  </div>

                  <div className="mt-2 small text-dark fw-medium text-truncate" style={{ maxWidth: 80 }}>
                    {cat.name}
                  </div>
                </Link>
              </div>
            );
          })}
        </div>

        {/* Show more/less (ONLY mobile) */}
        {featured.length > MOBILE_LIMIT && (
          <div className="text-center mt-3 d-md-none">
            <button
              type="button"
              className="btn btn-outline-dark btn-sm rounded-pill px-4"
              onClick={() => setShowAllMobile((prev) => !prev)}
            >
              {showAllMobile ? (
                <>
                  <i className="fas fa-chevron-up me-1"></i>
                  Show less
                </>
              ) : (
                <>
                  <i className="fas fa-chevron-down me-1"></i>
                  Show more ({featured.length - MOBILE_LIMIT} more)
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
