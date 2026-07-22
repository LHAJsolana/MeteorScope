type CacheEntry<T> = { expiresAt: number; value: T; retrievedAt: string };

const cache = new Map<string, CacheEntry<unknown>>();

export function getCached<T>(key: string): (CacheEntry<T> & { state: "cached" }) | null {
  const entry = cache.get(key) as CacheEntry<T> | undefined;
  if (!entry) return null;
  if (entry.expiresAt < Date.now()) {
    cache.delete(key);
    return null;
  }
  return { ...entry, state: "cached" };
}

export function setCached<T>(key: string, value: T, ttlMs: number): CacheEntry<T> & { state: "live" } {
  const entry = { value, expiresAt: Date.now() + ttlMs, retrievedAt: new Date().toISOString() };
  cache.set(key, entry);
  return { ...entry, state: "live" };
}

export function cacheStats() {
  return { mode: "memory", entries: cache.size };
}
