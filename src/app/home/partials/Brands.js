// src/app/home/partials/Brands.js
"use client";

import { useRef, useState } from "react";
import SectionTitle from "@/components/html/SectionTitle";
import ProductCard from "@/components/product/ProductCard";

export default function Brands({ initialBrands = [] }) {
  const firstBrand = initialBrands?.[0] || null;
  const [selectedBrandId, setSelectedBrandId] = useState(firstBrand?.id ?? null);
  const [products, setProducts] = useState(firstBrand?.brand_products || []);

  // Refs for horizontal scrollable sections
  const brandSliderRef = useRef(null);
  const productSliderRef = useRef(null);

  // Handle brand selection
  const handleBrandClick = (brandId) => {
    setSelectedBrandId(brandId);
    const selectedBrand = initialBrands.find((brand) => brand.id === brandId);
    setProducts(selectedBrand?.brand_products || []);
  };

  // Scroll function
  const scrollByCards = (sliderRef, dir = 1) => {
    const el = sliderRef.current;
    if (!el) return;
    const amount = Math.round(el.clientWidth * 0.9) * dir;
    el.scrollBy({ left: amount, behavior: "smooth" });
  };

  // If no brands, don't render
  if (!initialBrands || initialBrands.length === 0) {
    return null;
  }

  const selectedBrand = initialBrands.find((brand) => brand.id === selectedBrandId);

  return (
    <section className="py-4">
      <div className="container">
        {/* Section Title for Brands */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <SectionTitle first="Shop By" highlight="Brands" />
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-light border rounded-circle"
              aria-label="Previous"
              onClick={() => scrollByCards(brandSliderRef, -1)}
            >
              <i className="fa-solid fa-chevron-left" />
            </button>
            <button
              type="button"
              className="btn btn-dark rounded-circle"
              aria-label="Next"
              onClick={() => scrollByCards(brandSliderRef, 1)}
            >
              <i className="fa-solid fa-chevron-right" />
            </button>
          </div>
        </div>

        {/* Brands Navbar with horizontal scroll */}
        <div 
          className="d-flex gap-3 overflow-auto pb-2 hide-scrollbar" 
          ref={brandSliderRef}
          style={{
            scrollbarWidth: "thin",
            WebkitOverflowScrolling: "touch"
          }}
        >
          {initialBrands.map((brand) => (
            <div key={brand.id} style={{ minWidth: 120, maxWidth: 120 }}>
              <button
                className={`btn w-100 ${
                  String(selectedBrandId) === String(brand.id) 
                    ? "border border-2 border-primary bg-light" 
                    : "border"
                }`}
                style={{ 
                  height: "60px",
                  background: "transparent",
                  borderRadius: "8px",
                  padding: "8px",
                  transition: "all 0.2s ease"
                }}
                onClick={() => handleBrandClick(brand.id)}
                onMouseEnter={(e) => {
                  if (String(selectedBrandId) !== String(brand.id)) {
                    e.currentTarget.style.borderColor = "#F67535";
                  }
                }}
                onMouseLeave={(e) => {
                  if (String(selectedBrandId) !== String(brand.id)) {
                    e.currentTarget.style.borderColor = "#dee2e6";
                  }
                }}
              >
                {brand.image_full_url?.path && (
                  <img
                    src={brand.image_full_url.path}
                    alt={brand.name}
                    width={120}
                    height={44}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      display: "block",
                    }}
                    loading="lazy"
                    onError={(e) => {
                      e.target.src = "/brand-placeholder.png";
                    }}
                  />
                )}
              </button>
            </div>
          ))}
        </div>

        {/* Product Cards for the selected brand */}
        {selectedBrandId && products.length > 0 && (
          <div className="mt-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-semibold mb-0">
                Products from <span className="text-primary">{selectedBrand?.name}</span>
              </h5>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-light border rounded-circle"
                  aria-label="Previous Products"
                  onClick={() => scrollByCards(productSliderRef, -1)}
                >
                  <i className="fa-solid fa-chevron-left" />
                </button>
                <button
                  type="button"
                  className="btn btn-dark rounded-circle"
                  aria-label="Next Products"
                  onClick={() => scrollByCards(productSliderRef, 1)}
                >
                  <i className="fa-solid fa-chevron-right" />
                </button>
              </div>
            </div>
            <div
              className="d-flex gap-3 overflow-auto py-3 hide-scrollbar"
              ref={productSliderRef}
              style={{
                scrollSnapType: "x mandatory",
                WebkitOverflowScrolling: "touch",
                scrollbarWidth: "thin"
              }}
            >
              {products.map((product) => (
                <div 
                  key={product.id} 
                  style={{ 
                    minWidth: 260, 
                    maxWidth: 260, 
                    scrollSnapAlign: "start",
                    flexShrink: 0
                  }}
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No Products Message */}
        {selectedBrandId && products.length === 0 && (
          <div className="text-center py-5 mt-3">
            <i className="fas fa-box-open fa-3x text-muted mb-3"></i>
            <p className="text-muted">No products available for {selectedBrand?.name}</p>
          </div>
        )}
      </div>

      <style>{`
        .hide-scrollbar {
          scrollbar-width: thin;
        }
        .hide-scrollbar::-webkit-scrollbar {
          height: 6px;
        }
        .hide-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .hide-scrollbar::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 10px;
        }
        .hide-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #555;
        }
      `}</style>
    </section>
  );
}
