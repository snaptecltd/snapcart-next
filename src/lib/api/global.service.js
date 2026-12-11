// src/lib/api/global.service.js
import { api } from "./client";
import { ENDPOINTS } from "./endpoints";
import { universalCache, revalidateUniversalCache } from "../cache/universal-cache";


// Export revalidation function
export function revalidateCustomTag(tag) {
  const keys = tagToKeys.get(tag);
  let clearedCount = 0;
  
  if (keys) {
    console.log(`[Clearing cache] Found ${keys.size} entries for tag: ${tag}`);
    for (const key of keys) {
      cache.delete(key);
      console.log(`  Deleted: ${key}`);
      clearedCount++;
    }
    tagToKeys.delete(tag);
  } else {
    console.log(`[Clearing cache] No entries found for tag: ${tag}`);
  }
  
  return { success: true, cleared: clearedCount };
}

// Export cache stats
export function getCustomCacheStats() {
  return {
    totalEntries: cache.size,
    tags: Array.from(tagToKeys.keys()).map(tag => ({
      tag,
      count: tagToKeys.get(tag).size
    }))
  };
}

export async function getGuestId() {
  const res = await api.get(ENDPOINTS.GET_GUEST_ID);
  return res.data;
}

export async function trackVisitor(payload) {
  const res = await api.post(ENDPOINTS.VISITOR_TRACK, payload, {
    timeout: 5000,
  });
  return res.data;
}

export async function sendMetaConversionEvent(payload) {
  const res = await api.post(ENDPOINTS.META_CONVERSIONS_EVENT, payload, {
    timeout: 10000,
  });
  return res.data;
}

// ISR enabled functions using universal cache
export async function getNavCategories(forceRefresh = false) {
  if (forceRefresh) {
    await revalidateUniversalCache('nav-categories');
  }
  
  return universalCache(
    'nav-categories',
    async () => {
      const res = await api.get(ENDPOINTS.NAV_CATEGORIES);
      return res.data;
    },
    ['nav-categories'],
    3600
  );
}

// Routing needs every category, including ones not featured in navigation.
// Use a separate cache key while sharing the admin invalidation tag.
export async function getCategoryTree() {
  return universalCache('category-routing-tree', async () => {
    const res = await api.get(ENDPOINTS.NAV_CATEGORIES, { params: { include_all: 1 } });
    return res.data;
  }, ['nav-categories'], 3600);
}

export async function getGlobalConfig(forceRefresh = false) {
  if (forceRefresh) {
    await revalidateUniversalCache('global-config');
  }
  
  return universalCache(
    'global-config',
    async () => {
      const res = await api.get(ENDPOINTS.CONFIG);
      return res.data;
    },
    ['global-config'],
    3600
  );
}

export async function getMainBanners(forceRefresh = false) {
  if (forceRefresh) {
    await revalidateUniversalCache('main-banners');
  }
  
  return universalCache(
    'main-banners',
    async () => {
      const res = await api.get(ENDPOINTS.GET_MAIN_BANNERS);
      return res.data;
    },
    ['main-banners'],
    3600
  );
}

export async function getMarketingPopupBanner(forceRefresh = false) {
  if (forceRefresh) {
    await revalidateUniversalCache('marketing-popup-banner');
  }

  return universalCache(
    'marketing-popup-banner',
    async () => {
      const res = await api.get(ENDPOINTS.GET_MARKETING_POPUP_BANNER);
      return res.data;
    },
    ['marketing-popup-banner'],
    3600
  );
}

/* =========================
   ISR enabled function for COMPANY LIABILITES
========================= */
export async function getCompanyLiabilities(forceRefresh = false) {
  if (forceRefresh) {
    await revalidateUniversalCache('company-liabilities');
  }
  
  return universalCache(
    'company-liabilities',
    async () => {
      const res = await api.get(ENDPOINTS.COMPANY_LIABILITIES);
      return res.data;
    },
    ['company-liabilities'],
    3600
  );
}

// Keep only ISR for featured products
export async function getFeaturedProducts(forceRefresh = false) {
  if (forceRefresh) {
    await revalidateUniversalCache('featured-products');
  }
  
  return universalCache(
    'featured-products',
    async () => {
      const res = await api.get(ENDPOINTS.PRODUCTS_FEATURED);
      return res.data;
    },
    ['featured-products'],
    3600
  );
}

// ISR enabled functions for product tabs
export async function getBestSellingProducts(forceRefresh = false) {
  if (forceRefresh) {
    await revalidateUniversalCache('best-selling-products');
  }

  return universalCache(
    'best-selling-products',
    async () => {
      const res = await api.get(ENDPOINTS.PRODUCTS_BEST_SELLINGS);
      return res.data;
    },
    ['best-selling-products', 'products'],
    3600
  );
}

export async function getTopRatedProducts(forceRefresh = false) {
  if (forceRefresh) {
    await revalidateUniversalCache('top-rated-products');
  }

  return universalCache(
    'top-rated-products',
    async () => {
      const res = await api.get(ENDPOINTS.PRODUCTS_TOP_RATED);
      return res.data;
    },
    ['top-rated-products', 'products'],
    3600
  );
}

// ISR enabled function for Deal of the Day
export async function getDealOfTheDay(forceRefresh = false) {
  if (forceRefresh) {
    await revalidateUniversalCache('deal-of-the-day');
  }
  
  return universalCache(
    'deal-of-the-day',
    async () => {
      const res = await api.get(ENDPOINTS.DEAL_OF_THE_DAY);
      return res.data;
    },
    ['deal-of-the-day'],
    3600
  );
}

// ISR enabled function for New Arrival Products
export async function getNewArrivalProducts(forceRefresh = false) {
  if (forceRefresh) {
    await revalidateUniversalCache('new-arrival-products');
  }
  
  return universalCache(
    'new-arrival-products',
    async () => {
      const res = await api.get(ENDPOINTS.PRODUCTS_NEW_ARRIVALS);
      return res.data;
    },
    ['new-arrival-products'],
    3600
  );
}

export async function getTelephoneCountryCodes() {
  const res = await api.get(ENDPOINTS.GET_TELEPHONE_COUNTRY_CODES);
  return res.data;
}
  
export async function getFeaturedDealProducts(forceRefresh = false) {
  if (forceRefresh) {
    await revalidateUniversalCache('featured-deal-products');
  }

  return universalCache(
    'featured-deal-products',
    async () => {
      const res = await api.get(ENDPOINTS.PRODUCTS_FEATURE_DEAL_PRODUCTS);
      return res.data;
    },
    ['featured-deal-products', 'products'],
    3600
  );
}
  
export async function getHomeBlockBanner(forceRefresh = false) {
  if (forceRefresh) {
    await revalidateUniversalCache('home-block-banner');
  }

  return universalCache(
    'home-block-banner',
    async () => {
      const res = await api.get(ENDPOINTS.HOME_BLOCK_BANNERS);
      return res.data;
    },
    ['home-block-banner'],
    3600
  );
}

// ISR enabled function for Brands
export async function getBrands(forceRefresh = false) {
  if (forceRefresh) {
    await revalidateUniversalCache('brands');
  }
  
  return universalCache(
    'brands',
    async () => {
      const res = await api.get(ENDPOINTS.BRANDS);
      return res.data;
    },
    ['brands'],
    3600
  );
}

// ISR enabled function for Bottom Text Cards
export async function getBottomTextCards(forceRefresh = false) {
  if (forceRefresh) {
    await revalidateUniversalCache('bottom-text-cards');
  }
  
  return universalCache(
    'bottom-text-cards',
    async () => {
      const res = await api.get(ENDPOINTS.BOTTOM_TEXT_CARDS);
      return res.data;
    },
    ['bottom-text-cards'],
    3600
  );
}

export async function getStoreLocations() {
  const res = await api.get(ENDPOINTS.STORE_LOCATIONS);
  return res.data;
}

export async function getStoreDetails(slug) {
  const res = await api.get(`${ENDPOINTS.STORE_DETAILS}?slug=${slug}`);
  return res.data;
}

export async function getDynamicPage(slug, forceRefresh = false) {
  const normalizedSlug = String(slug || "").trim();
  if (!normalizedSlug) return null;

  const cacheKey = `business-page-${normalizedSlug}`;
  if (forceRefresh) {
    await revalidateUniversalCache(cacheKey);
  }

  return universalCache(
    cacheKey,
    async () => {
      const res = await api.get(ENDPOINTS.DYNAMIC_PAGE, {
        params: { slug: normalizedSlug },
      });
      return res.data;
    },
    [
      "business-pages",
      cacheKey,
      "seo",
      "seo-business_page",
      `seo-business_page-${normalizedSlug}`,
    ],
    3600
  );
}

export async function getBusinessPage(slug, forceRefresh = false) {
  try {
    const response = await getDynamicPage(slug, forceRefresh);
    return response?.data?.page || null;
  } catch (error) {
    if (error?.response?.status === 404) return null;
    throw error;
  }
}

export async function submitContactUsForm(data) {
  const res = await api.post(ENDPOINTS.CONTACT_US, data);
  return res.data;
}

export async function getFAQ() {
  const res = await api.get(ENDPOINTS.FAQ);
  return res.data;
}

export async function getBusinessPages(forceRefresh = false) {
  if (forceRefresh) {
    await revalidateUniversalCache('business-pages');
  }

  return universalCache(
    'business-pages',
    async () => {
      const res = await api.get(ENDPOINTS.BUSINESS_PAGES);
      return res.data;
    },
    ['business-pages', 'footer'],
    3600
  );
}

export async function getFooterData(forceRefresh = false) {
  if (forceRefresh) {
    await revalidateUniversalCache('footer');
  }

  return universalCache(
    'footer-data',
    async () => {
      const [configResponse, pagesResponse] = await Promise.all([
        api.get(ENDPOINTS.CONFIG),
        api.get(ENDPOINTS.BUSINESS_PAGES),
      ]);

      return {
        config: configResponse.data,
        businessPages: pagesResponse.data,
      };
    },
    ['footer', 'global-config', 'business-pages'],
    3600
  );
}

export async function submitPreOrder(data) {
  const res = await api.post(ENDPOINTS.PRE_ORDER, data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
}

export async function getTrendingSearches() {
  const res = await api.get(ENDPOINTS.TRENDING_SEARCHES);
  return res.data;
}

export async function getSearchedProducts(query) {
  const res = await api.get(ENDPOINTS.LIGHT_SEARCHED_PRODUCTS, {
    params: { keyword: query },
  });
  return res.data;
}

// Get filtered products with ISR caching
export async function getFilteredProducts(filters, forceRefresh = false) {
  // Create a deterministic cache key based on filters
  const sortFilters = (obj) => {
    if (!obj || typeof obj !== 'object') return obj;
    const sorted = {};
    Object.keys(obj).sort().forEach(key => {
      sorted[key] = sortFilters(obj[key]);
    });
    return sorted;
  };
  
  const sortedFilters = sortFilters(filters);
  const cacheKey = `filtered-products-${JSON.stringify(sortedFilters)}`;
  
  if (forceRefresh) {
    await revalidateUniversalCache(cacheKey);
    await revalidateUniversalCache('filtered-products');
  }
  
  return universalCache(
    cacheKey,
    async () => {
      console.log(`[API Call] Fetching filtered products with filters:`, filters);
      const res = await api.get(ENDPOINTS.PRODUCT_FILTER, {
        params: filters,
        timeout: 15000,
      });
      return res.data;
    },
    [cacheKey, 'filtered-products', 'products'],
    3600
  );
}

export async function filterProducts(filters, options = {}) {
  const res = await api.get(ENDPOINTS.PRODUCT_FILTER, {
    params: filters,
    signal: options.signal,
  });
  return res.data;
}

// ISR enabled function for product details
export async function getProductDetails(slug, forceRefresh = false) {
  const cacheKey = `product-${slug}`;
  
  if (forceRefresh) {
    await revalidateUniversalCache(cacheKey);
    await revalidateUniversalCache('products');
  }
  
  return universalCache(
    cacheKey,
    async () => {
      const res = await api.get(`${ENDPOINTS.PRODUCT_DETAILS}/${slug}`);
      return res.data;
    },
    [cacheKey, 'products'],
    3600
  );
}


// ISR enabled function for related products
export async function getRelatedProducts(productId, forceRefresh = false) {
  const cacheKey = `related-products-${productId}`;
  
  if (forceRefresh) {
    revalidateCustomTag(cacheKey);
  }
  
  return withCache(
    cacheKey,
    async () => {
      const res = await api.get(`${ENDPOINTS.RELATED_PRODUCTS}/${productId}`, {
        timeout: 10000,
      });
      return res.data;
    },
    [cacheKey, 'related-products']
  );
}

export async function registerUser(data) {
  const res = await api.post(ENDPOINTS.AUTH_REGISTER, data);
  return res.data;
}

export async function loginUser(data) {
  const res = await api.post(ENDPOINTS.AUTH_LOGIN, data);
  return res.data;
}

export async function logoutUser() {
  const res = await api.post(ENDPOINTS.AUTH_LOGOUT);
  return res.data;
}

export async function resetPassword(data) {
  const res = await api.post(ENDPOINTS.AUTH_PASSWORD_RESET, data);
  return res.data;
}

// Cart
export async function getCart() {
  let headers = {};
  let params = {};
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("snapcart_token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else {
      const guestId = localStorage.getItem("guest_id");
      if (guestId) params.guest_id = guestId;
    }
  }
  const res = await api.get(ENDPOINTS.CART, { params, headers });
  return res.data;
}

export async function addToCart(data) {
  let payload = { ...data };
  let headers = {};
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("snapcart_token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else {
      const guestId = localStorage.getItem("guest_id");
      if (guestId) payload.guest_id = guestId;
    }
  }
  // Remove undefined/null fields
  Object.keys(payload).forEach(
    (k) => (payload[k] === undefined || payload[k] === null) && delete payload[k]
  );
  const res = await api.post(ENDPOINTS.ADD_TO_CART, payload, { headers });
  return res.data;
}

export async function updateCartItem(data) {
  let payload = { ...data };
  let headers = {};
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("snapcart_token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else {
      const guestId = localStorage.getItem("guest_id");
      if (guestId) payload.guest_id = guestId;
    }
  }
  const res = await api.post(ENDPOINTS.UPDATE_CART_ITEM, payload, { headers });
  return res.data;
}

export async function removeCartItem(data) {
  let payload = { ...data };
  let headers = {};
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("snapcart_token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else {
      const guestId = localStorage.getItem("guest_id");
      if (guestId) payload.guest_id = guestId;
    }
  }
  // Correct usage: payload as 2nd arg, headers as 3rd arg
  const res = await api.post(ENDPOINTS.REMOVE_CART_ITEM, payload, { headers });
  return res.data;
}

export async function removeAllCartItems() {
  let headers = {};
  let payload = {};
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("snapcart_token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else {
      const guestId = localStorage.getItem("guest_id");
      if (guestId) payload.guest_id = guestId;
    }
  }
  const res = await api.post(ENDPOINTS.REMOVE_CART_ALL_ITEMS, payload, { headers });
  return res.data;
}

export async function getCustomerInfo() {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  if (!token) {
    if (!localStorage.getItem("snapcart_token")) {
        localStorage.setItem("snapcart_last_route", window.location.pathname);
        router.push("/auth/login");
      }
      return;
  }
  const res = await api.get(ENDPOINTS.CUSTOMER_INFO, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function updateCustomerProfile(data) {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  const formData = new FormData();

  // Always append all required fields, even if empty string
  formData.append("f_name", data.f_name ?? "");
  formData.append("l_name", data.l_name ?? "");
  formData.append("phone", data.phone ?? "");
  formData.append("email", data.email ?? "");
  if (data.password) formData.append("password", data.password);
  if (data.image) formData.append("image", data.image);
  formData.append("_method", "POST"); // Laravel expects this for POST with FormData

  const res = await api.post(ENDPOINTS.CUSTOMER_UPDATE_PROFILE, formData, {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
}

export async function getCustomerOrderList() {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  if (!token) {
    if (!localStorage.getItem("snapcart_token")) {
        localStorage.setItem("snapcart_last_route", window.location.pathname);
        router.push("/auth/login");
      }
      return;
  }
  const res = await api.get(ENDPOINTS.CUSTOMER_ORDER_LIST, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.data;
}

export async function getCustomerOrderDetails(order_id) {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  if (!token) {
    if (!localStorage.getItem("snapcart_token")) {
        localStorage.setItem("snapcart_last_route", window.location.pathname);
        router.push("/auth/login");
      }
      return;
  }
  const res = await api.get(`${ENDPOINTS.CUSTOMER_ORDER_DETAILS}?order_id=${order_id}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.data;
}

export async function getCustomerWishlist() {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  if (!token) {
    if (!localStorage.getItem("snapcart_token")) {
        localStorage.setItem("snapcart_last_route", window.location.pathname);
        router.push("/auth/login");
      }
      return;
  }
  const res = await api.get(ENDPOINTS.CUSTOMER_WISHLIST, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.data;
}

export async function removeFromWishlist(product_id) {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  if (!token) {
    if (!localStorage.getItem("snapcart_token")) {
        localStorage.setItem("snapcart_last_route", window.location.pathname);
        router.push("/auth/login");
      }
      return;
  }
  const res = await api.post(`${ENDPOINTS.CUSTOMER_WISHLIST_REMOVE}?product_id=${product_id}`, {}, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.data;
}

export async function addToWishlist(product_id) {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  if (!token) {
    if (!localStorage.getItem("snapcart_token")) {
        localStorage.setItem("snapcart_last_route", window.location.pathname);
        router.push("/auth/login");
      }
      return;
  }
  const res = await api.post(`${ENDPOINTS.CUSTOMER_WISHLIST_ADD}?product_id=${product_id}`, {}, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function getCustomerSupportTickets() {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  if (!token) {
    // router.push('/auth/login');
    if (!localStorage.getItem("snapcart_token")) {
      localStorage.setItem("snapcart_last_route", window.location.pathname);
      router.push("/auth/login");
    }
    return;
  }
  const res = await api.get(ENDPOINTS.CUSTOMER_SUPPORT_TICKET_LIST, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.data;
}

export async function createCustomerSupportTicket(data) {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  const formData = new FormData();
  formData.append("subject", data.subject);
  formData.append("type", data.type);
  formData.append("priority", data.priority);
  formData.append("description", data.description);
  if (data.images && Array.isArray(data.images)) {
    data.images.forEach((img) => formData.append("image[]", img));
  }
  const res = await api.post(ENDPOINTS.CUSTOMER_SUPPORT_TICKET_CREATE, formData, {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
}

export async function getCustomerSupportTicketConv(ticketId) {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  const res = await api.get(`${ENDPOINTS.CUSTOMER_SUPPORT_TICKET_CONV}/${ticketId}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.data;
}

export async function replyCustomerSupportTicket(ticketId, message, images) {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  const formData = new FormData();
  formData.append("message", message);
  if (images && Array.isArray(images)) {
    images.forEach((img) => formData.append("image[]", img));
  }
  const res = await api.post(`${ENDPOINTS.CUSTOMER_SUPPORT_TICKET_REPLY}/${ticketId}`, formData, {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
}

export async function closeCustomerSupportTicket(ticketId) {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  const res = await api.get(`${ENDPOINTS.CUSTOMER_SUPPORT_TICKET_CLOSE}/${ticketId}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.data;
}

export async function getCustomerAddressList() {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  const res = await api.get(ENDPOINTS.CUSTOMER_ADDRESS_LIST, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.data;
}

export async function addCustomerAddress(data) {
  let headers = {};
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null) formData.append(key, value);
  });

  if (typeof window !== "undefined") {
    const token = localStorage.getItem("snapcart_token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else {
      const guestId = localStorage.getItem("guest_id");
      if (guestId) formData.append("guest_id", guestId);
    }
  }

  const res = await api.post(ENDPOINTS.CUSTOMER_ADDRESS_ADD, formData, {
    headers: {
      ...headers,
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
}

export async function deleteCustomerAddress(address_id) {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  // Pass {} as body, headers as 3rd arg
  const res = await api.post(`${ENDPOINTS.CUSTOMER_ADDRESS_DELETE}?address_id=${address_id}`, {}, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.data;
}

export async function getAddressDetails(address_id) {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  const res = await api.get(`${ENDPOINTS.GET_ADDRESS_DETAILS}?address_id=${address_id}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.data;
}

export async function getAddressGroupedbyType() {
  let headers = {};
  let params = {};
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("snapcart_token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else {
      const guestId = localStorage.getItem("guest_id");
      if (guestId) params.guest_id = guestId;
    }
  }
  const res = await api.get(ENDPOINTS.GET_ADDRESS_DETAILS_GROUPED, { params, headers });
  return res.data;
}

export async function getCustomerRestockList() {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  const res = await api.get(ENDPOINTS.CUSTOMER_RESTOCK_LIST, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.data;
}

export async function deleteCustomerRestock({ id, type }) {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  let url = ENDPOINTS.CUSTOMER_RESTOCK_DELETE;
  if (type === "all") url += "?type=all";
  else if (id) url += `?id=${id}`;
  const res = await api.post(url, {}, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.data;
}

export async function trackOrder({ order_id, phone_number }) {
  const res = await api.post(ENDPOINTS.ORDER_TRACK, { order_id, phone_number });
  return res.data;
}

export async function getCouponList() {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  const res = await api.get(ENDPOINTS.COUPON_LIST, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.data;
}

export async function checkRestockRequest(product_id) {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  const res = await api.get(`${ENDPOINTS.CART_CHECK_RESTOCK}?product_id=${product_id}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.data;
}

export async function requestProductRestock(product_id) {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  const res = await api.post(`${ENDPOINTS.CART_PRODUCT_RESTOCK}?id=${product_id}`, {}, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.data;
}

export async function getShippingMethods() {
  const res = await api.get(ENDPOINTS.SHIPPING_METHODS);
  return res.data;
}

export async function chooseShippingForOrder(cart_group_id, shipping_method_id) {
  let headers = {};
  let payload = {
    cart_group_id,
    id: shipping_method_id,
  };
  
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("snapcart_token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else {
      const guestId = localStorage.getItem("guest_id");
      if (guestId) payload.guest_id = guestId;
    }
  }
  
  try {
    const res = await api.post(ENDPOINTS.CHOOSE_SHIPPING_FOR_ORDER, payload, { headers });
    return res.data;
  } catch (error) {
    console.error("Shipping API error:", error);
    throw error;
  }
}

export async function getChoosenShippingMethod() {
  let headers = {};
  let params = {};
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("snapcart_token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else {
      const guestId = localStorage.getItem("guest_id");
      if (guestId) params.guest_id = guestId;
    }
  }
  const res = await api.get(ENDPOINTS.CHOOSEN_SHIPPING_METHOD, { params, headers });
  return res.data;
}

export async function applyCoupon(code) {
  let headers = {};
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("snapcart_token");
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await api.get(`${ENDPOINTS.COUPON_APPLY}?code=${encodeURIComponent(code)}`, { headers });
  return res.data;
}

export async function getOfflinePaymentMethods() {
  let headers = {};
  let params = {};
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("snapcart_token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else {
      const guestId = localStorage.getItem("guest_id");
      if (guestId) params.guest_id = guestId;
    }
  }
  const res = await api.get(ENDPOINTS.OFFLINE_PAYMENT_METHOD_LIST, { params, headers });
  return res.data;
}

export async function placeOrder({
  coupon_code,
  order_note,
  shipping_method_id,
  address_id,
  billing_address_id,
  is_check_create_account,
  password,
}) {
  let headers = {};
  let params = {
    coupon_code,
    order_note,
    shipping_method_id,
    address_id,
    billing_address_id,
    is_check_create_account,
    password,
  };
  
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("snapcart_token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else {
      const guestId = localStorage.getItem("guest_id");
      if (guestId) params.guest_id = guestId;
    }
  }
  
  console.log("Order API call params:", params);
  
  //stop placing order to see the prams

  Object.keys(params).forEach(
    (k) => (params[k] === undefined || params[k] === null || params[k] === "") && delete params[k]
  );
  
  const res = await api.get(ENDPOINTS.ORDER_PLACE, { params, headers });
  return res.data;
}

export async function placeOrderByOfflinePayment({
  coupon_code,
  order_note,
  payment_note,
  shipping_method_id,
  address_id,
  billing_address_id,
  method_id,
  method_informations,
  is_check_create_account,
  password,
}) {
  let headers = {};
  let payload = {
    coupon_code,
    order_note,
    payment_note,
    shipping_method_id,
    address_id,
    billing_address_id,
    method_id,
    method_informations,
    is_check_create_account,
    password,
  };
  
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("snapcart_token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else {
      const guestId = localStorage.getItem("guest_id");
      if (guestId) payload.guest_id = guestId;
    }
  }
  
  // Debugging জন্য
  console.log("Offline order placing with payload:", payload);
  
  Object.keys(payload).forEach(
    (k) => (payload[k] === undefined || payload[k] === null || payload[k] === "") && delete payload[k]
  );
  
  const res = await api.post(ENDPOINTS.ORDER_PLACE_OFFLINE_PAYMENT, payload, { headers });
  return res.data;
}

/* =========================
   REVIEWS
========================= */
export async function getProductReviews(product_id) {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  const res = await api.get(`${ENDPOINTS.GET_PRODUCT_REVIEWS}?product_id=${product_id}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.data;
}

export async function getProductReviewByProductAndOrder(product_id, order_id) {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  const res = await api.get(`${ENDPOINTS.GET_PRODUCT_REVIEW_BY_PRODUCT_AND_ORDER}?product_id=${product_id}&order_id=${order_id}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.data;
}

export async function submitProductReview(data) {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  const formData = new FormData();
  
  // Append required fields
  formData.append("product_id", data.product_id);
  formData.append("order_id", data.order_id);
  formData.append("comment", data.comment);
  formData.append("rating", data.rating);
  
  // Append images with the correct field name 'fileUpload[]'
  if (data.images && Array.isArray(data.images) && data.images.length > 0) {
    data.images.forEach((image) => {
      if (image instanceof File) {
        formData.append('fileUpload[]', image);
      }
    });
  }
  
  const res = await api.post(ENDPOINTS.SUBMIT_PRODUCT_REVIEW, formData, {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
}

export async function updateProductReview(data) {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  const formData = new FormData();
  
  // Append all required fields - note: backend expects 'id' not 'review_id'
  formData.append("id", data.review_id); // Changed from review_id to id
  formData.append("product_id", data.product_id);
  formData.append("order_id", data.order_id);
  formData.append("comment", data.comment);
  formData.append("rating", data.rating);
  
  // Append new images with the correct field name 'fileUpload[]'
  if (data.new_images && Array.isArray(data.new_images) && data.new_images.length > 0) {
    data.new_images.forEach((image, index) => {
      if (image instanceof File) {
        formData.append('fileUpload[]', image); // Keep as array notation
      }
    });
  }
  
  // Append deleted image IDs if needed (backend might handle this differently)
  if (data.deleted_images && Array.isArray(data.deleted_images) && data.deleted_images.length > 0) {
    data.deleted_images.forEach((imageId, index) => {
      formData.append(`deleted_images[${index}]`, imageId);
    });
  }
  
  console.log("Update review data being sent:", {
    id: data.review_id, // This will be sent as 'id'
    product_id: data.product_id,
    order_id: data.order_id,
    comment: data.comment,
    rating: data.rating,
    new_images_count: data.new_images?.length || 0,
    deleted_images_count: data.deleted_images?.length || 0
  });
  
  const res = await api.post(ENDPOINTS.UPDATE_PRODUCT_REVIEW, formData, {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
}

export async function deleteReviewImage(review_id, image_name) {
  const token = typeof window !== "undefined" ? localStorage.getItem("snapcart_token") : null;
  const formData = new FormData();
  
  formData.append("id", review_id);
  formData.append("name", image_name);
  
  console.log("Deleting review image:", { review_id, image_name });
  
  const res = await api.post(ENDPOINTS.DELETE_REVIEW_IMAGE, formData, {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
}

export async function getEmiBanks() {
  const res = await api.get(ENDPOINTS.EMI_BANKS);
  return res.data;
}

export async function getOffersType() {
  const res = await api.get(ENDPOINTS.OFFERS_TYPE);
  return res.data;
}

/* =========================
   DIGITAL PAYMENT (SSLCOMMERZ) - UPDATED
========================= */
export async function initiateSSLCommerzPayment(data) {
  let headers = {};
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("snapcart_token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else {
      const guestId = localStorage.getItem("guest_id");
      if (guestId) {
        data.guest_id = guestId;
      }
    }
  }

  const configuredFallbackBase = process.env.NEXT_PUBLIC_SSLCOMMERZ_FALLBACK_BASE_URL
    || process.env.NEXT_PUBLIC_SITE_URL
    || window.location.origin;
  const fallbackBaseUrl = configuredFallbackBase.replace(/\/$/, "");
  data.callback_url = `${fallbackBaseUrl}/checkout/sslcommerz-callback`;

  console.log("SSLCommerz Payment Data:", data);
  
  try {
    const res = await api.post(ENDPOINTS.SSLCOMMERZ_INITIATE_PAYMENT, data, { 
      headers: {
        ...headers,
        'Content-Type': 'application/json'
      } 
    });
    
    console.log("SSLCommerz Initiate Response:", res.data);
    return res.data;
  } catch (error) {
    console.error("SSLCommerz Initiate Error:", error.response?.data || error.message);
    throw error;
  }
}

/* =========================
   VERIFY AND COMPLETE SSLCOMMERZ ORDER
========================= */
export async function verifyAndCompleteSSLCommerzOrder(paymentData) {
  let headers = {};
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("snapcart_token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else {
      const guestId = localStorage.getItem("guest_id");
      if (guestId) paymentData.guest_id = guestId;
    }
  }
  
  const res = await api.post(`${ENDPOINTS.SSLCOMMERZ_SUCCESS}`, paymentData, { 
    headers: {
      ...headers,
      'Content-Type': 'application/json'
    } 
  });
  return res.data;
}

/* =========================
   PLACE ORDER WITH DIGITAL PAYMENT
========================= */
export async function placeOrderWithDigitalPayment(orderData) {
  let headers = {};
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("snapcart_token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else {
      const guestId = localStorage.getItem("guest_id");
      if (guestId) orderData.guest_id = guestId;
    }
  }

  console.log("Placing Order with Digital Payment:", orderData);
  
  try {
    const res = await api.post(ENDPOINTS.ORDER_PLACE_WITH_DIGITAL, orderData, { 
      headers: {
        ...headers,
        'Content-Type': 'application/json'
      } 
    });
    
    console.log("Place Order Response:", res.data);
    return res.data;
  } catch (error) {
    console.error("Place Order Error:", error.response?.data || error.message);
    throw error;
  }
}

/* =========================
   CHECK PAYMENT STATUS
========================= */
export async function checkSSLCommerzPaymentStatus(transactionId) {
  let headers = {};
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("snapcart_token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const res = await api.post(`${ENDPOINTS.SSLCOMMERZ_CHECK_STATUS}`, { 
    transaction_id: transactionId 
  }, { 
    headers: {
      ...headers,
      'Content-Type': 'application/json'
    } 
  });
  
  return res.data;
}

export async function sendForgotPasswordEmail(email) {
  const res = await api.post(`${ENDPOINTS.AUTH_FORGOT_PASSWORD_EMAIL}?email=${encodeURIComponent(email)}`);
  return res.data;
}

export async function resetForgotPassword({ email, otp, password, password_confirmation }) {
  const params = new URLSearchParams({
    email,
    otp,
    password,
    password_confirmation,
  }).toString();
  const res = await api.post(`${ENDPOINTS.AUTH_FORGOT_PASSWORD_RESET}?${params}`);
  return res.data;
}
