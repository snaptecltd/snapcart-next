"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { addToWishlist, removeFromWishlist } from "@/lib/api/global.service";
import { toast } from "react-toastify";
import { getDisplayProductData } from "@/utils/productDisplay";

function moneyBDT(value) {
  const n = Number(value || 0);
  return `৳ ${n.toLocaleString("en-BD")}`;
}

export default function ProductCard({ product }) {
  if (!product) return null;

  const href = `/product/${product.slug}`;
  const name = product?.name || "Product";

  const display = getDisplayProductData(product);

  const price = display?.price ?? 0;
  const oldPrice = display?.oldPrice;
  const saveText = display?.saveText;
  const isSellable = Boolean(display?.isSellable);
  const isBackorder = Boolean(display?.isBackorder);
  const thumb = display?.image;

  const [wishlisted, setWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  useEffect(() => {
    let wishlist = [];
    try {
      const stored = localStorage.getItem("snapcart_wishlist");
      if (stored) wishlist = JSON.parse(stored);
    } catch {}
    setWishlisted(wishlist.includes(product.id));
  }, [product.id]);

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
        await removeFromWishlist(product.id);
        setWishlisted(false);
        wishlist = wishlist.filter(id => id !== product.id);
        toast.success("Removed from wishlist!");
      } else {
        await addToWishlist(product.id);
        setWishlisted(true);
        if (!wishlist.includes(product.id)) wishlist.push(product.id);
        toast.success("Added to wishlist!");
      }

      localStorage.setItem("snapcart_wishlist", JSON.stringify(wishlist));
    } catch {
      toast.error("Failed to update wishlist.");
    }

    setWishlistLoading(false);
  };

  return (
    <div className="card h-100 border rounded-4 overflow-hidden position-relative">
      {!isSellable && (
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
      {isBackorder && (
        <div
          style={{
            position: "absolute",
            top: 16,
            right: 12,
            background: "#2563EB",
            color: "#fff",
            borderRadius: 999,
            fontWeight: 700,
            zIndex: 2,
            fontSize: 11,
            padding: "5px 10px",
          }}
        >
          BACKORDER
        </div>
      )}

      <Link href={href} className="text-decoration-none text-dark">
        <div className="p-3">
          <div className="product-card-image-frame bg-white rounded-4 d-flex align-items-center justify-content-center">
            {thumb ? (
              <img
                src={thumb}
                alt={name}
                width={220}
                height={220}
                style={{
                  maxWidth: "100%",
                  maxHeight: "100%",
                  objectFit: "contain",
                  width: "90%",
                  height: "auto",
                }}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="border rounded-3 w-100 h-100" />
            )}
          </div>

          <div className="mt-3">
            <div className="fw-semibold clamp-2" style={{ fontSize: 16, minHeight: 44 }}>
              {name}
            </div>
          </div>
        </div>
      </Link>

      <div className="mt-auto px-3 pb-3">
        <div className="fw-bold" style={{ fontSize: 16 }}>
          {moneyBDT(price)}
        </div>

        <div className="d-flex align-items-center gap-2 mt-2">
          {oldPrice && (
            <div className="text-muted text-decoration-line-through small">
              {moneyBDT(oldPrice)}
            </div>
          )}

          {saveText && (
            <span
              className="badge rounded-pill text-success px-1 py-2"
              style={{ background: "#DCFCE7" }}
            >
              {saveText}
            </span>
          )}
        </div>
      </div>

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
            fontSize: 18,
          }}
        ></i>
      </button>
    </div>
  );
}
