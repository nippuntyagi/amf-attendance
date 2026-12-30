/**
 * Axios instance — the single HTTP client used by all services.
 *
 * SSR-safe: guards localStorage/document/window.
 * - Request interceptor: attaches Bearer token (cookie on SSR/server, cookie+localStorage on client)
 * - Response interceptor: on 401, clears auth + redirects to /login (client only)
 */

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

/** Module-level SSR token, set by the SSR server before rendering. */
let ssrToken: string | null = null;
export function setSSRToken(token: string | null) {
  ssrToken = token;
}

function getToken(): string | null {
  // Browser: prefer cookie, fallback to localStorage (hydration backup)
  if (typeof document !== 'undefined') {
    const cookie = document.cookie
      .split('; ')
      .find((row) => row.startsWith('token='));
    if (cookie) {
      return cookie.split('=')[1];
    }
    try {
      return localStorage.getItem('token');
    } catch {
      return null;
    }
  }
  // Server: use the token passed by the SSR server
  return ssrToken;
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err: AxiosError) => {
    // Only clear auth + redirect on the client
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      document.cookie = 'token=; Max-Age=0; path=/';
      try {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } catch {}
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export default api;

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
}

export type { AxiosError };
