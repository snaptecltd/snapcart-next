// src/app/home/partials/HomeCategories.js
"use client";

import { useState } from "react";
import Link from "next/link";
import SectionTitle from "@/components/html/SectionTitle";
import styles from "./HomeCategories.module.css";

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
        <div className={styles.grid}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i}>
              <div className="d-flex flex-column align-items-center text-center">
                <div
                  className={`${styles.imageArea} bg-light`}
                >
                  <div className={`${styles.image} bg-secondary rounded`} style={{ opacity: 0.3 }} />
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
        <div className={styles.grid}>
          {featured.map((cat, index) => {
            const icon = cat?.icon_full_url?.path;
            const href = `/${cat.slug}`;
            const hideExtraOnMobile = !showAllMobile && index >= MOBILE_LIMIT;

            return (
              <div
                key={cat.id}
                className={hideExtraOnMobile ? "home-category-mobile-extra" : undefined}
              >
                <Link
                  href={href}
                  className={`${styles.card} text-decoration-none`}
                >
                  <div
                    className={styles.imageArea}
                  >
                    {icon ? (
                      <img
                        src={icon}
                        alt={cat.name}
                        width="104"
                        height="104"
                        className={styles.image}
                        loading="lazy"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          const parent = e.target.parentElement;
                          if (parent) {
                            const fallback = document.createElement('div');
                            fallback.className = styles.fallback;
                            fallback.innerHTML = '<i class="fas fa-store text-secondary" aria-hidden="true"></i>';
                            parent.appendChild(fallback);
                          }
                        }}
                      />
                    ) : (
                      <div 
                        className={styles.fallback}
                      >
                        <i className="fas fa-store text-secondary" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className={styles.name}>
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
