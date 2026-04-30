import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { env } from '@/shared/config/env';

type TokenPair = {
  access_token: string;
  refresh_token: string;
  expires_at: string; // ISO string
};

type AuthHandlers = {
  getAccessToken: () => string | null;
  getRefreshToken: () => string | null;
  onTokenUpdate: (token: TokenPair) => void;
  onLogout: () => void;
  refresh: (refreshToken: string) => Promise<TokenPair>;
};

let handlers: AuthHandlers | null = null;

export function setAuthHandlers(next: AuthHandlers) {
  handlers = next;
}

export const api: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 0
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = handlers?.getAccessToken?.();

  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<TokenPair> | null = null;

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const status = error.response?.status;
    const originalRequest = error.config as any;

    // Не пытаемся refresh для auth-эндпоинтов и при отсутствии хендлеров
    const url = originalRequest?.url?.toString() ?? '';
    const isAuthEndpoint =
      url.includes('/api/auth/login') ||
      url.includes('/api/auth/register') ||
      url.includes('/api/auth/refresh-token');

    if (status === 401 && !isAuthEndpoint && handlers && !originalRequest?._retry) {
      originalRequest._retry = true;

      const refreshToken = handlers.getRefreshToken();
      if (!refreshToken) {
        handlers.onLogout();
        return Promise.reject(error);
      }

      try {
        if (!refreshPromise) {
          refreshPromise = handlers.refresh(refreshToken);
        }
        const newToken = await refreshPromise;
        refreshPromise = null;

        handlers.onTokenUpdate(newToken);

        originalRequest.headers = originalRequest.headers ?? {};
        originalRequest.headers.Authorization = `Bearer ${newToken.access_token}`;

        return api.request(originalRequest);
      } catch (e) {
        refreshPromise = null;
        handlers.onLogout();
        return Promise.reject(e);
      }
    }

    return Promise.reject(error);
  }
);
