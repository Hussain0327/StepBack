type CacheValue<T> = {
  value: T;
  expiresAt: number;
};

class InMemoryQueryCache {
  private readonly store = new Map<string, CacheValue<unknown>>();

  get<T>(key: string): T | null {
    const cached = this.store.get(key);
    if (!cached) return null;

    if (Date.now() > cached.expiresAt) {
      this.store.delete(key);
      return null;
    }

    return cached.value as T;
  }

  set<T>(key: string, value: T, ttlMs: number): void {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
    });
  }

  invalidate(key: string): void {
    this.store.delete(key);
  }

  invalidatePrefix(prefix: string): void {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.store.delete(key);
      }
    }
  }
}

export const queryCache = new InMemoryQueryCache();

export async function getOrSetCached<T>(
  key: string,
  ttlMs: number,
  loader: () => Promise<T>,
): Promise<T> {
  const cached = queryCache.get<T>(key);
  if (cached !== null) {
    return cached;
  }

  const value = await loader();
  queryCache.set(key, value, ttlMs);
  return value;
}
