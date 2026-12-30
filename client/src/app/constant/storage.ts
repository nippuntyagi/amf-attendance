/**
 * App-level storage key constants (localStorage / cookies).
 */

export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
};

export const COOKIE = {
  TOKEN: 'token',
  PATH: '/',
  MAX_AGE: 60 * 60 * 24 * 7, // 7 days
  SAME_SITE: 'Lax' as const,
};
