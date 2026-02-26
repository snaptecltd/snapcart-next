"use client";

import Link from "next/link";
import { moneyBDT } from "@/lib/utils/money";
import { addToCart, addToWishlist, removeFromWishlist } from "@/lib/api/global.service";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { getDisplayProductData } from "@/utils/productDisplay";

export default function ProductCard({ p }) {
  if (!p) return null;

  const router = useRouter();

  /* ==============================
     🔥 Reusable Display Logic
  ===============================*/

  const display = getDisplayProductData(p);

  const price = display?.price ?? 0;
  const oldPrice = display?.oldPrice;
  const saveText = display?.saveText;
  const currentStock = display?.stock ?? 0;

  const img =
    display?.image ||
    p?.images_full_url?.[0]?.path ||
    "/placeholder.png";

  const name = p?.name || "Product";

  /* ==============================
     🔥 Action Button Visibility
  ===============================*/

  const hasVariations = (p?.variation || []).length > 0;
  const hasColors = (p?.colors || []).length > 0;
  const showActionButtons =
    !hasVariations && !hasColors && currentStock > 0;

  /* ==============================
     🔥 Cart Logic
  ===============================*/

  const [adding, setAdding] = useState(false);

  const handleAddToCart = async (e, redirect = false) => {
    e.preventDefault();
    if (adding) return;

    setAdding(true);
    try {
      await addToCart({ id: p.id, quantity: 1 });
      toast.success("Added to cart!");
      window.dispatchEvent(new Event("snapcart-auth-change"));

      if (redirect) router.push("/cart");
    } catch {
      toast.error("Failed to add to cart.");
    }
    setAdding(false);
  };

  /* ==============================
     🔥 Wishlist Logic
  ===============================*/

  const [wishlisted, setWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  useEffect(() => {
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

    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("snapcart_token")
        : null;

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

  /* ==============================
     🔥 UI
  ===============================*/

  return (
    <div className="card h-100 card-shadow border rounded-3xl overflow-hidden position-relative">

      {/* Wishlist Button */}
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
        }}
        onClick={handleWishlist}
        disabled={wishlistLoading}
      >
        <i
          className={`fa${wishlisted ? "s" : "r"} fa-heart`}
          style={{
            color: wishlisted ? "#F67535" : "#bbb",
            fontSize: 20,
          }}
        ></i>
      </button>

      {/* Stock Ribbon */}
      {currentStock < 1 && (
        <div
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
          }}
        >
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
              style={{ fontSize: 15 }}
              title={name.length > 36 ? name : undefined}
            >
              {name.length > 36 ? name.slice(0, 36) + "..." : name}
            </div>

            <div className="mt-2 fw-bold">
              {moneyBDT(price)}
            </div>

            <div className="d-flex align-items-center gap-1 mt-2">
              {oldPrice && (
                <div className="text-muted text-decoration-line-through small">
                  {moneyBDT(oldPrice)}
                </div>
              )}

              {saveText && (
                <span
                  className="badge rounded-pill text-success px-3 py-2"
                  style={{ background: "#DCFCE7" }}
                >
                  {saveText}
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>

      {/* Action Buttons */}
      {showActionButtons && (
        <div className="position-absolute bottom-0 start-0 end-0 p-2 bg-white border-top d-flex gap-2">
          <button
            className="btn btn-sm fw-bold flex-grow-1 rounded-pill text-white"
            style={{ background: "#F67535" }}
            onClick={(e) => handleAddToCart(e, true)}
            disabled={adding}
          >
            {adding ? "Adding..." : "Shop Now"}
          </button>

          <button
            className="btn btn-sm btn-outline-secondary rounded-pill d-flex align-items-center justify-content-center"
            style={{ width: 40 }}
            onClick={(e) => handleAddToCart(e)}
            disabled={adding}
          >
            <i className="fas fa-shopping-cart"></i>
          </button>
        </div>
      )}
    </div>
  );
}