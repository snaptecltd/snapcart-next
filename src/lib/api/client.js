// src/lib/api/client.js
import axios from "axios";
import { API_CONFIG } from "./config";

const { BASE_URL, PREFIX } = API_CONFIG;

// Use environment variable for API URL
const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || BASE_URL;

export const api = axios.create({
  baseURL: `${API_URL}`,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if exists
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("snapcart_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for better error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      console.error('API Timeout:', error.config?.url);
    } else if (error.response) {
      console.error('API Error:', error.response.status, error.config?.url);
    } else if (error.request) {
      console.error('API No Response:', error.config?.url);
    }
    return Promise.reject(error);
  }
);