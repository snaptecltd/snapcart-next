// src/app/home/partials/DealOfTheDay.js
"use client";

import SectionTitle from "@/components/html/SectionTitle";
import ProductCardType2 from "@/components/product/ProductCardType2";

export default function DealOfTheDay({ initialData }) {
  const banner = initialData?.banner || null;
  const products = initialData?.products || [];

  // If no data, don't render
  if (!products || products.length === 0) {
    return null;
  }

  return (
    <section className="py-3">
      <div className="container">
        {/* Deal of the Day Section */}
        <div className="row align-items-start">
          {/* Deal Banner - Left Side */}
          <div className="col-12 col-md-6 mb-4">
            {banner && banner.photo_full_url?.path ? (
              <div
                className="deal-banner-frame position-relative overflow-hidden rounded-3 shadow-sm"
              >
                <img
                  src={banner.photo_full_url.path}
                  alt={banner.title || "Deal of the Day Banner"}
                  className="w-100"
                  style={{ objectFit: "cover", height: "100%" }}
                  width={720}
                  height={400}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    e.target.src = "/placeholder-banner.jpg";
                  }}
                />
              </div>
            ) : (
              <div
                className="deal-banner-frame position-relative overflow-hidden rounded-3 shadow-sm bg-light"
              >
                <div
                  className="w-100 h-100"
                  style={{
                    background: "linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)",
                    backgroundSize: "200% 100%",
                    animation: "shimmer 2s infinite",
                  }}
                />
              </div>
            )}
          </div>

          {/* Product Cards - Right Side */}
          <div className="col-12 col-md-6 mb-4" style={{ maxHeight: 400, overflowY: "auto" }}>
            <SectionTitle first="🔥" highlight="Deals of The Day" />
            <div className="dealofdayProductCard-wrapper">
              <div
                className="d-flex flex-column gap-4"
                style={{
                  maxHeight: "calc(100vh - 50px)",
                  overflowY: "auto",
                }}
              >
                {products.map((item) => (
                  <ProductCardType2 key={item.product?.id || item.id} product={item.product || item} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }
      `}</style>
    </section>
  );
}
