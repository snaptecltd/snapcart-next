import { API_CONFIG } from "./config";

const { PREFIX } = API_CONFIG;

export const ENDPOINTS = {
  GET_GUEST_ID: `${PREFIX}/get-guest-id`,
  VISITOR_TRACK: `${PREFIX}/visitors/track`,
  GET_MAIN_BANNERS: `${PREFIX}/get-main-banners`,
  GET_MARKETING_POPUP_BANNER: `${PREFIX}/get-marketing-popup-banner`,
  NAV_CATEGORIES: `${PREFIX}/nav-categories`,
  CONFIG: `${PREFIX}/config`,
  COMPANY_LIABILITIES: `${PREFIX}/company-reliability`,
  PRODUCTS_FEATURED: `${PREFIX}/products/featured`,
  PRODUCTS_BEST_SELLINGS: `${PREFIX}/products/best-sellings`,
  PRODUCTS_TOP_RATED: `${PREFIX}/products/top-rated`,
  DEAL_OF_THE_DAY: `${PREFIX}/dealsoftheday/deal-of-the-day`,
  PRODUCTS_NEW_ARRIVALS: `${PREFIX}/products/new-arrival`,
  GET_TELEPHONE_COUNTRY_CODES: `${PREFIX}/get-telephone-country-codes`,
  PRODUCTS_FEATURE_DEAL_PRODUCTS: `${PREFIX}/products/featured-deal-products`,
  HOME_BLOCK_BANNERS: `${PREFIX}/get-home-block-banner`,
  BRANDS: `${PREFIX}/brands`,
  BOTTOM_TEXT_CARDS: `${PREFIX}/bottom-text-cards`,
  STORE_LOCATIONS: `${PREFIX}/store-locations`,
  STORE_DETAILS: `${PREFIX}/store/details`,
  DYNAMIC_PAGE: `${PREFIX}/page`,
  CONTACT_US: `${PREFIX}/contact-us`,
  FAQ: `${PREFIX}/faq`,
  BUSINESS_PAGES: `${PREFIX}/business-pages`,
  PRE_ORDER: `${PREFIX}/preorders/create`,
  TRENDING_SEARCHES: `${PREFIX}/products/most-searching`,
  LIGHT_SEARCHED_PRODUCTS: `${PREFIX}/products/light-search`,
  PRODUCT_FILTER: `${PREFIX}/products/search`,
  PRODUCT_DETAILS: `${PREFIX}/products/details`,
  RELATED_PRODUCTS: `${PREFIX}/products/related-products`,

  // seo and marketing endpoints
  SEO_SETTINGS: `${PREFIX}/seo/settings`,
  SEO_HEAD: `${PREFIX}/seo/head`,
  SEO_WEBMASTER_TOOLS: `${PREFIX}/seo/webmaster-tools`,
  SEO_ROBOTS_TXT: `${PREFIX}/seo/robots.txt`,
  SEO_SITEMAP: `${PREFIX}/seo/sitemap`,
  SEO_ROBOTS_META: `${PREFIX}/seo/robots-meta`,
  SEO_MARKETING_TOOLS: `${PREFIX}/seo/marketing-tools`,
  META_CONVERSIONS_EVENT: `${PREFIX}/meta/conversions/event`,

  // auth endpoints 
  AUTH_REGISTER: `${PREFIX}/auth/register`,
  AUTH_LOGIN: `${PREFIX}/auth/login`,
  AUTH_LOGOUT: `${PREFIX}/auth/logout`,
  AUTH_PASSWORD_RESET: `${PREFIX}/auth/password-reset`,
  AUTH_FORGOT_PASSWORD_EMAIL: `${PREFIX}/auth/forgot-password/email`,
  AUTH_FORGOT_PASSWORD_RESET: `${PREFIX}/auth/forgot-password/reset`,

  // cart endpoints 
  CART: `${PREFIX}/cart`,
  ADD_TO_CART: `${PREFIX}/cart/add`,
  UPDATE_CART_ITEM: `${PREFIX}/cart/update`,
  REMOVE_CART_ITEM: `${PREFIX}/cart/remove`,
  REMOVE_CART_ALL_ITEMS: `${PREFIX}/cart/remove-all`,

  // customer endpoints
  CUSTOMER_INFO: `${PREFIX}/customer/info`,
  CUSTOMER_UPDATE_PROFILE: `${PREFIX}/customer/update-profile`,
  CUSTOMER_ORDER_LIST: `${PREFIX}/customer/order/list`,
  CUSTOMER_ORDER_DETAILS: `${PREFIX}/customer/order/details`,

  // Add these review endpoints
  GET_PRODUCT_REVIEWS: `${PREFIX}/products/reviews`,
  SUBMIT_PRODUCT_REVIEW: `${PREFIX}/products/reviews/submit`,
  UPDATE_PRODUCT_REVIEW: `${PREFIX}/products/review/update`,
  GET_PRODUCT_REVIEW_BY_PRODUCT_AND_ORDER: `${PREFIX}/products/review/by/product-n-order`,
  DELETE_REVIEW_IMAGE: `${PREFIX}/products/review/delete-image`,

  // wishlist endpoints
  CUSTOMER_WISHLIST_ADD: `${PREFIX}/customer/wish-list/add`,
  CUSTOMER_WISHLIST: `${PREFIX}/customer/wish-list`,
  CUSTOMER_WISHLIST_REMOVE: `${PREFIX}/customer/wish-list/remove`,

  // support ticket endpoints
  CUSTOMER_SUPPORT_TICKET_LIST: `${PREFIX}/customer/support-ticket/get`,
  CUSTOMER_SUPPORT_TICKET_CREATE: `${PREFIX}/customer/support-ticket/create`,
  CUSTOMER_SUPPORT_TICKET_CONV: `${PREFIX}/customer/support-ticket/conv`,
  CUSTOMER_SUPPORT_TICKET_REPLY: `${PREFIX}/customer/support-ticket/reply`,
  CUSTOMER_SUPPORT_TICKET_CLOSE: `${PREFIX}/customer/support-ticket/close`,

  // address endpoints
  CUSTOMER_ADDRESS_LIST: `${PREFIX}/customer/address/list`,
  CUSTOMER_ADDRESS_ADD: `${PREFIX}/customer/address/add`,
  CUSTOMER_ADDRESS_DELETE: `${PREFIX}/customer/address`,
  GET_ADDRESS_DETAILS: `${PREFIX}/customer/address/get`,
  GET_ADDRESS_DETAILS_GROUPED: `${PREFIX}/customer/address/grouped-by-type`,

  // restock endpoints
  CUSTOMER_RESTOCK_LIST: `${PREFIX}/customer/restock-requests/list`,
  CUSTOMER_RESTOCK_DELETE: `${PREFIX}/customer/restock-requests/delete`,
  CART_CHECK_RESTOCK: `${PREFIX}/cart/check-restock-request`,
  CART_PRODUCT_RESTOCK: `${PREFIX}/cart/product-restock-request`,

  // order tracking endpoint
  ORDER_TRACK: `${PREFIX}/order/track-order`,

  // coupon endpoints
  COUPON_LIST: `${PREFIX}/coupon/list`,
  COUPON_APPLY: `${PREFIX}/coupon/apply`,
  
  // shipping methods endpoint
  SHIPPING_METHODS: `${PREFIX}/products/shipping-methods`,
  CHOOSE_SHIPPING_FOR_ORDER: `${PREFIX}/shipping-method/choose-for-order`, //need to pass cart_group_id and id (shipping method id)
  CHOOSEN_SHIPPING_METHOD: `${PREFIX}/shipping-method/chosen`,
  // offline payment methods
  OFFLINE_PAYMENT_METHOD_LIST: `${PREFIX}/customer/order/offline-payment-method-list`,
  
  // order place endpoint
  ORDER_PLACE: `${PREFIX}/customer/order/place`,
  ORDER_PLACE_OFFLINE_PAYMENT: `${PREFIX}/customer/order/place-by-offline-payment`,

  // EMI banks endpoint
  EMI_BANKS: `${PREFIX}/products/emi-banks`,

  //offers endpoint
  OFFERS_TYPE: `${PREFIX}/products/offers-types`,


  SSLCOMMERZ_INITIATE_PAYMENT: `${PREFIX}/digital-payment/sslcommerz/initiate`,
  SSLCOMMERZ_SUCCESS: `${PREFIX}/digital-payment/sslcommerz/success`,
  SSLCOMMERZ_FAILED: `${PREFIX}/digital-payment/sslcommerz/failed`,
  SSLCOMMERZ_CANCELED: `${PREFIX}/digital-payment/sslcommerz/canceled`,
  SSLCOMMERZ_CHECK_STATUS: `${PREFIX}/digital-payment/sslcommerz/check-status`,
  
  ORDER_PLACE_WITH_DIGITAL: `${PREFIX}/customer/order/place/place-with-digital-payment`,
  
};
