"use client";

import Link from "next/link";
import { moneyBDT } from "@/lib/utils/money";
import { addToCart, addToWishlist, removeFromWishlist } from "@/lib/api/global.service";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { getDisplayProductData } from "@/utils/productDisplay";
import { productEventData, trackMetaEvent } from "@/lib/meta/pixel";

// Helper function to normalize strings (lowercase and remove spaces)
const normalizeString = (str) => {
  return String(str || "").toLowerCase().replace(/\s+/g, '');
};

export default function ProductCard({ p }) {
  if (!p) return null;

  const router = useRouter();

  /* ==============================
     🔥 Get Default Variation Data
  ===============================*/
  const getDefaultVariationData = () => {
    if (!p?.variation || p.variation.length === 0) return null;
    
    // Find default variation (is_default = 1)
    const defaultVariation = p.variation.find(v => Number(v.is_default) === 1) || p.variation[0];
    
    if (!defaultVariation) return null;
    
    const variationParts = defaultVariation.type.split("-");
    
    // Extract color if exists
    let defaultColor = null;
    if (p.colors?.length > 0 && variationParts.length > 0) {
      const colorPart = variationParts[0];
      const matchedColor = p.colors.find(c => 
        normalizeString(c) === normalizeString(colorPart)
      );
      if (matchedColor) {
        defaultColor = matchedColor;
      }
    }
    
    // Extract choice options
    const defaultOptions = {};
    if (p.choice_options && variationParts.length > 1) {
      const colorOffset = p.colors?.length > 0 ? 1 : 0;
      p.choice_options.forEach((choice, index) => {
        const optionIndex = index + colorOffset;
        if (variationParts[optionIndex]) {
          defaultOptions[choice.name] = variationParts[optionIndex];
        }
      });
    }
    
    return {
      variation: defaultVariation,
      color: defaultColor,
      options: defaultOptions
    };
  };

  /* ==============================
     🔥 Reusable Display Logic
  ===============================*/

  const display = getDisplayProductData(p);

  const price = display?.price ?? 0;
  const oldPrice = display?.oldPrice;
  const saveText = display?.saveText;
  const isSellable = Boolean(display?.isSellable);
  const isBackorder = Boolean(display?.isBackorder);

  const img =
    display?.image ||
    p?.images_full_url?.[0]?.path ||
    "/placeholder.png";

  const name = p?.name || "Product";

  /* ==============================
     🔥 Cart Logic
  ===============================*/

  const [adding, setAdding] = useState(false);

  const handleAddToCart = async (e, redirect = false) => {
    e.preventDefault();
    if (adding || !isSellable) return;

    setAdding(true);
    try {
      const payload = {
        id: p.id,
        quantity: 1,
      };

      // Add guest_id if not authenticated
      const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
      if (!token) {
        const guestId = localStorage.getItem("guest_id");
        if (guestId) payload.guest_id = guestId;
      }

      // For variable products, add default variation data
      const defaultData = getDefaultVariationData();
      
      if (defaultData) {
        // Add color if available
        if (defaultData.color) {
          payload.color = defaultData.color;
        }
        
        // Add variant (combined variation string)
        payload.variant = defaultData.variation.type;
        
        // Add individual choice options
        if (p.choice_options && Object.keys(defaultData.options).length > 0) {
          p.choice_options.forEach((choice) => {
            const optionValue = defaultData.options[choice.name];
            if (optionValue) {
              payload[choice.name] = optionValue;
            }
          });
        }
      }

      // Remove undefined/null fields
      Object.keys(payload).forEach(
        (k) => (payload[k] === undefined || payload[k] === null) && delete payload[k]
      );

      console.log("Add to Cart Payload:", payload); // For debugging

      await addToCart(payload);
      trackMetaEvent("AddToCart", productEventData(p, {
        value: price,
        quantity: 1,
      }), {
        seed: `product_${p.id}_cart`,
      });
      toast.success("Added to cart!");
      window.dispatchEvent(new Event("snapcart-auth-change"));

      if (redirect) router.push("/cart");
    } catch (error) {
      console.error("Add to Cart Error:", error);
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

      <Link href={`/product/${p.slug}`} className="text-decoration-none text-dark">
        <div className="p-3">
          <div className="bg-white rounded-4 d-flex align-items-center justify-content-center max-h-200">
            <img
              src={img}
              alt={name}
              style={{
                maxWidth: "100%",
                objectFit: "contain",
                width: "80%",
              }}
              loading="lazy"
              className="max-h-200"
            />
          </div>

          <div className="mt-3">
            <div
              className="fw-semibold"
              style={{ fontSize: 15 }}
              title={name.length > 36 ? name : undefined}
            >
              {name.length > 36 ? name.slice(0, 36) + "..." : name}
            </div>
          </div>
        </div>
      </Link>

      <div className="mt-auto px-3 pb-3">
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
              className="badge rounded-pill text-success px-1 py-2"
              style={{ background: "#DCFCE7" }}
            >
              {saveText}
            </span>
          )}
        </div>
      </div>

      {/* Action Buttons - Always visible for all products */}
      <div className="position-relative bottom-0 start-0 end-0 p-2 bg-white border-top d-flex gap-2">
        <button
          className="btn btn-sm fw-bold flex-grow-1 rounded-pill text-white"
          style={{ background: "#F67535" }}
          onClick={(e) => handleAddToCart(e, true)}
          disabled={adding || !isSellable}
        >
          {adding ? "Adding..." : "Shop Now"}
        </button>

        <button
          className="btn btn-sm btn-outline-secondary rounded-pill d-flex align-items-center justify-content-center"
          style={{ width: 40 }}
          onClick={(e) => handleAddToCart(e)}
          disabled={adding || !isSellable}
        >
          <i className="fas fa-shopping-cart"></i>
        </button>
      </div>
    </div>
  );
}
