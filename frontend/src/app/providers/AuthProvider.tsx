import { PropsWithChildren, useEffect, useRef } from 'react';
import { useAuthStore } from '@/entities/auth/model/authStore';
import { setAuthHandlers } from '@/shared/api/axios';
import { authApi } from '@/entities/auth/api/authApi';

/**
 * Провайдер:
 * - настраивает axios (access token + refresh/retry)
 * - делает bootstrap (/api/auth/me)
 * - планирует refresh за 5 минут до истечения access_token
 */
export function AuthProvider({ children }: PropsWithChildren) {
  const bootstrap = useAuthStore((s) => s.bootstrap);
  const token = useAuthStore((s) => s.token);
  const setToken = useAuthStore((s) => s.setToken);
  const logout = useAuthStore((s) => s.logout);

  const refreshTimerRef = useRef<number | null>(null);

  // 1) сначала конфигурируем axios (чтобы /me ушёл с access_token), потом bootstrap
  useEffect(() => {
    
    setAuthHandlers({
      getAccessToken: () => useAuthStore.getState().token?.access_token ?? null,
      getRefreshToken: () => useAuthStore.getState().token?.refresh_token ?? null,
      onTokenUpdate: (tp) => setToken(tp),
      onLogout: () => logout(),
      refresh: async (refreshToken) => {
        const res = await authApi.refreshToken(refreshToken);
        return res.token;
      }
    });

    bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2) планирование refresh за 5 минут до истечения
  useEffect(() => {
    if (refreshTimerRef.current) {
      window.clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }

    if (!token?.expires_at) return;

    const expiresAt = new Date(token.expires_at).getTime();
    const now = Date.now();
    const fiveMin = 5 * 60 * 1000;

    const delay = Math.max(0, expiresAt - now - fiveMin);

    refreshTimerRef.current = window.setTimeout(async () => {
      try {
        const refreshToken = useAuthStore.getState().token?.refresh_token;
        if (!refreshToken) return;
        const newToken = await authApi.refreshToken(refreshToken);
        setToken(newToken.token);
      } catch (e) {
        logout();
      }
    }, delay);

    return () => {
      if (refreshTimerRef.current) {
        window.clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
    };
  }, [token?.expires_at, logout, setToken, token?.refresh_token]);

  return children;
}
