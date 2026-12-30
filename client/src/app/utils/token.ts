/**
 * Token helpers (SSR-safe).
 */

import { getCookie, setCookie, removeCookie } from './cookie';

export function getTokenFromCookie(): string | null {
  return getCookie('token');
}

export function setTokenCookie(token: string, maxAge?: number): void {
  setCookie('token', token, { maxAge: maxAge ?? 60 * 60 * 24 * 7 });
}

export function removeTokenCookie(): void {
  removeCookie('token');
}
