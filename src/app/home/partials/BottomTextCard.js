// src/app/home/partials/BottomTextCard.js
"use client";

import { useEffect, useState } from "react";
import SectionTitle from "@/components/html/SectionTitle";

export default function BottomTextCard({ initialCards = [], initialBanners = [] }) {
  const [cards, setCards] = useState(initialCards);
  const [banners, setBanners] = useState(initialBanners);

  // If no data, don't render
  if (!cards || cards.length === 0) {
    return null;
  }

  return (
    <section className="py-4">
      <div className="container">
        {/* Row for the bottom text cards */}
        <div className="row g-4 d-flex align-items-stretch mb-3">
          {/* First Row - Card 1 */}
          <div className="col-12 col-md-4 mb-2">
            <div
              className="p-4 rounded-3 h-100"
              style={{ 
                backgroundColor: cards[0]?.background || "#FFEBD5",
                transition: "transform 0.2s ease",
                cursor: cards[0]?.url ? "pointer" : "default"
              }}
              onClick={() => {
                if (cards[0]?.url) {
                  window.open(cards[0].url, '_blank');
                }
              }}
              onMouseEnter={(e) => {
                if (cards[0]?.url) {
                  e.currentTarget.style.transform = "translateY(-4px)";
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              {cards[0]?.icon && (
                <i className={`${cards[0].icon} fa-2x mb-3`} style={{ color: "#F67535" }}></i>
              )}
              <h5 className="fw-semibold mb-2">{cards[0]?.title}</h5>
              <p className="text-muted small mb-0">{cards[0]?.description}</p>
            </div>
          </div>

          {/* First Row - Banner Carousel */}
          <div className="col-12 col-md-4 mb-2">
            <div className="position-relative overflow-hidden rounded-3 shadow-sm h-100" style={{ minHeight: 200 }}>
              {banners.length > 0 ? (
                <div id="bottomTextBannerCarousel" className="carousel slide h-100" data-bs-ride="carousel">
                  <div className="carousel-inner h-100">
                    {banners.map((banner, idx) => (
                      <div
                        className={`carousel-item h-100${idx === 0 ? " active" : ""}`}
                        key={banner.id || idx}
                      >
                        <a href={banner.url || "#"} target="_blank" rel="noopener noreferrer" className="d-block h-100">
                          <img
                            src={banner.photo_full_url?.path || banner.image || "/placeholder-banner.jpg"}
                            alt={banner.title || "Banner"}
                            className="w-100 h-100"
                            style={{
                              objectFit: "cover",
                              borderRadius: "0.5rem"
                            }}
                            loading="lazy"
                            onError={(e) => {
                              e.target.src = "/placeholder-banner.jpg";
                            }}
                          />
                        </a>
                      </div>
                    ))}
                  </div>
                  
                  {/* Carousel indicators */}
                  {banners.length > 1 && (
                    <div className="carousel-indicators" style={{ bottom: 8 }}>
                      {banners.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          data-bs-target="#bottomTextBannerCarousel"
                          data-bs-slide-to={idx}
                          className={idx === 0 ? "active" : ""}
                          aria-current={idx === 0 ? "true" : undefined}
                          aria-label={`Slide ${idx + 1}`}
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            margin: "0 4px"
                          }}
                        />
                      ))}
                    </div>
                  )}
                  
                  {/* Navigation buttons */}
                  {banners.length > 1 && (
                    <>
                      <button 
                        className="carousel-control-prev" 
                        type="button" 
                        data-bs-target="#bottomTextBannerCarousel" 
                        data-bs-slide="prev" 
                        style={{ width: 32, opacity: 0.7 }}
                      >
                        <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                        <span className="visually-hidden">Previous</span>
                      </button>
                      <button 
                        className="carousel-control-next" 
                        type="button" 
                        data-bs-target="#bottomTextBannerCarousel" 
                        data-bs-slide="next" 
                        style={{ width: 32, opacity: 0.7 }}
                      >
                        <span className="carousel-control-next-icon" aria-hidden="true"></span>
                        <span className="visually-hidden">Next</span>
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div
                  className="d-flex justify-content-center align-items-center bg-light rounded-3"
                  style={{ height: "100%", minHeight: 200 }}
                >
                  <div className="text-center">
                    <i className="fas fa-image fa-2x text-muted mb-2"></i>
                    <p className="text-muted small mb-0">No Banner Available</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* First Row - Card 2 */}
          <div className="col-12 col-md-4 mb-2">
            <div
              className="p-4 rounded-3 h-100"
              style={{ 
                backgroundColor: cards[1]?.background || "#FFE9F0",
                transition: "transform 0.2s ease",
                cursor: cards[1]?.url ? "pointer" : "default"
              }}
              onClick={() => {
                if (cards[1]?.url) {
                  window.open(cards[1].url, '_blank');
                }
              }}
              onMouseEnter={(e) => {
                if (cards[1]?.url) {
                  e.currentTarget.style.transform = "translateY(-4px)";
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              {cards[1]?.icon && (
                <i className={`${cards[1].icon} fa-2x mb-3`} style={{ color: "#F67535" }}></i>
              )}
              <h5 className="fw-semibold mb-2">{cards[1]?.title}</h5>
              <p className="text-muted small mb-0">{cards[1]?.description}</p>
            </div>
          </div>
        </div>

        {/* Second Row */}
        <div className="row g-4 d-flex align-items-stretch">
          {/* Card 3 */}
          <div className="col-12 col-md-4 mb-2">
            <div
              className="p-4 rounded-3 h-100"
              style={{ 
                backgroundColor: cards[2]?.background || "#FFF6D5",
                transition: "transform 0.2s ease",
                cursor: cards[2]?.url ? "pointer" : "default"
              }}
              onClick={() => {
                if (cards[2]?.url) {
                  window.open(cards[2].url, '_blank');
                }
              }}
              onMouseEnter={(e) => {
                if (cards[2]?.url) {
                  e.currentTarget.style.transform = "translateY(-4px)";
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              {cards[2]?.icon && (
                <i className={`${cards[2].icon} fa-2x mb-3`} style={{ color: "#F67535" }}></i>
              )}
              <h5 className="fw-semibold mb-2">{cards[2]?.title}</h5>
              <p className="text-muted small mb-0">{cards[2]?.description}</p>
            </div>
          </div>

          {/* Card 4 */}
          <div className="col-12 col-md-4 mb-2">
            <div
              className="p-4 rounded-3 h-100"
              style={{ 
                // backgroundColor: cards[3]?.background || "#FFE6E5",
                backgroundColor: "#FFE6E5",
                transition: "transform 0.2s ease",
                cursor: cards[3]?.url ? "pointer" : "default"
              }}
              onClick={() => {
                if (cards[3]?.url) {
                  window.open(cards[3].url, '_blank');
                }
              }}
              onMouseEnter={(e) => {
                if (cards[3]?.url) {
                  e.currentTarget.style.transform = "translateY(-4px)";
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              {cards[3]?.icon && (
                <i className={`${cards[3].icon} fa-2x mb-3`} style={{ color: "#F67535" }}></i>
              )}
              <h5 className="fw-semibold mb-2">{cards[3]?.title}</h5>
              <p className="text-muted small mb-0">{cards[3]?.description}</p>
            </div>
          </div>

          {/* Card 5 */}
          <div className="col-12 col-md-4 mb-2">
            <div
              className="p-4 rounded-3 h-100"
              style={{ 
                backgroundColor: cards[4]?.background || "#E7FFE7",
                transition: "transform 0.2s ease",
                cursor: cards[4]?.url ? "pointer" : "default"
              }}
              onClick={() => {
                if (cards[4]?.url) {
                  window.open(cards[4].url, '_blank');
                }
              }}
              onMouseEnter={(e) => {
                if (cards[4]?.url) {
                  e.currentTarget.style.transform = "translateY(-4px)";
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              {cards[4]?.icon && (
                <i className={`${cards[4].icon} fa-2x mb-3`} style={{ color: "#F67535" }}></i>
              )}
              <h5 className="fw-semibold mb-2">{cards[4]?.title}</h5>
              <p className="text-muted small mb-0">{cards[4]?.description}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}