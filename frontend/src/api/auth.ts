import { api } from './client';

export interface SignUpPayload {
  email: string;
  name: string;
  password: string;
}

export interface SignInPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  user: { id: string; email: string; name: string };
}

export function signUp(payload: SignUpPayload) {
  return api<AuthResponse>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
    skipAuth: true,
  });
}

export function signIn(payload: SignInPayload) {
  return api<AuthResponse>('/auth/signin', {
    method: 'POST',
    body: JSON.stringify(payload),
    skipAuth: true,
  });
}

export function refresh() {
  return api<AuthResponse>('/auth/refresh', {
    method: 'POST',
    skipAuth: true,
  });
}

export function logout() {
  return api<{ message: string }>('/auth/logout', {
    method: 'POST',
    skipAuth: true,
  });
}

export function getProfile(token: string) {
  return api<{ id: string; email: string; name: string }>('/auth/me', {
    token,
  });
}
