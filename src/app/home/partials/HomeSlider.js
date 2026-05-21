// src/app/home/partials/HomeSlider.js
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSwipeable } from "react-swipeable";
import styles from "./HomeSlider.module.css"; // Import CSS Module

// Skeleton component for loading state
function Skeleton() {
  return (
    <div className="row g-3 mb-3 align-items-stretch">
      {/* LEFT: Skeleton Carousel */}
      <div className="col-12 col-lg-8 p-0 d-flex">
        <div
          className={`${styles.homeSliderMain} rounded-3 w-100`}
          style={{ background: "#f3f3f3" }}
        />
      </div>
      {/* RIGHT: Skeleton Side Banners */}
      <div className="col-12 col-lg-4 d-none d-lg-flex flex-column gap-3">
        <div className="d-flex flex-column gap-3 h-100">
          <div
            className={`${styles.homeSliderSide} rounded-3 w-100 flex-fill`}
            style={{ background: "#f3f3f3" }}
          />
          <div
            className={`${styles.homeSliderSide} rounded-3 w-100 flex-fill`}
            style={{ background: "#f3f3f3" }}
          />
        </div>
      </div>
    </div>
  );
}

export default function HomeSlider({ initialData }) {
  const [isClient, setIsClient] = useState(false);
  const [sliders] = useState(initialData?.sliders || []);
  const [sidebanners] = useState(initialData?.sidebanners || []);
  const carouselRef = useRef(null);
  const carouselInstanceRef = useRef(null);

  // Initialize client-side state
  useEffect(() => {
    setIsClient(true);
  }, []);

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

  // Show skeleton if no data
  const hasNoData = sliders.length === 0 || sidebanners.length < 2;
  
  if (hasNoData) {
    return <Skeleton />;
  }

  return (
    <div className="row g-3 mb-3 align-items-stretch">
      {/* LEFT: Carousel - Full width on mobile */}
      <div className="col-12 col-lg-8 p-0 d-flex">
        <div
          {...handlers}
          ref={carouselRef}
          id="homeCarousel"
          className={`${styles.homeSliderMain} carousel slide position-relative w-100`}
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
                      width={1280}
                      height={560}
                      loading={idx === 0 ? "eager" : "lazy"}
                      fetchPriority={idx === 0 ? "high" : "auto"}
                      decoding="async"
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
      {sidebanners.length > 0 && (
        <div className="col-12 col-lg-4 d-none d-lg-flex flex-column gap-3">
          <div className="d-flex flex-column gap-3 h-100">          
            {sidebanners.map((banner, idx) => (
              <Link 
                href={banner.url || "/product/galaxy-watch"} 
                className="flex-fill d-block" 
                key={banner.id || idx}
              >
                <div className={`${styles.homeSliderSide} position-relative w-100 home-slider-banner`}>
                  <img
                    src={banner.photo_full_url?.path || banner.image || "/side1.webp"}
                    alt={banner.title || "Side Banner"}
                    className="rounded-3 object-fit-contain"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      display: "block",
                    }}
                    width={640}
                    height={280}
                    loading="lazy"
                    decoding="async"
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
      {sidebanners.length > 0 && (
        <div className="col-12 d-lg-none mt-3">
          <div className="row g-3">
            {sidebanners.map((banner, idx) => (
              <div className="col-6" key={banner.id || idx}>
                <Link href={banner.url || "/product/galaxy-watch"}>
                  <div className={`${styles.homeSliderMobileSide} position-relative w-100`}>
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
                      width={640}
                      height={360}
                      loading="lazy"
                      decoding="async"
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
  );
}
