import { ENV } from '../config/env';
import { API_ENDPOINTS } from './endpoints';

type UnauthorizedListener = () => void;
const unauthorizedListeners = new Set<UnauthorizedListener>();

let activeRefreshPromise: Promise<boolean> | null = null;

export function onUnauthorized(listener: UnauthorizedListener): () => void {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

export function resolveApiUrl(path: string): string {
  if (!path.startsWith('/')) {
    return path;
  }
  return ENV.apiBaseUrl ? `${ENV.apiBaseUrl}${path}` : path;
}

export function resolveProofUrl(photoUrl: string): string {
  const legacyPrefix = '/uploads/attendance/';
  if (photoUrl.startsWith(legacyPrefix)) {
    const filename = photoUrl.slice(legacyPrefix.length);
    return resolveApiUrl(API_ENDPOINTS.attendance.proof(filename));
  }
  return resolveApiUrl(photoUrl);
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function tryRefreshSession(): Promise<boolean> {
  if (!activeRefreshPromise) {
    activeRefreshPromise = fetch(resolveApiUrl(API_ENDPOINTS.auth.refresh), {
      method: 'POST',
      credentials: 'include',
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        activeRefreshPromise = null;
      });
  }
  return activeRefreshPromise;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  allowRefresh = true,
): Promise<T> {
  const headers = new Headers(options.headers || {});

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(resolveApiUrl(path), {
    ...options,
    credentials: 'include',
    headers,
  });

  if (
    res.status === 401 &&
    allowRefresh &&
    path !== API_ENDPOINTS.auth.login &&
    path !== API_ENDPOINTS.auth.refresh &&
    path !== API_ENDPOINTS.auth.logout
  ) {
    const refreshed = await tryRefreshSession();
    if (refreshed) {
      return apiRequest<T>(path, options, false);
    }
    if (path !== API_ENDPOINTS.auth.me) {
      unauthorizedListeners.forEach((fn) => fn());
    }
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const msg = Array.isArray(data?.message)
      ? data.message.join(', ')
      : data?.message || `Request failed with status ${res.status}`;
    throw new ApiError(msg, res.status);
  }

  return data as T;
}
