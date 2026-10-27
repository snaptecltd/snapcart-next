import Image from "next/image";
import Link from "next/link";
import { getFooterData } from "@/lib/api/global.service";

function normalizeList(value) {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  return [];
}

export default async function Footer() {
  let config = null;
  let businessPages = [];

  try {
    const data = await getFooterData();
    config = data?.config?.data || data?.config || null;
    businessPages = normalizeList(data?.businessPages);
  } catch (error) {
    console.error("Error fetching footer data:", error);
  }

  const socialMedias = Array.isArray(config?.social_media)
    ? config.social_media.filter((s) => Number(s.active_status) === 1)
    : [];

  return (
    <footer className="bg-black text-light pt-5 mt-5">
      <div className="container">
        <div className="row g-4">
          <div className="col-12 col-md-6 col-lg-3">
            <div className="mb-3" style={{ width: 140, height: 40 }}>
              {config?.company_logo?.path && (
                <img
                  src={config.company_logo.path}
                  alt={config?.company_name || "Logo"}
                  width={140}
                  height={40}
                  style={{ objectFit: "contain", padding: 4 }}
                  loading="lazy"
                />
              )}
            </div>
            <h4 className="fw-bold mb-3">
              {config?.company_name || "Snapcart"}
            </h4>
            <p className="text-secondary small">
              Your trusted online shopping destination for quality products and reliable service.
            </p>
          </div>

          <div className="col-6 col-md-6 col-lg-3">
            <h6 className="fw-semibold mb-3">QUICK LINKS</h6>
            <ul className="list-unstyled small">
              <li><Link href="/page/contact-us" className="text-secondary text-decoration-none">Contact Us</Link></li>
              <li><Link href="/page/faq" className="text-secondary text-decoration-none">FAQs</Link></li>
              <li><Link href="/sitemap" className="text-secondary text-decoration-none">Sitemap</Link></li>
              <li><Link href="/category?product_type=featured_product" className="text-secondary text-decoration-none">Featured Products</Link></li>
              <li><Link href="/category?product_type=best_selling_products" className="text-secondary text-decoration-none">Best Selling Product</Link></li>
              <li><Link href="/category?product_type=latest_products" className="text-secondary text-decoration-none">Latest Products</Link></li>
              <li><Link href="/category?product_type=top_rated_product" className="text-secondary text-decoration-none">Top Rated Product</Link></li>
              <li><Link href="/order/tracking" className="text-secondary text-decoration-none">Track Order</Link></li>
            </ul>
          </div>

          <div className="col-6 col-md-6 col-lg-3">
            <h6 className="fw-semibold mb-3">OTHER</h6>
            <ul className="list-unstyled small">
              {businessPages.map((page) => (
                <li key={page.id || page.slug}>
                  <Link href={`/business-page/${page.slug}`} className="text-secondary text-decoration-none">
                    {page.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-12 col-md-6 col-lg-3">
            <h6 className="fw-semibold mb-3">LOCATION</h6>
            <p className="text-secondary small">
              Our company outlets are located across various prime locations to serve you better.
            </p>
            <ul className="list-unstyled small">
              {Array.isArray(config?.company_outlets) &&
                config.company_outlets.map((outlet, index) => (
                  <li key={outlet.id || index} className="text-secondary d-flex align-items-start mb-2">
                    <span><i className="fas fa-map-marker-alt me-2" /></span>
                    <div className="d-flex flex-column">
                      <Link href={`/store-location/${outlet.slug || "#"}`} className="text-secondary text-decoration-none fw-semibold">
                        {outlet.store_name}
                      </Link>
                      <small style={{ fontSize: "12px" }}>{outlet.address}</small>
                    </div>
                  </li>
                ))}
            </ul>
          </div>
        </div>

        <hr className="border-secondary my-4" />
        <div className="row g-4">
          <Image
            src="/images/ssl-commerce2.png"
            alt="Payment Methods"
            width={1200}
            height={80}
            style={{ width: "100%", height: "auto" }}
            sizes="100vw"
          />
        </div>
        <hr className="border-secondary my-4" />

        <div className="row g-4 align-items-center">
          <div className="col-12 col-md-6">
            <h6 className="fw-semibold mb-2">Start A Conversation</h6>
            <p className="small text-secondary mb-1">
              <i className="fas fa-phone-alt me-2" /> {config?.company_phone || "+8801330011588"}
            </p>
            <p className="small text-secondary mb-1">
              <i className="fas fa-envelope me-2" /> {config?.company_email || "rsminternationalbd@gmail.com"}
            </p>
            <p className="small text-secondary mb-0">
              <Link href="/customer/support" className="text-light text-decoration-none me-2" title="Support Ticket">
                <i className="fas fa-headset me-1" /> Support Ticket
              </Link>
            </p>
          </div>

          <div className="col-12 col-md-6 text-md-end">
            <p className="small text-secondary mb-2">
              <i className="fas fa-map-marker-alt me-2" />
              {config?.company_address || config?.company_outlets?.[0]?.address || "Dhaka - 1213"}
            </p>

            <div className="d-flex justify-content-md-end gap-3" id="footer-social-medias">
              {socialMedias.map((social) => {
                const iconClass = (social.icon || "fa-globe").replace(/^fa fa-/, "fab fa-");
                return (
                  <a
                    key={social.id || social.link}
                    href={social.link || "#"}
                    className="text-light"
                    target="_blank"
                    rel="noopener noreferrer"
                    title={social.name}
                  >
                    <i className={iconClass} />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <hr className="border-secondary my-4" />
      </div>

      <div className="container-fluid bg-light py-2">
        <div className="text-center">
          <div className="text-secondary">
            <Link href="https://snaptec.ltd/portfolio/snapcart" className="text-light text-decoration-none" target="_blank" rel="noopener noreferrer">
              <img src="/images/snapcart.png" alt="Snapcart Logo" width={84} height={20} style={{ marginBottom: "-2px", height: 20, width: "auto" }} loading="lazy" />
            </Link>{" "}
            developed by{" "}
            <Link href="https://snaptec.ltd" className="text-light text-decoration-none" target="_blank" rel="noopener noreferrer">
              <img src="/images/snaptec-logo.png" alt="Snaptec Logo" width={92} height={30} style={{ marginBottom: "-2px", height: 30, width: "auto" }} loading="lazy" />
            </Link>
          </div>
        </div>
      </div>

      <div className="container-fluid bg-black py-3">
        <div className="text-center">
          <small className="text-secondary">
            {config?.company_copyright_text || "\u00a9 2026 Snapcart. All rights reserved."}
          </small>
        </div>
      </div>
    </footer>
  );
}
