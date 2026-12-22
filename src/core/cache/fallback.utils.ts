import { NotFoundError } from '@/core/errors/AppError';

export const FALLBACK_ID_PREFIX = 'fallback-';

export function isFallbackId(id?: string | null): boolean {
  return Boolean(id && id.startsWith(FALLBACK_ID_PREFIX));
}

function isAbortError(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === 'AbortError' || error.name === 'CanceledError')
  );
}

/**
 * Wraps a public API fetch with seeded fallback recovery when the backend is
 * delaying, timing out, or unavailable, while rethrowing 404 NotFoundErrors
 * and request aborts.
 */
export async function withFallback<T>(
  fetcher: () => Promise<T>,
  fallback: T | undefined,
  signal?: AbortSignal,
): Promise<T> {
  try {
    return await fetcher();
  } catch (error) {
    if (signal?.aborted || isAbortError(error)) {
      throw error;
    }
    if (error instanceof NotFoundError || fallback === undefined) {
      throw error;
    }
    return fallback;
  }
}
