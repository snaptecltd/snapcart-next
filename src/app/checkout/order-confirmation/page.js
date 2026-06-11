// app/checkout/order-confirmation/page.js
"use client";
import { useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "react-toastify";

function OrderConfirmationContent() {
  const searchParams = useSearchParams();
  const orderIdsParam = searchParams.get("order_ids");
  const paymentStatus = searchParams.get("payment_status") || "placed";
  const orderIds = orderIdsParam ? orderIdsParam.split(",").filter(Boolean) : [];

  useEffect(() => {
    if (orderIdsParam) {
      const ids = orderIdsParam.split(",");
      if (["failed", "canceled", "cancelled"].includes(paymentStatus)) {
        toast.info(`Order placed, but payment is not completed. Order ID: ${ids.join(", ")}`);
      } else {
        toast.success(`Order placed successfully! Order ID: ${ids.join(", ")}`);
      }
    }
  }, [orderIdsParam, paymentStatus]);

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card text-center">
            <div className="card-body py-5">
              <div
                className={`${["failed", "canceled", "cancelled"].includes(paymentStatus) ? "text-warning" : "text-success"} mb-3`}
                style={{ fontSize: "4rem" }}
              >
                <i className={`fas ${["failed", "canceled", "cancelled"].includes(paymentStatus) ? "fa-exclamation-circle" : "fa-check-circle"}`}></i>
              </div>
              <h3>{["failed", "canceled", "cancelled"].includes(paymentStatus) ? "Order Placed, Payment Not Completed" : "Order Confirmed!"}</h3>
              <p className="text-muted">
                {["failed", "canceled", "cancelled"].includes(paymentStatus)
                  ? "Your order was created with pending payment status."
                  : "Thank you for your purchase."}
              </p>
              
              {orderIds.length > 0 && (
                <div className="alert alert-success mt-3">
                  <h5 className="alert-heading">Order Details</h5>
                  <hr />
                  <p className="mb-1"><strong>Order ID(s):</strong> {orderIds.join(", ")}</p>
                  <p className="mb-1"><strong>Status:</strong> {["failed", "canceled", "cancelled"].includes(paymentStatus) ? "Payment Not Completed" : "Processing"}</p>
                  <p className="mb-0">
                    You will receive a confirmation email shortly.
                  </p>
                </div>
              )}
              
              <div className="mt-4">
                <Link href="/" className="btn btn-primary me-2">
                  <i className="fas fa-home me-1"></i> Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="container py-5 text-center">
          <div className="spinner-border text-primary" />
        </div>
      }
    >
      <OrderConfirmationContent />
    </Suspense>
  );
}
