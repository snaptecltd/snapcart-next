// src/app/home/partials/FeaturedProducts.js
"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import ProductCard from "@/components/product/ProductCard";
import SectionTitle from "@/components/html/SectionTitle";
import ProductCardSkeleton from "@/components/skeleton/ProductCardSkeleton";
import { 
  getFeaturedProducts,
  getBestSellingProducts,
  getTopRatedProducts
} from "@/lib/api/global.service";

const TABS = [
  { key: "featured", label: "BEST DEALS", fetcher: getFeaturedProducts, useCache: true },
  { key: "best_selling", label: "TOP SELLING", fetcher: getBestSellingProducts, useCache: false },
  { key: "top_rated", label: "TOP RATED", fetcher: getTopRatedProducts, useCache: false },
];

export default function FeaturedProducts({ initialData }) {
  const [active, setActive] = useState("featured");
  const [loading, setLoading] = useState(false);
  const sliderRef = useRef(null);
  
  // State for products
  const [featuredProducts, setFeaturedProducts] = useState(initialData?.featured?.products || []);
  const [bestSellingProducts, setBestSellingProducts] = useState([]);
  const [topRatedProducts, setTopRatedProducts] = useState([]);
  
  // Track loading states for each tab
  const [tabLoading, setTabLoading] = useState({
    featured: false,
    best_selling: false,
    top_rated: false
  });
  
  // Track if tabs have been loaded
  const [loadedTabs, setLoadedTabs] = useState({
    featured: true,
    best_selling: false,
    top_rated: false
  });

  // Load best selling products
  const loadBestSellingProducts = async () => {
    if (loadedTabs.best_selling) return;
    setTabLoading(prev => ({ ...prev, best_selling: true }));
    try {
      const data = await getBestSellingProducts();
      const products = data?.products ?? [];
      setBestSellingProducts(products);
      setLoadedTabs(prev => ({ ...prev, best_selling: true }));
    } catch (error) {
      console.error("Failed to load best selling:", error);
      setBestSellingProducts([]);
    } finally {
      setTabLoading(prev => ({ ...prev, best_selling: false }));
    }
  };

  // Load top rated products
  const loadTopRatedProducts = async () => {
    if (loadedTabs.top_rated) return;
    setTabLoading(prev => ({ ...prev, top_rated: true }));
    try {
      const data = await getTopRatedProducts();
      const products = data?.products ?? [];
      setTopRatedProducts(products);
      setLoadedTabs(prev => ({ ...prev, top_rated: true }));
    } catch (error) {
      console.error("Failed to load top rated:", error);
      setTopRatedProducts([]);
    } finally {
      setTabLoading(prev => ({ ...prev, top_rated: false }));
    }
  };

  // Handle tab change
  const handleTabChange = async (tabKey) => {
    setActive(tabKey);
    if (tabKey === 'best_selling') {
      await loadBestSellingProducts();
    } else if (tabKey === 'top_rated') {
      await loadTopRatedProducts();
    }
  };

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
  const isLoading = tabLoading[active];

  // Don't hide the component even if no products
  // Just show appropriate message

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
            const isLoadingThis = tabLoading[tab.key];
            
            return (
              <button
                key={tab.key}
                type="button"
                className={`btn btn-sm rounded-pill px-4 ${
                  isActive ? "btn-dark" : "btn-light border"
                }`}
                onClick={() => handleTabChange(tab.key)}
                disabled={isLoadingThis}
              >
                {tab.label}
                {isLoadingThis && (
                  <span className="ms-2">
                    <i className="fas fa-spinner fa-spin"></i>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Loading State */}
        {isLoading && (
          <ProductCardSkeleton count={5} />
        )}

        {/* No Data State - Show message instead of hiding */}
        {!isLoading && currentProducts.length === 0 && (
          <div className="text-center py-5">
            <i className="fas fa-box-open fa-3x text-muted mb-3"></i>
            <p className="text-muted mb-0">No products found in this category.</p>
            <p className="text-muted small">Please check back later.</p>
          </div>
        )}

        {/* Products Slider */}
        {!isLoading && currentProducts.length > 0 && (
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