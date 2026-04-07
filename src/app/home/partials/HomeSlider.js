"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSwipeable } from "react-swipeable";
import { getMainBanners } from "@/lib/api/global.service";
import { useAutoCacheUpdate } from "@/hooks/useAutoCacheUpdate";
import styles from "./HomeSlider.module.css"; // Import CSS Module

// Skeleton component for loading state
function Skeleton() {
  return (
    <div className="row g-3 mb-3 align-items-stretch">
      {/* LEFT: Skeleton Carousel */}
      <div className="col-12 col-md-8 col-lg-8 p-0 d-flex">
        <div
          className="rounded-3 w-100"
          style={{
            aspectRatio: "16/7",
            background: "#f3f3f3",
            minHeight: 320,
            height: "100%",
          }}
        />
      </div>
      {/* RIGHT: Skeleton Side Banners */}
      <div className="col-12 col-md-4 col-lg-4 d-flex flex-column gap-3 justify-content-between" style={{ height: "100%" }}>
        <div className="d-flex flex-column gap-3 h-100" style={{ height: "100%" }}>
          <div
            className="rounded-3 w-100 flex-fill"
            style={{
              aspectRatio: "16/7",
              background: "#f3f3f3",
              minHeight: 0,
              height: "calc(50% - 0.75rem)",
            }}
          />
          <div
            className="rounded-3 w-100 flex-fill"
            style={{
              aspectRatio: "16/7",
              background: "#f3f3f3",
              minHeight: 0,
              height: "calc(50% - 0.75rem)",
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default function HomeSlider({ initialData }) {
  const [isClient, setIsClient] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [sliders, setSliders] = useState(initialData?.sliders || []);
  const [sidebanners, setSidebanners] = useState(initialData?.sidebanners || []);
  const carouselRef = useRef(null);
  const carouselInstanceRef = useRef(null);

  // Auto-update for main banners
  const { isUpdating } = useAutoCacheUpdate(
    'main-banners',
    async (forceRefresh) => {
      const data = await getMainBanners(forceRefresh);
      const newSliders = Array.isArray(data?.sliders) 
        ? data.sliders 
        : data?.sliders 
          ? [data.sliders] 
          : [];
      const newSidebanners = Object.values(data?.sidebanners || {}).slice(0, 2);
      
      setSliders(newSliders);
      setSidebanners(newSidebanners);
      
      return { sliders: newSliders, sidebanners: newSidebanners };
    },
    {
      debounceMs: 100,
      enablePolling: true,
      pollInterval: 30000,
      showToast: false
    }
  );

  // Initialize client-side state
  useEffect(() => {
    setIsClient(true);
    checkMobile();
    
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const checkMobile = () => {
    setIsMobile(window.innerWidth <= 991);
  };

  // Initialize Bootstrap carousel only on client side
  useEffect(() => {
    if (!isClient || !carouselRef.current || sliders.length === 0) return;

    const initCarousel = async () => {
      const { Carousel } = await import('bootstrap');
      const carouselElement = carouselRef.current;
      
      if (carouselElement) {
        if (carouselInstanceRef.current) {
          carouselInstanceRef.current.dispose();
        }
        
        carouselInstanceRef.current = new Carousel(carouselElement, {
          interval: 4000,
          ride: 'carousel'
        });
      }
    };

    initCarousel();
    
    return () => {
      if (carouselInstanceRef.current) {
        carouselInstanceRef.current.dispose();
        carouselInstanceRef.current = null;
      }
    };
  }, [isClient, sliders]);

  const handlers = useSwipeable({
    onSwipedLeft: () => {
      if (carouselRef.current) {
        const nextBtn = carouselRef.current.querySelector("[data-bs-slide='next']");
        if (nextBtn) nextBtn.click();
      }
    },
    onSwipedRight: () => {
      if (carouselRef.current) {
        const prevBtn = carouselRef.current.querySelector("[data-bs-slide='prev']");
        if (prevBtn) prevBtn.click();
      }
    },
    trackMouse: true,
    preventScrollOnSwipe: true,
  });

  // Show skeleton only if no data and not updating
  const hasNoData = sliders.length === 0 || sidebanners.length < 2;
  
  if (hasNoData && !isUpdating) {
    return <Skeleton />;
  }

  return (
    <>
      {/* Updating indicator */}
      {isUpdating && (
        <div className="position-fixed top-0 end-0 m-3 z-3" style={{ zIndex: 9999 }}>
          <div className="bg-primary text-white rounded-pill px-3 py-1 small shadow">
            <i className="fas fa-sync-alt fa-spin me-1"></i>
            Updating Banners...
          </div>
        </div>
      )}
      
      <div className="row g-3 mb-3">
        {/* LEFT: Carousel - Full width on mobile */}
        <div className={`${isMobile ? 'col-12' : 'col-12 col-md-8 col-lg-8 p-0'}`}>
          <div
            {...handlers}
            ref={carouselRef}
            id="homeCarousel"
            className="carousel slide position-relative"
            data-bs-ride="carousel"
            style={{
              cursor: "grab",
              userSelect: "none",
            }}
          >
            <div className="carousel-inner rounded-3 h-100">
              {sliders.map((slide, idx) => (
                <div
                  key={slide.id || idx}
                  className={`carousel-item${idx === 0 ? " active" : ""} h-100`}
                >
                  <Link href={slide.link || "/"} className="d-block h-100">
                    <div className="position-relative w-100 h-100">
                      <img
                        src={slide.photo_full_url?.path || slide.image || "/slider1.webp"}
                        alt={slide.title || "Banner"}
                        className="rounded-3"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                        }}
                        loading="lazy"
                        onError={(e) => {
                          e.target.src = "/slider1.webp";
                        }}
                      />
                    </div>
                  </Link>
                </div>
              ))}
            </div>

            {/* Carousel Indicators */}
            {sliders.length > 1 && (
              <div className="carousel-indicators">
                {sliders.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    data-bs-target="#homeCarousel"
                    data-bs-slide-to={idx}
                    className={idx === 0 ? "active" : ""}
                    aria-current={idx === 0 ? "true" : undefined}
                    aria-label={`Slide ${idx + 1}`}
                  />
                ))}
              </div>
            )}

            {/* Custom controls with CSS Module */}
            {sliders.length > 1 && (
              <>
                <button
                  className={`carousel-control-prev ${styles.customCarouselControl}`}
                  type="button"
                  data-bs-target="#homeCarousel"
                  data-bs-slide="prev"
                  aria-label="Previous"
                >
                  <i className="fa-solid fa-chevron-left" style={{ color: "#292929" }}></i>
                </button>

                <button
                  className={`carousel-control-next ${styles.customCarouselControl}`}
                  type="button"
                  data-bs-target="#homeCarousel"
                  data-bs-slide="next"
                  aria-label="Next"
                >
                  <i className="fa-solid fa-chevron-right" style={{ color: "#292929" }}></i>
                </button>
              </>
            )}
          </div>
        </div>

        {/* RIGHT: Two Banners - Desktop */}
        {!isMobile && sidebanners.length > 0 && (
          <div className="col-12 col-md-4 col-lg-4 d-flex flex-column gap-3">
            <div className="d-flex flex-row flex-md-column gap-3">          
              {sidebanners.map((banner, idx) => (
                <Link 
                  href={banner.link || "/product/galaxy-watch"} 
                  className="flex-fill" 
                  key={banner.id || idx}
                >
                  <div className="position-relative w-100 home-slider-banner">
                    <img
                      src={banner.photo_full_url?.path || banner.image || "/side1.webp"}
                      alt={banner.title || "Side Banner"}
                      className="rounded-3 object-fit-contain"
                      style={{
                        width: "100%",
                        height: "100%",
                        minHeight: "156px",
                        objectFit: "contain",
                        display: "block",
                      }}
                      loading="lazy"
                      onError={(e) => {
                        e.target.src = "/side1.webp";
                      }}
                    />
                  </div>
                </Link>          
              ))}
            </div>
          </div>
        )}
        
        {/* Mobile: Side banners below carousel */}
        {isMobile && sidebanners.length > 0 && (
          <div className="col-12 mt-3">
            <div className="row g-3">
              {sidebanners.map((banner, idx) => (
                <div className="col-6" key={banner.id || idx}>
                  <Link href={banner.link || "/product/galaxy-watch"}>
                    <div className="position-relative w-100">
                      <img
                        src={banner.photo_full_url?.path || banner.image || "/side1.webp"}
                        alt={banner.title || "Side Banner"}
                        className="rounded-3"
                        style={{
                          width: "100%",
                          height: "auto",
                          aspectRatio: "16/9",
                          objectFit: "cover",
                          display: "block",
                        }}
                        loading="lazy"
                        onError={(e) => {
                          e.target.src = "/side1.webp";
                        }}
                      />
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}