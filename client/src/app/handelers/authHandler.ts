/**
 * Global auth handler: token extraction + 401 logout behavior.
 * SSR-safe: all browser APIs guarded.
 */

import { removeCookie } from '../../app/utils/cookie';

export function getTokenFromDocument(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith('token='));
  return match ? match.split('=')[1] : null;
}

export function handleUnauthenticated(): void {
  if (typeof window === 'undefined') return;
  removeCookie('token');
  try {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  } catch {
    // ignore
  }
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
}
