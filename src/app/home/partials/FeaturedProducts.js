// src/app/home/partials/FeaturedProducts.js
"use client";

import { useRef, useState } from "react";
import ProductCard from "@/components/product/ProductCard";
import SectionTitle from "@/components/html/SectionTitle";

const TABS = [
  { key: "featured", label: "BEST DEALS" },
  { key: "best_selling", label: "TOP SELLING" },
  { key: "top_rated", label: "TOP RATED" },
];

export default function FeaturedProducts({ initialData }) {
  const [active, setActive] = useState("featured");
  const sliderRef = useRef(null);
  
  const [featuredProducts] = useState(initialData?.featured?.products || []);
  const [bestSellingProducts] = useState(initialData?.best_selling?.products || []);
  const [topRatedProducts] = useState(initialData?.top_rated?.products || []);

  // Get current products
  const getCurrentProducts = () => {
    switch (active) {
      case 'featured': return featuredProducts;
      case 'best_selling': return bestSellingProducts;
      case 'top_rated': return topRatedProducts;
      default: return featuredProducts;
    }
  };

  const scroll = (direction) => {
    if (sliderRef.current) {
      const scrollAmount = direction === 'left' ? -300 : 300;
      sliderRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const currentProducts = getCurrentProducts();

  return (
    <section className="py-4 py-md-5">
      <div className="container">
        {/* Header */}
        <div className="d-flex align-items-start justify-content-between gap-3 mb-4">
          <SectionTitle first="Featured" highlight="Products" />
          
          {currentProducts.length > 0 && (
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-light border rounded-circle"
                onClick={() => scroll('left')}
                aria-label="Previous"
              >
                <i className="fa-solid fa-chevron-left"></i>
              </button>
              <button
                type="button"
                className="btn btn-dark rounded-circle"
                onClick={() => scroll('right')}
                aria-label="Next"
              >
                <i className="fa-solid fa-chevron-right"></i>
              </button>
            </div>
          )}
        </div>

        {/* Tabs - Always show all tabs */}
        <div className="d-flex gap-2 mb-4 flex-wrap">
          {TABS.map((tab) => {
            const isActive = tab.key === active;
            
            return (
              <button
                key={tab.key}
                type="button"
                className={`btn btn-sm rounded-pill px-4 ${
                  isActive ? "btn-dark" : "btn-light border"
                }`}
                onClick={() => setActive(tab.key)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* No Data State - Show message instead of hiding */}
        {currentProducts.length === 0 && (
          <div className="text-center py-5">
            <i className="fas fa-box-open fa-3x text-muted mb-3"></i>
            <p className="text-muted mb-0">No products found in this category.</p>
            <p className="text-muted small">Please check back later.</p>
          </div>
        )}

        {/* Products Slider */}
        {currentProducts.length > 0 && (
          <>
            <div
              ref={sliderRef}
              className="d-flex gap-3 overflow-auto pb-2"
              style={{
                scrollSnapType: "x mandatory",
                WebkitOverflowScrolling: "touch",
                scrollbarWidth: "thin"
              }}
            >
              {currentProducts.map((product) => (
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

            {/* View All Link */}
            {/* <div className="text-center mt-4">
              <Link 
                href={`/products?type=${active}`}
                className="btn btn-outline-dark rounded-pill px-4"
              >
                View All {TABS.find(t => t.key === active)?.label || 'Products'}
                <i className="fa-solid fa-arrow-right ms-2"></i>
              </Link>
            </div> */}
          </>
        )}
      </div>

      <style>{`
        .overflow-auto::-webkit-scrollbar {
          height: 6px;
        }
        .overflow-auto::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .overflow-auto::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 10px;
        }
        .overflow-auto::-webkit-scrollbar-thumb:hover {
          background: #555;
        }
      `}</style>
    </section>
  );
}
