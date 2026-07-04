// app/checkout/sslcommerz-callback/page.js
"use client";
import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import { verifyAndCompleteSSLCommerzOrder } from "@/lib/api/global.service";
import { customerUserData, purchaseEventData, purchaseEventId, trackMetaEvent } from "@/lib/meta/pixel";

function parseOrderIds(value, fallback = []) {
  if (Array.isArray(value)) {
    return value.map(String).filter(Boolean);
  }

  if (typeof value === "string" && value.trim()) {
    return value.split(",").map((id) => id.trim()).filter(Boolean);
  }

  return fallback.map(String).filter(Boolean);
}

function getPendingOrderData() {
  try {
    return JSON.parse(localStorage.getItem("pending_order_data") || "{}");
  } catch {
    return {};
  }
}

function trackSuccessfulPayment(orderIds, pendingOrderData = {}) {
  const ids = parseOrderIds(orderIds);
  if (!ids.length) return;

  const eventId = pendingOrderData.meta_purchase_event_id || purchaseEventId(ids);
  const storageKey = `snapcart_meta_purchase_${eventId}`;

  try {
    if (sessionStorage.getItem(storageKey)) return;
    sessionStorage.setItem(storageKey, "1");
  } catch {}

  trackMetaEvent("Purchase", purchaseEventData({
    value: pendingOrderData.amount,
    currency: pendingOrderData.currency || "BDT",
    orderIds: ids,
  }), {
    eventId,
    userData: customerUserData(pendingOrderData.customer_info || {}),
  });
}

function CallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState("processing");
  const [orderIds, setOrderIds] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const processPaymentCallback = async () => {
      try {
        const params = {};
        searchParams.forEach((value, key) => {
          params[key] = value;
        });

        const pendingOrderData = getPendingOrderData();
        const resolvedOrderIds = parseOrderIds(params.order_ids, pendingOrderData.order_ids || []);
        const statusParam = String(params.status || "").toLowerCase();
        const isSuccess = ["success", "valid", "validated"].includes(statusParam);
        const isFailed = ["failed", "fail", "error"].includes(statusParam);
        const isCanceled = ["canceled", "cancelled", "cancel"].includes(statusParam);

        setOrderIds(resolvedOrderIds);

        if (!statusParam && !params.tran_id) {
          return;
        }

        if (["valid", "validated"].includes(statusParam)) {
          setStatus("verifying");
          const response = await verifyAndCompleteSSLCommerzOrder({
            ...params,
            order_ids: resolvedOrderIds,
          });

          if (!response?.order_ids?.length) {
            throw new Error(response?.message || "Payment verification failed");
          }

          setOrderIds(response.order_ids.map(String));
          setStatus("success");
          trackSuccessfulPayment(response.order_ids, pendingOrderData);
          clearCheckoutData();
          toast.success("Payment successful!");
          setTimeout(() => {
            router.push(`/checkout/order-confirmation?order_ids=${response.order_ids.join(",")}&payment_status=paid`);
          }, 2500);
          return;
        }

        if (isSuccess) {
          setStatus("success");
          trackSuccessfulPayment(resolvedOrderIds, pendingOrderData);
          clearCheckoutData();
          toast.success("Payment successful!");
          setTimeout(() => {
            router.push(`/checkout/order-confirmation?order_ids=${resolvedOrderIds.join(",")}&payment_status=paid`);
          }, 2500);
          return;
        }

        if (isCanceled) {
          setStatus("canceled");
          setError("Payment canceled. Your order was placed but payment is not completed.");
          clearCheckoutData();
          setTimeout(() => {
            router.push(`/checkout/order-confirmation?order_ids=${resolvedOrderIds.join(",")}&payment_status=canceled`);
          }, 3500);
          return;
        }

        if (isFailed) {
          setStatus("canceled");
          setError("Payment failed. Your order was placed but payment is not completed.");
          clearCheckoutData();
          setTimeout(() => {
            router.push(`/checkout/order-confirmation?order_ids=${resolvedOrderIds.join(",")}&payment_status=canceled`);
          }, 3500);
          return;
        }

        setStatus("failed");
        setError("Unable to confirm payment status.");
      } catch (error) {
        console.error("Payment callback error:", error);
        setStatus("failed");
        setError(error.message || "Payment verification failed");
      }
    };

    if (searchParams.toString()) {
      processPaymentCallback();
    }
  }, [searchParams, router]);

  function clearCheckoutData() {
    const keys = [
      "pending_order_data",
      "snapcart_shipping_method_id",
      "snapcart_checkout_shipping_id",
      "snapcart_checkout_billing_id",
      "snapcart_same_as_shipping",
      "snapcart_order_note",
      "snapcart_coupon_applied",
      "snapcart_cart_subtotal",
      "snapcart_cart_item_discount",
      "snapcart_cart_shipping",
      "snapcart_cart_discount",
      "snapcart_cart_total",
      "snapcart_checkout_shipping_address",
      "snapcart_checkout_billing_address",
      "snapcart_guest_create_account",
      "snapcart_guest_password",
    ];

    keys.forEach((key) => localStorage.removeItem(key));
    window.dispatchEvent(new Event("snapcart-auth-change"));
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card text-center">
            <div className="card-body py-5">
              {status === "processing" && (
                <>
                  <div className="spinner-border text-primary mb-3" />
                  <h3>Processing Payment...</h3>
                  <p className="text-muted">Please wait...</p>
                </>
              )}

              {status === "verifying" && (
                <>
                  <div className="spinner-border text-primary mb-3" />
                  <h3>Verifying Payment...</h3>
                  <p className="text-muted">Please wait while we confirm your payment...</p>
                </>
              )}

              {status === "success" && (
                <>
                  <div className="text-success mb-3" style={{ fontSize: "4rem" }}>
                    <i className="fas fa-check-circle"></i>
                  </div>
                  <h3>Payment Successful!</h3>
                  {orderIds.length > 0 && (
                    <p className="fw-bold mt-3">Order ID: {orderIds.join(", ")}</p>
                  )}
                  <p className="mt-3 text-muted">Redirecting to order confirmation...</p>
                </>
              )}

              {status === "failed" && (
                <>
                  <div className="text-danger mb-3" style={{ fontSize: "4rem" }}>
                    <i className="fas fa-times-circle"></i>
                  </div>
                  <h3>Payment Not Completed</h3>
                  <p className="text-muted">{error || "Please contact support if you need help with this order."}</p>
                  <p>Redirecting to order confirmation...</p>
                </>
              )}

              {status === "canceled" && (
                <>
                  <div className="text-warning mb-3" style={{ fontSize: "4rem" }}>
                    <i className="fas fa-exclamation-circle"></i>
                  </div>
                  <h3>Payment Canceled</h3>
                  <p className="text-muted">{error || "Your order was placed, but payment is not completed."}</p>
                  <p>Redirecting to order confirmation...</p>
                </>
              )}

              <div className="mt-4">
                <button onClick={() => router.push("/")} className="btn btn-primary me-2">
                  Go to Home
                </button>
                {orderIds.length > 0 && (
                  <button
                    onClick={() => router.push(`/checkout/order-confirmation?order_ids=${orderIds.join(",")}`)}
                    className="btn btn-outline-primary"
                  >
                    View Order
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SSLCommerzCallbackPage() {
  return (
    <Suspense fallback={
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" />
      </div>
    }>
      <CallbackContent />
    </Suspense>
  );
}
