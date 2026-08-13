/**
 * api/axios.instance.ts
 *
 * The central Axios instance — the single place where:
 * - Base URL is set
 * - Default headers are set
 * - Access token is attached to every request
 * - 401 responses trigger refresh token flow
 * - Errors are transformed into a consistent format
 *
 * WHY NOT PLAIN FETCH:
 * Axios gives us:
 * - Interceptors (run code before/after every request)
 * - Automatic JSON serialization
 * - Cleaner error handling
 * - Request/response transformation
 *
 * REFRESH TOKEN INTERCEPTOR:
 * When the server returns 401 (token expired), we:
 * 1. Call /auth/refresh to get a new access token
 * 2. Retry the original request with the new token
 * 3. If refresh fails, log the user out
 *
 * This is transparent to the calling code — the hook just sees the
 * eventual success or failure, not the retry happening behind the scenes.
 */

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

// The access token lives in memory (not localStorage) for better security
// It's set by AuthContext after login/register/refresh
let accessToken: string | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

// The base URL comes from the Vite env variable
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // Send cookies (refresh token) with every request
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Request Interceptor ─────────────────────────────────────────────────────
// Attach the access token to every outgoing request

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ─────────────────────────────────────────────────────
// Handle 401 responses by refreshing the access token

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null = null): void {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else if (token) {
      promise.resolve(token);
    }
  });
  failedQueue = [];
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Only handle 401 errors that aren't already retries
    // and aren't the refresh endpoint itself
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/refresh') &&
      !originalRequest.url?.includes('/auth/login')
    ) {
      if (isRefreshing) {
        // Queue this request while refresh is in progress
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Call refresh endpoint — sends httpOnly cookie automatically
        const { data } = await apiClient.post<{
          data: { accessToken: string };
        }>('/auth/refresh');

        const newToken = data.data.accessToken;
        setAccessToken(newToken);
        processQueue(null, newToken);

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        setAccessToken(null);
        // Redirect to login only if not already on an auth page to prevent infinite reload loops
        const publicRoutes = ['/login', '/register'];
        if (!publicRoutes.includes(window.location.pathname)) {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);
