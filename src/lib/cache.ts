/**
 * Tiny in-memory TTL cache with in-flight de-duplication.
 * Keeps aggregated GitHub analytics cheap on the GitHub rate limit without
 * requiring a database. Lives for the lifetime of the server process.
 */

type Entry = { value: unknown; expires: number };

const globalStore = globalThis as unknown as {
  __githubWrappedCache?: Map<string, Entry>;
};

const store: Map<string, Entry> =
  globalStore.__githubWrappedCache ?? new Map<string, Entry>();
globalStore.__githubWrappedCache = store;

const inFlight = new Map<string, Promise<unknown>>();

export async function cached<T>(
  key: string,
  ttlMs: number,
  fn: () => Promise<T>,
): Promise<T> {
  const hit = store.get(key);
  if (hit && hit.expires > Date.now()) {
    return hit.value as T;
  }

  const pending = inFlight.get(key);
  if (pending) return pending as Promise<T>;

  const promise = fn()
    .then((value) => {
      store.set(key, { value, expires: Date.now() + ttlMs });
      return value;
    })
    .finally(() => {
      inFlight.delete(key);
    });

  inFlight.set(key, promise);
  return promise;
}

/** Drop cached analytics for a user (used by the "refresh data" action). */
export function invalidate(prefix: string): void {
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key);
  }
}
