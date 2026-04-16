"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { getGlobalConfig, getBusinessPages } from "@/lib/api/global.service";
import { useEffect, useState } from "react";

export default function Footer() {
  const [config, setConfig] = useState(null);
  const [businessPages, setBusinessPages] = useState([]);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch both in parallel
        const [configData, pagesData] = await Promise.all([
          getGlobalConfig(),
          getBusinessPages()
        ]);
        setConfig(configData);
        setBusinessPages(pagesData);
      } catch (error) {
        console.error("Error fetching footer data:", error);
      }
    }

    fetchData();
  }, []);

  // Show skeleton loader while data is being fetched
  if (!config) {
    return (
      <footer className="bg-black text-light pt-5 mt-5">
        <div className="container">
          {/* Top Section Skeleton */}
          <div className="row g-4">
            {/* Brand / Logo Skeleton */}
            <div className="col-12 col-md-6 col-lg-3">
              <div className="mb-3">
                <div className="skeleton-box" style={{ width: "140px", height: "40px" }}></div>
              </div>
              <div className="skeleton-box" style={{ width: "200px", height: "28px", marginBottom: "16px" }}></div>
              <div className="skeleton-box" style={{ width: "100%", height: "60px" }}></div>
            </div>

            {/* Quick Links Skeleton */}
            <div className="col-6 col-md-6 col-lg-3">
              <div className="skeleton-box" style={{ width: "120px", height: "24px", marginBottom: "16px" }}></div>
              <div className="skeleton-box" style={{ width: "100px", height: "20px", marginBottom: "12px" }}></div>
              <div className="skeleton-box" style={{ width: "80px", height: "20px", marginBottom: "12px" }}></div>
              <div className="skeleton-box" style={{ width: "140px", height: "20px", marginBottom: "12px" }}></div>
              <div className="skeleton-box" style={{ width: "130px", height: "20px", marginBottom: "12px" }}></div>
              <div className="skeleton-box" style={{ width: "110px", height: "20px", marginBottom: "12px" }}></div>
              <div className="skeleton-box" style={{ width: "120px", height: "20px", marginBottom: "12px" }}></div>
              <div className="skeleton-box" style={{ width: "100px", height: "20px" }}></div>
            </div>

            {/* Other Skeleton */}
            <div className="col-6 col-md-6 col-lg-3">
              <div className="skeleton-box" style={{ width: "80px", height: "24px", marginBottom: "16px" }}></div>
              <div className="skeleton-box" style={{ width: "120px", height: "20px", marginBottom: "12px" }}></div>
              <div className="skeleton-box" style={{ width: "100px", height: "20px", marginBottom: "12px" }}></div>
              <div className="skeleton-box" style={{ width: "140px", height: "20px", marginBottom: "12px" }}></div>
            </div>

            {/* Location Skeleton */}
            <div className="col-12 col-md-6 col-lg-3">
              <div className="skeleton-box" style={{ width: "100px", height: "24px", marginBottom: "16px" }}></div>
              <div className="skeleton-box" style={{ width: "100%", height: "60px", marginBottom: "16px" }}></div>
              <div className="skeleton-box" style={{ width: "90%", height: "50px", marginBottom: "12px" }}></div>
              <div className="skeleton-box" style={{ width: "90%", height: "50px" }}></div>
            </div>
          </div>

          {/* Middle Section Skeleton */}
          <hr className="border-secondary my-4" />
          <div className="row g-4">
            <div className="skeleton-box" style={{ width: "100%", height: "40px" }}></div>
          </div>
          <hr className="border-secondary my-4" />

          {/* Contact Section Skeleton */}
          <div className="row g-4 align-items-center">
            <div className="col-12 col-md-6">
              <div className="skeleton-box" style={{ width: "180px", height: "24px", marginBottom: "12px" }}></div>
              <div className="skeleton-box" style={{ width: "200px", height: "20px", marginBottom: "8px" }}></div>
              <div className="skeleton-box" style={{ width: "220px", height: "20px", marginBottom: "8px" }}></div>
              <div className="skeleton-box" style={{ width: "150px", height: "20px" }}></div>
            </div>
            <div className="col-12 col-md-6 text-md-end">
              <div className="skeleton-box" style={{ width: "250px", height: "20px", marginBottom: "12px", marginLeft: "auto" }}></div>
              <div className="skeleton-box" style={{ width: "200px", height: "24px", marginLeft: "auto" }}></div>
            </div>
          </div>

          {/* Bottom Skeleton */}
          <hr className="border-secondary my-4" />
        </div>
        
        <div className="container-fluid bg-light py-2">
          <div className="text-center">
            <div className="skeleton-box d-inline-block" style={{ width: "300px", height: "30px" }}></div>
          </div>
        </div>
        
        <div className="container-fluid bg-black py-3">
          <div className="text-center">
            <div className="skeleton-box d-inline-block" style={{ width: "250px", height: "16px" }}></div>
          </div>
        </div>

        {/* Add skeleton CSS styles */}
        <style>{`
          .skeleton-box {
            background: linear-gradient(
              90deg,
              #2a2a2a 25%,
              #3a3a3a 50%,
              #2a2a2a 75%
            );
            background-size: 200% 100%;
            animation: shimmer 1.5s infinite;
            border-radius: 4px;
          }
          
          @keyframes shimmer {
            0% {
              background-position: 200% 0;
            }
            100% {
              background-position: -200% 0;
            }
          }
        `}</style>
      </footer>
    );
  }

  const socialMedias = Array.isArray(config?.social_media)
    ? config.social_media.filter((s) => s.active_status === 1)
    : [];

  return (
    <footer className="bg-black text-light pt-5 mt-5">
      <div className="container">
        {/* Top Section */}
        <div className="row g-4">
          {/* Brand / Logo */}
          <div className="col-12 col-md-6 col-lg-3">
            {/* --- Use company logo and name from config --- */}
            <div className="mb-3">
              {config?.company_logo?.path && (
                <img
                  src={config.company_logo.path}
                  alt={config?.company_name || "Logo"}
                  width={140}
                  height={40}
                  style={{ objectFit: "contain", padding: 4 }}
                />
              )}
            </div>
            <h4 className="fw-bold mb-3">
              {config?.company_name || "Snapcart"}
            </h4>
            <p className="text-secondary small">
              Your trusted online shopping destination for quality products
              and reliable service.
            </p>
          </div>

          {/* Quick Links */}
          <div className="col-6 col-md-6 col-lg-3">
            <h6 className="fw-semibold mb-3">QUICK LINKS</h6>
            <ul className="list-unstyled small">
              <li><Link href="/page/contact-us" className="text-secondary text-decoration-none">Contact Us</Link></li>
              <li><Link href="/page/faq" className="text-secondary text-decoration-none">FAQs</Link></li>
              <li>
                <Link href="/category?product_type=featured_product" className="text-secondary text-decoration-none">
                  Featured Products
                </Link>
              </li>
              <li>
                <Link href="/category?product_type=best_selling_products" className="text-secondary text-decoration-none">
                  Best Selling Product
                </Link>
              </li>
              <li>
                <Link href="/category?product_type=latest_products" className="text-secondary text-decoration-none">
                  Latest Products
                </Link>
              </li>
              <li>
                <Link href="/category?product_type=top_rated_product" className="text-secondary text-decoration-none">
                  Top Rated Product
                </Link>
              </li>
              <li><Link href="/order/tracking" className="text-secondary text-decoration-none">Track Order</Link></li>
            </ul>
          </div>

          {/* Other */}
          <div className="col-6 col-md-6 col-lg-3">
            <h6 className="fw-semibold mb-3">OTHER</h6>
            <ul className="list-unstyled small">
              {businessPages.map((page) => (
                <li key={page.id}>
                  <Link href={`/page/${page.slug}`} className="text-secondary text-decoration-none">
                    {page.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="col-12 col-md-6 col-lg-3">
            <h6 className="fw-semibold mb-3">LOCATION</h6>
            <p className="text-secondary small">
              Our company outlets are located across various prime locations to
              serve you better.
            </p>
            <ul className="list-unstyled small">
              {Array.isArray(config?.company_outlets) &&
                config.company_outlets.map((outlet, index) => (
                  <li key={index} className="text-secondary d-flex align-items-start mb-2">
                   <span><i className="fas fa-map-marker-alt me-2"></i></span>
                   <div className="d-flex flex-column">
                    <Link href={`/store-location/${outlet.slug || "#"}`} className="text-secondary text-decoration-none fw-semibold"> {outlet.store_name}</Link>
                    <small style={{ fontSize: "12px" }}> {outlet.address}</small>
                    </div>
                  </li>
                ))}
            </ul>
          </div>
        </div>

        {/* Middle Section */}
        <hr className="border-secondary my-4" />
        <div className="row g-4">
          <Image src="/images/ssl-commerce2.png" alt="Payment Methods" width={0} height={40} style={{ width: "100%", height: "auto" }}
                sizes="100vw" />
        </div>
        <hr className="border-secondary my-4" />

        <div className="row g-4 align-items-center">
          {/* Contact */}
          <div className="col-12 col-md-6">
            <h6 className="fw-semibold mb-2">Start A Conversation</h6>
            <p className="small text-secondary mb-1">
              <i className="fas fa-phone-alt me-2"></i> {config?.company_phone || "+8801330011588"}
            </p>
            <p className="small text-secondary mb-1">
              <i className="fas fa-envelope me-2"></i> {config?.company_email || "rsminternationalbd@gmail.com"}
            </p>
            <p className="small text-secondary mb-0">
              <Link href="/customer/support" className="text-light text-decoration-none me-2" title="Support Ticket">
                <i className="fas fa-headset me-1"></i> Support Ticket
              </Link>
            </p>
          </div>

          {/* Address + Social */}
          <div className="col-12 col-md-6 text-md-end">
            <p className="small text-secondary mb-2">
              <i className="fas fa-map-marker-alt me-2"></i>
              {config?.company_address || config?.company_outlets?.[0]?.address || "Dhaka - 1213"}
            </p>

            <div className="d-flex justify-content-md-end gap-3" id="footer-social-medias">
              {socialMedias.map((s) => {
                // Convert any 'fa fa-' to 'fab fa-' in the icon class
                let iconClass = s.icon || "fa-globe";
                iconClass = iconClass.replace(/^fa fa-/, "fab fa-");
                return (
                  <a
                    key={s.id}
                    href={s.link || "#"}
                    className="text-light"
                    target="_blank"
                    rel="noopener noreferrer"
                    title={s.name}
                  >
                    <i className={iconClass}></i>
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom */}
        <hr className="border-secondary my-4" />
      </div>
      <div className="container-fluid bg-light py-2">
        <div className="text-center">
          <div className="text-secondary">
            <Link href="https://snaptec.ltd/portfolio/snapcart" className="text-light text-decoration-none" target="_blank" rel="noopener noreferrer">
              <img src="/images/snapcart.png" alt="Snaptec Logo" style={{ marginBottom: "-2px", height: "20px" }} />
            </Link>&nbsp;
            developed by
            <Link href="https://snaptec.ltd" className="text-light text-decoration-none" target="_blank" rel="noopener noreferrer">
              <img src="/images/snaptec-logo.png" alt="Snaptec Logo" style={{ marginBottom: "-2px", height: "30px" }} />
            </Link>
          </div>
        </div>
      </div>
      <div className="container-fluid bg-black py-3">
        <div className="text-center">
          <small className="text-secondary">
            {config?.company_copyright_text || "© 2026 Snapcart. All rights reserved."}
          </small>
        </div>
      </div>
    </footer>
  );
}