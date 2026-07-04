// src/components/Header.js
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import styles from "../styles/Header.module.css";
import {
  logoutUser,
  getTrendingSearches,
  getSearchedProducts,
  getCart,
} from "@/lib/api/global.service";
import ProductCard from "@/components/product/ProductCard";

const categoryChildren = (category) => category?.childes || category?.children || [];
const categoryHref = (...slugs) => `/${slugs.filter(Boolean).join("/")}`;

export default function Header({ initialCategories = [], initialConfig = null }) {
  // State from props (no auto-update)
  const [categories] = useState(initialCategories);
  const [config] = useState(initialConfig);
  const logo = config?.company_logo?.path || initialConfig?.company_logo?.path || "/logo.gif";
  const companyName = config?.company_name || initialConfig?.company_name || "Logo";

  // Auth state
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
      setIsLoggedIn(!!token);
    };
    checkAuth();
    window.addEventListener("snapcart-auth-change", checkAuth);
    return () => window.removeEventListener("snapcart-auth-change", checkAuth);
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (e) {
      // ignore error
    }
    localStorage.removeItem("snapcart_token");
    localStorage.removeItem("snapcart_user");
    window.dispatchEvent(new Event("snapcart-auth-change"));
    window.location.href = "/";
  };

  // Search state
  const [showSearch, setShowSearch] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [trending, setTrending] = useState({ products: [], names: [] });
  const [searched, setSearched] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const searchInputRef = useRef();
  const [mounted, setMounted] = useState(false);

  // Close search modal on route change
  const pathname = usePathname();
  useEffect(() => {
    if (searchModalOpen) {
      setSearchModalOpen(false);
      setShowSearch(false);
      setSearchValue("");
      setSearched([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (searchModalOpen) {
      getTrendingSearches().then((res) => {
        setTrending({
          products: res.products || [],
          names: (res.products || []).map((p) => p.name),
        });
      });
    }
  }, [searchModalOpen]);

  useEffect(() => {
    if (searchValue.trim().length > 0) {
      setSearchLoading(true);
      getSearchedProducts(searchValue.trim())
        .then((res) => setSearched(res.products || []))
        .finally(() => setSearchLoading(false));
    } else {
      setSearched([]);
    }
  }, [searchValue]);

  useEffect(() => {
    if (!searchModalOpen) return;
    const handler = (e) => {
      if (
        searchInputRef.current &&
        !searchInputRef.current.contains(e.target) &&
        !e.target.classList.contains("search-btn")
      ) {
        setSearchModalOpen(false);
        setShowSearch(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [searchModalOpen]);

  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const cart = await getCart();
        setCartCount(Array.isArray(cart) ? cart.reduce((sum, item) => sum + (item.quantity || 0), 0) : 0);
      } catch {
        setCartCount(0);
      }
    };
    fetchCart();
    window.addEventListener("snapcart-auth-change", fetchCart);
    return () => window.removeEventListener("snapcart-auth-change", fetchCart);
  }, []);

  const [mobileCatOpen, setMobileCatOpen] = useState(false);
  const [desktopCategoryMenuCollapsed, setDesktopCategoryMenuCollapsed] = useState(false);

  const closeDesktopCategoryMenu = (event) => {
    setDesktopCategoryMenuCollapsed(true);
    event.currentTarget.blur();
  };

  return (
    <header className={styles.snapheader}>
      {/* ================= TOP BAR ================= */}
      <div className="container-fluid bg-black text-white py-2">
        <div className="container">
          <div className="row align-items-center">
            {/* Logo */}
            <div className="col-6 col-lg-2 d-flex align-items-center justify-content-start">
              <button
                className="btn btn-dark border-0 d-lg-none"
                style={{ background: "transparent", fontSize: 24 }}
                onClick={() => setMobileCatOpen(true)}
                aria-label="Open categories"
              >
                <i className="fas fa-bars"></i>
              </button>
              <Link href="/" className="navbar-brand text-white fw-bold">
                <img
                  src={logo}
                  alt={companyName}
                  width={140}
                  height={40}
                  style={{ objectFit: "contain" }}
                  onError={(e) => {
                    e.target.src = "/logo.gif";
                  }}
                />
              </Link>
            </div>

            {/* Search */}
            <div className="col-12 col-lg-4 order-3 order-lg-2 mt-2 mt-lg-0 position-relative">
              {!showSearch ? (
                <div 
                  className="d-flex align-items-center w-100 position-relative"
                  style={{ cursor: "pointer" }}
                  onClick={() => {
                    setShowSearch(true);
                    setSearchModalOpen(true);
                    setTimeout(() => {
                      if (searchInputRef.current)
                        searchInputRef.current.querySelector("input")?.focus();
                    }, 100);
                  }}
                >
                  <div
                    className="w-100 d-flex align-items-center justify-content-between rounded-pill px-3"
                    style={{
                      backgroundColor: "white",
                      border: "1px solid #F67535",
                      color: "#6c757d",
                      height: "38px",
                      cursor: "pointer"
                    }}
                  >
                    <span className="text-start small text-secondary">Search...</span>
                    <div
                      style={{
                        background: "#F67535",
                        color: "#fff",
                        borderRadius: "50%",
                        width: 30,
                        height: 30,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginRight: -12
                      }}
                    >
                      <i className="fas fa-search" style={{ fontSize: 14 }}></i>
                    </div>
                  </div>
                </div>
              ) : (
                <div ref={searchInputRef} className="w-100 position-relative">
                  <div className="d-flex align-items-center w-100">
                    <input
                      type="text"
                      className="form-control rounded-pill px-4 py-2"
                      style={{ fontSize: 16, border: "1px solid #F67535", height: "38px" }}
                      placeholder="Search for products..."
                      value={searchValue}
                      onChange={(e) => setSearchValue(e.target.value)}
                      onFocus={() => setSearchModalOpen(true)}
                    />
                    <div
                      style={{
                        background: "#F67535",
                        color: "#fff",
                        borderRadius: "50%",
                        marginLeft: -35,
                        zIndex: 2,
                        height: 30,
                        width: 30,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer"
                      }}
                      onClick={() => {
                        // Optional: trigger search on click
                        if (searchValue.trim()) {
                          // Perform search if needed
                        }
                      }}
                    >
                      <i className="fas fa-search" style={{ fontSize: 14 }}></i>
                    </div>
                  </div>
                  {mounted && searchModalOpen && (
                    <div
                      className="shadow-lg bg-white rounded-4 p-4 search-modal"
                      style={{
                        position: "absolute",
                        top: "110%",
                        left: 0,
                        zIndex: 9999,
                        overflowY: "auto",
                        border: "1px solid #eee",
                        display: "flex",
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="row g-3 overflow-y-auto" style={{ maxHeight: 450 }}>
                          <style>{`
                            .badge{
                                font-size: 8px !important;
                                }
                                .fw-semibold{
                                font-size: 14px !important;
                                }
                            `}
                          </style>
                          {searchValue && searched.length > 0 ? (
                            <>
                              <div className="col-12">
                                <div className="fw-semibold mb-3 text-dark" style={{ fontSize: 15 }}>
                                  Search Results: {searched.length}
                                </div>
                                <div className="row fw-semibold m-auto">
                                  {searched.map((product) => (
                                    <div className="col-6 col-md-3 col-lg-3 p-1" key={product.id}>
                                      <ProductCard product={product} />
                                    </div>
                                  ))}
                                </div>
                                <hr />
                              </div>
                            </>
                          ) : (
                            searchValue &&
                            !searchLoading && (
                              <div className="col-12 text-center text-muted py-4">
                                No product found.
                              </div>
                            )
                          )}
                          <div className="col-12">
                            <div className="fw-bold mb-3 text-dark">Trending Products</div>
                            <div className="row fw-semibold m-auto">
                              {trending.products.map((product) => (
                                <div className="col-6 col-md-3 col-lg-3 p-1" key={product.id}>
                                  <ProductCard product={product} />
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                        {searchLoading && (
                          <div className="text-center py-3">Searching...</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right links */}
            <div className="col-6 col-lg-6 order-2 order-lg-4 text-end">
              <div className="d-flex justify-content-end align-items-center gap-4 small">
                <Link
                  href="/store-location"
                  className={`d-none d-md-flex ext-white text-decoration-none text-light ${styles.nav_link}`}
                >
                  Store
                </Link>

                <Link
                  href="/order/preorder"
                  className={`d-none d-md-flex text-white text-decoration-none ${styles.nav_link}`}
                >
                  Pre-order
                </Link>

                <Link
                  href="/offers"
                  className={`d-flex text-decoration-none ${styles.nav_link} ${styles.nav_link_offers}`}
                >
                  <i className="fas fa-bullhorn"></i>
                  &nbsp;Offers
                </Link>

                <Link
                  href="/compare"
                  className={`d-none d-md-flex text-white text-decoration-none d-flex align-items-center gap-1 ${styles.nav_link}`}
                >
                  <i className="fas fa-code-compare"></i>
                  {/* ⇄ */}
                  Compare
                </Link>

                <div className="d-flex align-items-center gap-3">
                  <Link
                    href="/cart"
                    className={`btn ${styles.icon_btn} d-none d-xl-flex position-relative`}
                    type="button"
                  >
                    <i className="fas fa-shopping-cart"></i>
                    <span className={`${styles.cart_count} cartItemCount`}>{cartCount}</span>
                  </Link>

                  <Link
                    href="/cart"
                    className={`btn ${styles.icon_btn} d-flex d-xl-none position-relative`}
                  >
                    <i className="fas fa-shopping-cart"></i>
                    <span className={styles.cart_count}>{cartCount}</span>
                  </Link>

                  {!isLoggedIn ? (
                    <Link
                      href="/auth/login"
                      className={`btn ${styles.icon_btn} d-none d-xl-flex`}
                      type="button"
                    >
                      <i className="fas fa-user"></i>
                    </Link>
                  ) : (
                    <>
                      <Link
                        href="/customer"
                        className={`btn ${styles.icon_btn} d-none d-xl-flex`}
                        type="button"
                        title="Profile"
                      >
                        <i className="fas fa-user-circle"></i>
                      </Link>
                      <button
                        className={`btn ${styles.icon_btn} d-none d-xl-flex`}
                        type="button"
                        title="Logout"
                        onClick={handleLogout}
                      >
                        <i className="fas fa-sign-out-alt"></i>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= MENU BAR ================= */}
      <nav
        className={`navbar navbar-expand-lg navbar-light shadow-sm border-top pt-2 d-none d-lg-block ${
          desktopCategoryMenuCollapsed ? styles.categoryNavCollapsed : ""
        }`}
        onMouseLeave={() => setDesktopCategoryMenuCollapsed(false)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setDesktopCategoryMenuCollapsed(false);
          }
        }}
      >
        <div className="container">
          <ul className="navbar-nav gap-lg-2 flex-wrap">
            {categories.length > 0 && (
              categories.map((category) => {
                const children = categoryChildren(category);
                const hasChildren = children.length > 0;

                return (
                  <li
                    key={category.id}
                    className={`${styles.categoryDropdown} nav-item ${hasChildren ? "dropdown" : ""}`}
                  >
                    <Link
                      href={categoryHref(category.slug)}
                      className="nav-link d-flex align-items-center gap-1"
                      role={hasChildren ? "button" : undefined}
                      aria-expanded="false"
                      onClick={closeDesktopCategoryMenu}
                    >
                      {category.name}
                      {hasChildren && <i className="fas fa-chevron-down small"></i>}
                    </Link>

                    {hasChildren && (
                      <ul className={`${styles.categoryDropdownMenu} dropdown-menu shadow`}>
                        {children.map((child) => {
                          const grandChildren = categoryChildren(child);
                          const hasGrandChildren = grandChildren.length > 0;

                          return (
                            <li
                              key={child.id}
                              className={hasGrandChildren ? styles.categorySubmenu : undefined}
                            >
                              <Link
                                className="dropdown-item d-flex align-items-center justify-content-between gap-3"
                                href={categoryHref(category.slug, child.slug)}
                                onClick={closeDesktopCategoryMenu}
                              >
                                <span>{child.name}</span>
                                {hasGrandChildren && <i className="fas fa-chevron-right small"></i>}
                              </Link>

                              {hasGrandChildren && (
                                <ul className={`${styles.categorySubmenuMenu} dropdown-menu shadow`}>
                                  {grandChildren.map((subSub) => (
                                    <li key={subSub.id}>
                                      <Link
                                        className="dropdown-item"
                                        href={categoryHref(category.slug, child.slug, subSub.slug)}
                                        onClick={closeDesktopCategoryMenu}
                                      >
                                        {subSub.name}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                );
              })
            )}
            
            {categories.length === 0 && (
              <li className="nav-item">
                <span className="nav-link text-muted">No categories</span>
              </li>
            )}
          </ul>
        </div>
      </nav>

      {/* Mobile Category Sidebar */}
      {mobileCatOpen && (
        <div>
          <div
            className="mobile-cat-overlay"
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              background: "rgba(0,0,0,0.35)",
              zIndex: 1200,
            }}
            onClick={() => setMobileCatOpen(false)}
          />
          <div
            className="mobile-cat-sidebar"
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "80vw",
              maxWidth: 320,
              height: "100vh",
              background: "#fff",
              zIndex: 1201,
              boxShadow: "2px 0 16px rgba(0,0,0,0.08)",
              overflowY: "auto",
              transition: "left 0.2s",
              padding: 0,
            }}
          >
            <div className="d-flex justify-content-between align-items-center border-bottom px-3 py-2">
              <div className="fw-bold">Categories & Menu</div>
              <button
                className="btn btn-link text-dark fs-4 p-0"
                style={{ lineHeight: 1 }}
                onClick={() => setMobileCatOpen(false)}
                aria-label="Close"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="p-3">
              <ul className="list-unstyled mb-4">
                {categories.map((category) => {
                  const children = categoryChildren(category);

                  return (
                    <li key={category.id} className="mb-2">
                      <Link
                        href={categoryHref(category.slug)}
                        className="fw-semibold text-dark text-decoration-none"
                        onClick={() => setMobileCatOpen(false)}
                      >
                        {category.name}
                      </Link>
                      {children.length > 0 && (
                        <ul className="list-unstyled ms-3 mt-1">
                          {children.map((child) => {
                            const grandChildren = categoryChildren(child);

                            return (
                              <li key={child.id} className="mb-1">
                                <Link
                                  href={categoryHref(category.slug, child.slug)}
                                  className="text-secondary text-decoration-none"
                                  onClick={() => setMobileCatOpen(false)}
                                >
                                  {child.name}
                                </Link>
                                {grandChildren.length > 0 && (
                                  <ul className="list-unstyled ms-3 mt-1">
                                    {grandChildren.map((subSub) => (
                                      <li key={subSub.id} className="mb-1">
                                        <Link
                                          href={categoryHref(category.slug, child.slug, subSub.slug)}
                                          className="text-muted small text-decoration-none"
                                          onClick={() => setMobileCatOpen(false)}
                                        >
                                          {subSub.name}
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
              <hr />
              <div className="mb-3">
                <Link href="/store-location" className="d-block mb-2 text-dark text-decoration-none fw-semibold" onClick={() => setMobileCatOpen(false)}><i className="fas fa-map-marker-alt me-2"></i>Store</Link>
                <Link href="/order/preorder" className="d-block mb-2 text-dark text-decoration-none fw-semibold" onClick={() => setMobileCatOpen(false)}> <i className="fas fa-shopping-cart me-2"></i>Pre-order</Link>
                <Link href="/compare" className="d-block mb-2 text-dark text-decoration-none fw-semibold" onClick={() => setMobileCatOpen(false)}> <i className="fas fa-exchange-alt me-2"></i>Compare</Link>
                <Link href="/cart" className="d-block mb-2 text-dark text-decoration-none fw-semibold" onClick={() => setMobileCatOpen(false)}> <i className="fas fa-shopping-cart me-2"></i>Cart</Link>
                
                {isLoggedIn ? (
                  <>
                    <Link
                      href="/customer"
                      className="d-block mb-2 text-dark text-decoration-none fw-semibold"
                      onClick={() => setMobileCatOpen(false)}
                    >
                      <i className="fas fa-user-circle me-2"></i>Profile
                    </Link>
                    <button
                      className="d-block mb-2 text-dark text-decoration-none fw-semibold btn btn-link p-0"
                      style={{ textAlign: "left" }}
                      onClick={() => {
                        setMobileCatOpen(false);
                        handleLogout();
                      }}
                    >
                      <i className="fas fa-sign-out-alt me-2"></i>Logout
                    </button>
                  </>
                ) : <Link href="/auth/login" className="d-block mb-2 text-dark text-decoration-none fw-semibold" onClick={() => setMobileCatOpen(false)}><i className="fas fa-user me-2"></i> Login</Link>}
              </div>
            </div>
          </div>
          <style>{`
            .mobile-cat-overlay {
              animation: fadeInBg 0.2s;
            }
            .mobile-cat-sidebar {
              animation: slideInLeft 0.2s;
            }
            @keyframes fadeInBg {
              from { background: rgba(0,0,0,0); }
              to { background: rgba(0,0,0,0.35); }
            }
            @keyframes slideInLeft {
              from { left: -100vw; }
              to { left: 0; }
            }
          `}</style>
        </div>
      )}
      <style>{`
        .search-btn:focus {
          outline: none;
          box-shadow: none;
        }
        .search-modal {
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
        }
        .card.card-shadow {
          box-shadow: 0 2px 12px 0 rgba(0,0,0,0.06);
        }
        .rounded-3xl {
          border-radius: 1.5rem !important;
        }
      `}</style>
    </header>
  );
}
