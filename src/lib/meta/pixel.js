"use client";

import { getMarketingTools } from "@/lib/api/seo.service";
import { sendMetaConversionEvent } from "@/lib/api/global.service";

const META_EVENT_NAMES = new Set([
  "PageView",
  "ViewContent",
  "AddToCart",
  "InitiateCheckout",
  "Purchase",
]);

let metaToolPromise = null;

export function createMetaEventId(eventName, seed = "") {
  const safeSeed = String(seed || "")
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 120);
  const entropy = `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

  return `snapcart_${eventName}_${safeSeed || entropy}`;
}

export function purchaseEventId(orderIds = []) {
  const ids = Array.isArray(orderIds) ? orderIds : String(orderIds || "").split(",");
  const cleanIds = ids.map((id) => String(id).trim()).filter(Boolean);
  return `snapcart_Purchase_${cleanIds.join("_") || Date.now()}`;
}

export function productEventData(product, overrides = {}) {
  if (!product) return cleanObject(overrides);

  const productId = product.id || product.product_id || product.slug || product.name;
  const price = Number(
    overrides.value ??
    product.unit_price ??
    product.price ??
    product.purchase_price ??
    0
  );
  const quantity = Number(overrides.quantity || 1);

  return cleanObject({
    content_type: "product",
    content_ids: productId ? [String(productId)] : undefined,
    contents: productId ? [{ id: String(productId), quantity, item_price: price }] : undefined,
    value: Number.isFinite(price) ? price * quantity : undefined,
    currency: "BDT",
    content_name: product.name,
    content_category: product.category?.name || product.category_name,
    ...overrides,
  });
}

export function purchaseEventData({ value, currency = "BDT", orderIds = [], numItems, contents } = {}) {
  return cleanObject({
    value: Number(value || 0),
    currency,
    order_id: Array.isArray(orderIds) ? orderIds.join(",") : String(orderIds || ""),
    num_items: numItems,
    content_type: "product",
    contents,
  });
}

export function customerUserData(customer = {}) {
  return cleanObject({
    email: customer.email,
    phone: customer.phone,
    first_name: firstName(customer.name || customer.contact_person_name),
    last_name: lastName(customer.name || customer.contact_person_name),
    city: customer.city,
    zip: customer.zip,
    country: customer.country,
  });
}

export async function trackMetaEvent(eventName, customData = {}, options = {}) {
  if (typeof window === "undefined" || !META_EVENT_NAMES.has(eventName)) {
    return { tracked: false };
  }

  const tool = await getMetaTool();
  if (!tool?.is_active || !tool?.script_id) {
    return { tracked: false, skipped: true };
  }

  const eventId = options.eventId || createMetaEventId(eventName, options.seed);
  const payloadData = cleanObject(customData);

  sendBrowserPixel(eventName, payloadData, eventId);

  if (tool.capi_enabled && options.sendServer !== false) {
    const userData = cleanObject({
      ...metaCookieData(),
      ...options.userData,
    });

    sendMetaConversionEvent({
      event_name: eventName,
      event_id: eventId,
      event_source_url: window.location.href,
      custom_data: payloadData,
      user_data: userData,
    }).catch((error) => {
      if (process.env.NODE_ENV !== "production") {
        console.warn("Meta CAPI event failed:", error?.message || error);
      }
    });
  }

  return { tracked: true, eventId };
}

async function getMetaTool() {
  if (!metaToolPromise) {
    metaToolPromise = getMarketingTools()
      .then((tools) => (Array.isArray(tools) ? tools : tools?.tools || []))
      .then((tools) => tools.find((tool) => tool.type === "meta_pixel"))
      .catch(() => null);
  }

  return metaToolPromise;
}

function sendBrowserPixel(eventName, payloadData, eventId, attempt = 0) {
  if (typeof window.fbq === "function") {
    window.fbq("track", eventName, payloadData, { eventID: eventId });
    return;
  }

  if (attempt < 10) {
    window.setTimeout(() => sendBrowserPixel(eventName, payloadData, eventId, attempt + 1), 250);
  }
}

function metaCookieData() {
  const fbp = readCookie("_fbp");
  const fbc = readCookie("_fbc") || fbcFromFbclid();

  return cleanObject({ fbp, fbc });
}

function readCookie(name) {
  if (typeof document === "undefined") return null;

  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));

  return match ? decodeURIComponent(match[1]) : null;
}

function fbcFromFbclid() {
  if (typeof window === "undefined") return null;

  const fbclid = new URLSearchParams(window.location.search).get("fbclid");
  return fbclid ? `fb.1.${Date.now()}.${fbclid}` : null;
}

function firstName(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  return parts[0] || undefined;
}

function lastName(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  return parts.length > 1 ? parts.slice(1).join(" ") : undefined;
}

function cleanObject(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => (item && typeof item === "object" ? cleanObject(item) : item))
      .filter((item) => item !== undefined && item !== null && item !== "");
  }

  if (!value || typeof value !== "object") {
    return value;
  }

  return Object.entries(value).reduce((acc, [key, item]) => {
    const next = item && typeof item === "object" ? cleanObject(item) : item;
    if (next !== undefined && next !== null && next !== "" && !(Array.isArray(next) && next.length === 0)) {
      acc[key] = next;
    }
    return acc;
  }, {});
}
