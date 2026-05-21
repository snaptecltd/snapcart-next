"use client";

import Link from "next/link";
import { getDisplayProductData } from "@/utils/productDisplay";

function moneyBDT(value) {
  const n = Number(value || 0);
  return `৳ ${n.toLocaleString("en-BD")}`;
}

export default function ProductCard2({ product }) {
  if (!product) return null;

  // 🔥 Use different variable name
  const display = getDisplayProductData(product);

  const href = `/product/${product.slug}`;
  const name = product?.name || "Product";

  const price = display?.price ?? 0;
  const oldPrice = display?.oldPrice ?? null;
  const saveText = display?.saveText ?? null;

  const thumb =
    display?.image ||
    product?.thumbnail_full_url?.path ||
    null;

  return (
    <div className="card h-100 card-shadow border rounded-3xl overflow-hidden">
      <Link href={href} className="text-decoration-none text-dark">
        <div className="p-2 row gap-3">

          <div className="col-4 bg-white rounded-4 d-flex align-items-center justify-content-center" style={{ height: 100, width: 100 }}>
            {thumb ? (
              <img
                src={thumb}
                alt={name}
                width={100}
                height={100}
                style={{
                  maxWidth: "100%",
                  maxHeight: "100%",
                  width: "auto",
                  height: "auto",
                  objectFit: "contain",
                }}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="border rounded-3 w-100 h-100" />
            )}
          </div>

          <div className="col-8 mt-3 flex-grow-1">
            <div className="fw-semibold clamp-2" style={{ minHeight: 44 }}>
              {name}
            </div>

            <div className="mt-2 fw-bold">
              {moneyBDT(price)}
            </div>

            <div className="d-flex align-items-center gap-2 mt-2">
              {oldPrice && (
                <div className="text-muted text-decoration-line-through small">
                  {moneyBDT(oldPrice)}
                </div>
              )}

              {saveText && (
                <span className="badge rounded-pill text-success bg-success-subtle px-3 py-2">
                  {saveText}
                </span>
              )}
            </div>
          </div>

        </div>
      </Link>
    </div>
  );
}
