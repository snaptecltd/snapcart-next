"use client";

import Link from "next/link";
import { moneyBDT } from "@/lib/utils/money";
import { addToCart, addToWishlist, removeFromWishlist } from "@/lib/api/global.service";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

export default function ProductCard({ p }) {
  if (!p) return null;

  const img =
    p?.thumbnail_full_url?.path ||
    p?.images_full_url?.[0]?.path ||
    "/placeholder.png";

  const name = p?.name || "Product";
  // --- Variation-aware price/discount logic ---
  let unit_price = p?.unit_price ?? 0;
  let discount = p?.discount ?? 0;
  let discountType = p?.discount_type;
  let price = unit_price;
  let oldPrice = null;
  let saveText = null;
  let currentStock = p?.current_stock ?? 0;
  
  // If product has variations, use first variation for price/discount
  if (Array.isArray(p?.variation) && p.variation.length > 0) {
    const v = p.variation[0];
    unit_price = v.price;
    discount = v.discount;
    discountType = v.discount_type;
    currentStock = v.qty; // override stock if variation has its own stock
  }
  price = unit_price;
  oldPrice = null;
  if (discountType === "flat" && discount > 0) {
    oldPrice = unit_price;
    price = unit_price - discount;
    saveText = `${moneyBDT(discount)} OFF`;
  } else if (discountType === "percent" && discount > 0) {
    oldPrice = unit_price;
    price = unit_price - Math.round(unit_price * discount / 100);
    saveText = `${discount}% OFF`;
  }

  // Check if product has variations or colors
  const hasVariations = (p?.variation || []).length > 0;
  const hasColors = (p?.colors || []).length > 0;
  const showActionButtons = !hasVariations && !hasColors && p?.current_stock > 0;

  const [adding, setAdding] = useState(false);
  const router = useRouter();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (adding) return;
    setAdding(true);
    try {
      await addToCart({ id: p.id, quantity: 1 });
      toast.success("Added to cart!");
      window.dispatchEvent(new Event("snapcart-auth-change")); // update header cart count
    } catch {
      toast.error("Failed to add to cart.");
    }
    setAdding(false);
  };

  const handleBuyNow = async (e) => {
    e.preventDefault();
    if (adding) return;
    setAdding(true);
    try {
      await addToCart({ id: p.id, quantity: 1 });
      toast.success("Added to cart!");
      window.dispatchEvent(new Event("snapcart-auth-change"));
      router.push("/cart");
    } catch {
      toast.error("Failed to add to cart.");
    }
    setAdding(false);
  };

  // Wishlist logic
  const [wishlisted, setWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  useEffect(() => {
    // Check if product is in wishlist (from localStorage or API)
    let wishlist = [];
    try {
      const stored = localStorage.getItem("snapcart_wishlist");
      if (stored) wishlist = JSON.parse(stored);
    } catch {}
    setWishlisted(wishlist.includes(p.id));
  }, [p.id]);

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (wishlistLoading) return;
    const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
    if (!token) {
      toast.info("Please login to add to wishlist.");
      return;
    }
    setWishlistLoading(true);
    try {
      let wishlist = [];
      try {
        const stored = localStorage.getItem("snapcart_wishlist");
        if (stored) wishlist = JSON.parse(stored);
      } catch {}
      if (wishlisted) {
        await removeFromWishlist(p.id);
        setWishlisted(false);
        wishlist = wishlist.filter(id => id !== p.id);
        toast.success("Removed from wishlist!");
      } else {
        await addToWishlist(p.id);
        setWishlisted(true);
        if (!wishlist.includes(p.id)) wishlist.push(p.id);
        toast.success("Added to wishlist!");
      }
      localStorage.setItem("snapcart_wishlist", JSON.stringify(wishlist));
    } catch {
      toast.error("Failed to update wishlist.");
    }
    setWishlistLoading(false);
  };

  return (
    <div
      className="card h-100 card-shadow border rounded-3xl overflow-hidden position-relative"
      style={{
        width: "100%",
        margin: "0 auto",
        boxSizing: "border-box",
      }}
    >
      {/* Wishlist Heart Floating Top Left */}
      <button
        className="btn btn-light border-0 position-absolute"
        style={{
          top: 12,
          left: 12,
          zIndex: 10,
          background: "rgba(255,255,255,0.85)",
          borderRadius: "50%",
          width: 36,
          height: 36,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 2px 8px rgba(0,0,0,0.07)",
        }}
        title={wishlisted ? "Wishlisted" : "Add to wishlist"}
        onClick={handleWishlist}
        disabled={wishlistLoading}
      >
        <i
          className={`fa${wishlisted ? "s" : "r"} fa-heart`}
          style={{
            color: wishlisted ? "#F67535" : "#bbb",
            fontSize: 20,
            transition: "color 0.2s",
          }}
        ></i>
      </button>

      {/* Stock Out Ribbon */}
        {currentStock < 1 && (
          <div
            className="shadow"
            style={{
          position: "absolute",
          top: 25,
          right: -32,
          width: 140,
          background: "#EF4444",
          color: "#fff",
          textAlign: "center",
          fontWeight: 700,
          transform: "rotate(45deg)",
          zIndex: 2,
          fontSize: 11,
          padding: "4px 0",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          letterSpacing: 1,
            }}
          >
            <i className="fas fa-box-open me-1"></i>
            STOCK OUT
          </div>
        )}

        <Link href={`/product/${p.slug}`} className="text-decoration-none text-dark">
          <div className="p-3">
            <div className="bg-white rounded-4 d-flex align-items-center justify-content-center">
          <img
            src={img}
            alt={name}
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              objectFit: "contain",
              width: "80%",
            }}
            loading="lazy"
          />
            </div>

            <div className="mt-3 mb-5">
          <div
            className="fw-semibold"
            style={{
              wordBreak: "break-word",
              fontSize: 15,
              lineHeight: "1.2",
            }}
            title={name.length > 36 ? name : undefined}
          >
            {name.length > 36 ? name.slice(0, 36) + "..." : name}
          </div>

          <div className="mt-2 fw-bold" style={{ fontSize: 15 }}>
            {moneyBDT(price)}
          </div>

          <div className="d-flex align-items-center gap-1 mt-2">
            {oldPrice ? (
              <div className="text-muted text-decoration-line-through small">
            {moneyBDT(oldPrice)}
              </div>
            ) : null}

            {saveText ? (
              <span className="badge rounded-pill text-success px-3 py-2" style={{ background: "#DCFCE7" }}>
            {saveText}
              </span>
            ) : null}
          </div>
            </div>
          </div>
        </Link>

        {/* Action Buttons - Show only if no variations/colors and in stock */}
      {showActionButtons && (
        <div className="position-absolute bottom-0 start-0 end-0 p-2 bg-white border-top d-flex gap-2">
          <button
            className="btn btn-sm fw-bold flex-grow-1 rounded-pill text-white"
            style={{ background: "#F67535" }}
            onClick={handleBuyNow}
            disabled={adding}
          >
            {adding ? "Adding..." : "Shop Now"}
          </button>
          <button
            className="btn btn-sm btn-outline-secondary rounded-pill d-flex align-items-center justify-content-center"
            style={{ width: 40, minWidth: 40 }}
            onClick={handleBuyNow}
            disabled={adding}
          >
            <i className="fas fa-shopping-cart"></i>
          </button>
        </div>
      )}
    </div>
  );
}
