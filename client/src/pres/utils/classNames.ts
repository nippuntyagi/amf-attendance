/**
 * Presentational utility: merge class names conditionally.
 */

export function cn(...classes: (string | undefined | null | boolean)[]): string {
  return classes.filter(Boolean).join(' ');
}

export default cn;
