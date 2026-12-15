import axios from 'axios';

export const TOKEN_KEY = 'event_intelligence_token_v1';
export const AUTH_USER_KEY = 'event_intelligence_user_v1';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * Resolve backend-relative asset URLs (e.g. /api/uploads/images/...) against
 * VITE_API_BASE_URL when Frontend and Backend are hosted on different origins.
 */
export function resolveApiAssetUrl(url) {
  if (!url || typeof url !== 'string') return '';
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('blob:')
  ) {
    return url;
  }
  if (url.startsWith('/') && /^https?:\/\//i.test(API_BASE_URL)) {
    try {
      const origin = new URL(API_BASE_URL).origin;
      return `${origin}${url}`;
    } catch {
      return url;
    }
  }
  return url;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const reqUrl = error?.config?.url || '';
    const isAuthEndpoint = reqUrl.includes('/auth/login') || reqUrl.includes('/auth/register');

    if (status === 401 && !isAuthEndpoint && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
      window.dispatchEvent(new CustomEvent('eventpulse:auth-expired'));
    }
    return Promise.reject(error);
  }
);

export function extractApiErrorMessage(err, fallback = 'Request failed. Please try again.') {
  const data = err?.response?.data;
  if (data?.validationErrors) {
    const firstMsg = Object.values(data.validationErrors)[0];
    if (firstMsg) return firstMsg;
  }
  if (data?.message) return data.message;
  if (err?.code === 'ERR_NETWORK' || err?.response?.status >= 500) {
    return 'Unable to reach Spring Boot backend server (http://localhost:8080). Ensure the backend and database are running.';
  }
  return err?.message || fallback;
}
