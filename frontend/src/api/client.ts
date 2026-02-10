const API_BASE = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? '' : 'http://localhost:3000');

export type TokenGetter = () => string | null;
export type OnRefresh = () => Promise<{ accessToken: string } | null>;

let tokenGetter: TokenGetter = () => null;
let onRefresh: OnRefresh | null = null;

export function setTokenGetter(getter: TokenGetter) {
  tokenGetter = getter;
}

export function setOnRefresh(cb: OnRefresh | null) {
  onRefresh = cb;
}

async function fetchWithAuth<T>(
  path: string,
  options: RequestInit & { token?: string; skipAuth?: boolean },
  retried = false,
): Promise<T> {
  const { token, skipAuth, ...init } = options;
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string>),
  };
  const accessToken = token ?? tokenGetter();
  if (accessToken && !skipAuth) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${accessToken}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && !skipAuth && !retried && onRefresh) {
    const refreshed = await onRefresh();
    if (refreshed) {
      return fetchWithAuth(path, { ...options, token: refreshed.accessToken }, true);
    }
  }

  if (!res.ok) {
    throw new Error(data.message || res.statusText || 'Request failed');
  }
  return data as T;
}

export async function api<T>(
  path: string,
  options: RequestInit & { token?: string; skipAuth?: boolean } = {},
): Promise<T> {
  return fetchWithAuth<T>(path, options);
}
