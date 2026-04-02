"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { getNavCategories } from "@/lib/api/global.service";
import { useAutoCacheUpdate } from "@/hooks/useAutoCacheUpdate";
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
  const [featured, setFeatured] = useState(initialData?.featured || []);
  const [showAllMobile, setShowAllMobile] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile viewport (Bootstrap md breakpoint: 768px)
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Auto-update for home categories
  const { isUpdating } = useAutoCacheUpdate(
    'nav-categories',
    async (forceRefresh) => {
      const data = await getNavCategories(forceRefresh);
      const list = Array.isArray(data) ? data : data?.data ?? [];
      const newFeatured = list
        .filter((c) => Number(c.home_status) === 1)
        .sort((a, b) => (a.priority ?? 999) - (b.priority ?? 999));
      setFeatured(newFeatured);
      return newFeatured;
    },
    {
      debounceMs: 100,
      enablePolling: true,
      pollInterval: 30000,
      showToast: false
    }
  );

  // Reset showAllMobile when featured data changes
  useEffect(() => {
    setShowAllMobile(false);
  }, [featured]);

  // Show skeleton only if no data and not updating
  const hasNoData = featured.length === 0;
  
  if (hasNoData && !isUpdating) {
    return <Skeleton />;
  }
  
  if (!featured.length) return null;

  const MOBILE_LIMIT = 6;
  const shouldLimit = isMobile && !showAllMobile && featured.length > MOBILE_LIMIT;
  const visibleItems = shouldLimit ? featured.slice(0, MOBILE_LIMIT) : featured;

  return (
    <>
      {/* Updating indicator */}
      {isUpdating && (
        <div className="position-fixed top-0 end-0 m-3 z-3" style={{ zIndex: 9999 }}>
          <div className="bg-primary text-white rounded-pill px-3 py-1 small shadow">
            <i className="fas fa-sync-alt fa-spin me-1"></i>
            Updating Categories...
          </div>
        </div>
      )}
      
      <section className="py-3">
        <div className="container">
          <SectionTitle first="Featured" highlight="Categories" />

          {/* Grid */}
          <div className="row g-4 g-md-5 row-cols-3 row-cols-sm-4 row-cols-md-6 row-cols-lg-8">
            {visibleItems.map((cat) => {
              const icon = cat?.icon_full_url?.path;
              const href = `/${cat.slug}`;

              return (
                <div key={cat.id} className="col">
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
                            e.target.nextSibling?.style.setProperty('display', 'flex');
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
          {isMobile && featured.length > MOBILE_LIMIT && (
            <div className="text-center mt-3">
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
    </>
  );
}