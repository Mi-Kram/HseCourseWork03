export const env = {
  apiBaseUrl: (window as any).__APP_CONFIG__?.API_BASE_URL?.toString()?.trim() || ''
};