import type { Db } from "./index";

/**
 * Reads remembered for one request. A page asks the same small things many times (the BTW pocket word, the tax years,
 * the savings summary...), and on the hosted database every question is a round trip. `readOnce` answers repeats from
 * memory, for the request only: the cache lives on the request's database handle and dies with it.
 *
 * Any write (insert, update, delete, or raw SQL) on the handle or in a nested transaction empties it, so a read after a
 * write always sees the write. Answers are frozen: a caller that changed one would change it for every other caller.
 * On a handle that was not made by withReadCache, readOnce just runs the read.
 */
const caches = new WeakMap<object, Map<string, Promise<unknown>>>();

const WRITES = new Set(["insert", "update", "delete", "execute"]);

export function withReadCache(db: Db, cache = new Map<string, Promise<unknown>>()): Db {
  const handle: Db = new Proxy(db, {
    get(target, prop) {
      const value = Reflect.get(target, prop, target) as unknown;
      if (typeof value !== "function") return value;
      if (WRITES.has(prop as string))
        return (...args: unknown[]) => {
          cache.clear();
          return (value as (...a: unknown[]) => unknown).apply(target, args);
        };
      if (prop === "transaction")
        return (fn: (tx: Db) => Promise<unknown>, ...rest: unknown[]) =>
          (value as (...a: unknown[]) => unknown).apply(target, [
            (tx: Db) => fn(withReadCache(tx, cache)),
            ...rest,
          ]);
      return (value as (...a: unknown[]) => unknown).bind(target);
    },
  });
  caches.set(handle, cache);
  return handle;
}

export function readOnce<T>(db: Db, key: string, read: () => Promise<T>): Promise<T> {
  const cache = caches.get(db);
  if (!cache) return read();
  let hit = cache.get(key) as Promise<T> | undefined;
  if (!hit) {
    hit = read().then(deepFreeze);
    cache.set(key, hit);
    hit.catch(() => {
      if (cache.get(key) === hit) cache.delete(key);
    });
  }
  return hit;
}

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value)) deepFreeze(v);
  }
  return value;
}
