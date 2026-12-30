/**
 * Cookie utilities (SSR-safe: guards document/window).
 */

export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return match ? match.split('=')[1] : null;
}

export function setCookie(
  name: string,
  value: string,
  options: { maxAge?: number; path?: string; sameSite?: 'Lax' | 'Strict' | 'None' } = {}
): void {
  if (typeof document === 'undefined') return;
  const { maxAge, path = '/', sameSite = 'Lax' } = options;
  const parts = [`${name}=${value}`, `path=${path}`];
  if (maxAge) parts.push(`Max-Age=${maxAge}`);
  parts.push(`SameSite=${sameSite}`);
  document.cookie = parts.join('; ');
}

export function removeCookie(name: string, path: string = '/'): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=; path=${path}; Max-Age=0`;
}
