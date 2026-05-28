// ============================================================
// lib/cache.ts  –  simple in-memory response cache
// ============================================================

interface CacheEntry {
  data: unknown;
  expiresAt: number;
}

// Module-level map persists across requests in the same Node process
const store = new Map<string, CacheEntry>();

const DEFAULT_TTL_MS = 60_000; // 60 seconds

export function cacheGet(key: string): unknown | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.data;
}

export function cacheSet(key: string, data: unknown, ttlMs = DEFAULT_TTL_MS) {
  store.set(key, { data, expiresAt: Date.now() + ttlMs });
}

export function cacheStats() {
  return { size: store.size };
}
