// src/app/home/partials/NewArrivalProducts.js
"use client";

import { useRef } from "react";
import ProductCard from "@/components/product/ProductCard";
import SectionTitle from "@/components/html/SectionTitle";

export default function NewArrivalProducts({ initialProducts = [] }) {
  const sliderRef = useRef(null);

  const scrollByCards = (dir = 1) => {
    const el = sliderRef.current;
    if (!el) return;
    const amount = Math.round(el.clientWidth * 0.9) * dir;
    el.scrollBy({ left: amount, behavior: "smooth" });
  };

  // If no products, don't render
  if (!initialProducts || initialProducts.length === 0) {
    return null;
  }

  return (
    <section className="py-4 py-md-5">
      <div className="container">
        {/* New Arrival Products Section */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <SectionTitle first="New" highlight="Arrivals" />

          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-light border rounded-circle"
              aria-label="Previous"
              onClick={() => scrollByCards(-1)}
            >
              <i className="fa-solid fa-chevron-left" />
            </button>
            <button
              type="button"
              className="btn btn-dark rounded-circle"
              aria-label="Next"
              onClick={() => scrollByCards(1)}
            >
              <i className="fa-solid fa-chevron-right" />
            </button>
          </div>
        </div>

        {/* Product Cards Slider */}
        <div
          className="d-flex gap-3 overflow-auto py-4 hide-scrollbar"
          style={{
            scrollSnapType: "x mandatory",
            WebkitOverflowScrolling: "touch",
          }}
          ref={sliderRef}
        >
          {initialProducts.map((product) => (
            <div
              key={`product-${product.id}`}
              style={{
                minWidth: 260,
                maxWidth: 260,
                scrollSnapAlign: "start",
              }}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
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