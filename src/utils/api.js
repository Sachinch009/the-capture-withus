/**
 * Centralized API & Media URL resolver for The Capture With Us (CWU).
 *
 * Rules:
 * 1. If VITE_API_URL is configured (e.g. "https://cwu-backend.onrender.com"),
 *    it routes all /api and /uploads calls directly to that backend.
 * 2. If VITE_API_URL is NOT set (empty / undefined):
 *    - In dev: Vite proxy routes /api and /uploads to http://localhost:5001
 *    - In production: Relative /api calls work via Vercel rewrites (or same-domain hosting).
 * 3. apiFetch automatically includes `credentials: "include"` and attaches
 *    the Authorization Bearer token from localStorage for seamless cross-domain auth.
 */

// Strip trailing slashes and normalize host root (remove trailing /api if present)
const rawBase = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
export const API_HOST = rawBase.endsWith("/api") ? rawBase.slice(0, -4) : rawBase;
export const API_BASE = API_HOST ? `${API_HOST}/api` : "/api";

/**
 * Resolves an API endpoint path.
 * Examples:
 *   apiUrl("/api/settings") -> "http://localhost:5001/api/settings"
 *   apiUrl("/settings")     -> "http://localhost:5001/api/settings"
 */
export function apiUrl(path = "") {
  if (!path || typeof path !== "string") return "";
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  let cleanPath = path.startsWith("/") ? path : `/${path}`;
  if (!cleanPath.startsWith("/api")) {
    cleanPath = `/api${cleanPath}`;
  }
  return API_HOST ? `${API_HOST}${cleanPath}` : cleanPath;
}

/**
 * Resolves a media / upload asset URL.
 * Handles external CDN URLs (Unsplash, Cloudinary, AWS S3) and local backend uploads.
 */
export function mediaUrl(path = "") {
  if (!path || typeof path !== "string") return "";
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("data:") ||
    path.startsWith("blob:")
  ) {
    return path;
  }
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return API_HOST ? `${API_HOST}${cleanPath}` : cleanPath;
}

/**
 * Enhanced fetch wrapper with default credentials, authorization, and base URL resolution.
 */
export async function apiFetch(endpoint, options = {}) {
  const url = apiUrl(endpoint);
  const token = typeof window !== "undefined" ? localStorage.getItem("cwu_admin_token") : null;

  const headers = {
    ...options.headers,
  };

  if (token && !headers["Authorization"] && !headers["authorization"]) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const defaultOptions = {
    credentials: "include", // Essential for cross-domain cookie transmission
    ...options,
    headers,
  };

  return fetch(url, defaultOptions);
}

// Global fetch interceptor ensuring all existing admin managers and upload utilities
// seamlessly use VITE_API_URL and include authorization headers without code changes
if (typeof window !== "undefined" && !window.__cwu_fetch_interceptor_installed__) {
  window.__cwu_fetch_interceptor_installed__ = true;
  const originalFetch = window.fetch;

  window.fetch = async function (input, init = {}) {
    let isApiOrUpload = false;
    let targetUrl = input;

    if (typeof input === "string") {
      if (input.startsWith("/api") || input.startsWith("/uploads")) {
        isApiOrUpload = true;
        targetUrl = apiUrl(input);
      }
    } else if (input instanceof URL) {
      if (input.pathname.startsWith("/api") || input.pathname.startsWith("/uploads")) {
        isApiOrUpload = true;
        targetUrl = apiUrl(input.pathname + input.search);
      }
    }

    if (isApiOrUpload) {
      const options = { ...init };
      const headers = new Headers(options.headers || (input instanceof Request ? input.headers : {}));

      const token = localStorage.getItem("cwu_admin_token");
      if (token && !headers.has("Authorization") && !headers.has("authorization")) {
        headers.set("Authorization", `Bearer ${token}`);
      }

      if (!options.credentials) {
        options.credentials = "include";
      }
      options.headers = headers;

      return originalFetch.call(this, targetUrl, options);
    }

    return originalFetch.call(this, input, init);
  };
}
