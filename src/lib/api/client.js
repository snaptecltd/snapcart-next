import axios from "axios";
import { API_CONFIG } from "./config";

export const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: 10000, // Reduced timeout for faster failures
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Add response interceptor for better error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Log errors in development
    if (process.env.NODE_ENV === 'development') {
      console.error('API Error:', {
        url: error.config?.url,
        method: error.config?.method,
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
    }

    // Return a standardized error
    return Promise.reject({
      status: error.response?.status || 0,
      message: error.response?.data?.message || error.message || 'Network error',
      data: error.response?.data || null,
      isTimeout: error.code === 'ECONNABORTED',
      isNetworkError: !error.response
    });
  }
);

// Optional: token auto attach (later use)
api.interceptors.request.use((config) => {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});