export class UpstreamError extends Error {
  status: number;
  retryAfter: number | null;

  constructor(message: string, status: number, retryAfter: number | null = null) {
    super(message);
    this.name = "UpstreamError";
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

export interface Cached<T> {
  value: T;
  fetchedAt: number;
  stale: boolean;
}

interface Entry {
  value: unknown;
  fetchedAt: number;
}

/**
 * TTL cache with request de-duplication, stale-on-error, and a shared cooldown
 * after a rate limit. In-memory: one per server instance.
 */
export function createCache(now: () => number = Date.now, maxEntries = 300) {
  const entries = new Map<string, Entry>();
  const inflight = new Map<string, Promise<Cached<unknown>>>();
  let cooldownUntil = 0;

  async function load<T>(key: string, loader: () => Promise<T>): Promise<Cached<T>> {
    const previous = entries.get(key);
    try {
      if (now() < cooldownUntil) {
        throw new UpstreamError("Rate limited by the data provider.", 429, Math.ceil((cooldownUntil - now()) / 1000));
      }
      const value = await loader();
      const fetchedAt = now();
      entries.delete(key);
      entries.set(key, { value, fetchedAt });
      if (entries.size > maxEntries) {
        const oldest = entries.keys().next().value;
        if (oldest !== undefined) entries.delete(oldest);
      }
      return { value, fetchedAt, stale: false };
    } catch (error) {
      if (error instanceof UpstreamError && error.status === 429 && now() >= cooldownUntil) {
        cooldownUntil = now() + (error.retryAfter ?? 60) * 1000;
      }
      const transient = !(error instanceof UpstreamError) || error.status === 429 || error.status >= 500;
      if (previous && transient) return { value: previous.value as T, fetchedAt: previous.fetchedAt, stale: true };
      throw error;
    }
  }

  return function cached<T>(key: string, ttlMs: number, loader: () => Promise<T>): Promise<Cached<T>> {
    const hit = entries.get(key);
    if (hit && now() - hit.fetchedAt < ttlMs) {
      return Promise.resolve({ value: hit.value as T, fetchedAt: hit.fetchedAt, stale: false });
    }
    const pending = inflight.get(key);
    if (pending) return pending as Promise<Cached<T>>;
    const request = load(key, loader).finally(() => inflight.delete(key));
    inflight.set(key, request);
    return request;
  };
}
