"use client";

import { useRef, useState } from "react";
import ProductCard from "@/components/product/ProductCard";
import SectionTitle from "@/components/html/SectionTitle";

export default function FeaturedDeals({ initialDeals = [] }) {
  const [deals] = useState(initialDeals);
  const sliderRefs = useRef({}); // map of dealId -> DOM element

  const scrollByCards = (dealId, dir = 1) => {
    const el = sliderRefs.current[dealId];
    if (!el) return;
    const amount = Math.round(el.clientWidth * 0.9) * dir;
    el.scrollBy({ left: amount, behavior: "smooth" });
  };

  if (!deals || deals.length === 0) return null;

  return (
    <section className="py-4">
      <div className="container">
        {deals.map((deal) => {
          const [firstWord, ...rest] = (deal.title || "").split(" ");
          return (
            <div key={deal.id} className="mb-5">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <SectionTitle first={firstWord} highlight={rest.join(" ")} />
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-light border rounded-circle"
                    aria-label="Previous"
                    onClick={() => scrollByCards(deal.id, -1)}
                  >
                    <i className="fa-solid fa-chevron-left" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-dark rounded-circle"
                    aria-label="Next"
                    onClick={() => scrollByCards(deal.id, 1)}
                  >
                    <i className="fa-solid fa-chevron-right" />
                  </button>
                </div>
              </div>

              <div
                className="d-flex gap-3 overflow-auto py-4 hide-scrollbar"
                style={{ scrollSnapType: "x mandatory", WebkitOverflowScrolling: "touch" }}
                ref={(el) => (sliderRefs.current[deal.id] = el)}
              >
                {(deal.products || []).map((product) => (
                  <div
                    key={product.id}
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
          );
        })}
      </div>
    </section>
  );
}
