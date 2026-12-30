/**
 * Global error handler utilities.
 */

export function extractErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === 'object' && 'response' in err) {
    const res = (err as any).response;
    if (res && res.data && res.data.message) return res.data.message;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}
