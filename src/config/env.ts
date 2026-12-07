export const ENV = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, ''),
  apiPrefix: (import.meta.env.VITE_API_PREFIX || '/api').replace(/\/$/, ''),
} as const;
