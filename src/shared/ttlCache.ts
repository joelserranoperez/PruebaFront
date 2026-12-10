export const ONE_HOUR = 60 * 60 * 1000

type CacheStorage = Pick<Storage, 'getItem' | 'setItem'>

export interface CacheOptions {
  ttl?: number
  now?: () => number
  storage?: CacheStorage | null
}

interface Entry<T> {
  savedAt: number
  data: T
}

function defaultStorage(): CacheStorage | null {
  try {
    return window.localStorage
  } catch {
    // Some browsers throw just for touching localStorage in private mode.
    return null
  }
}

function readEntry<T>(storage: CacheStorage | null, key: string): Entry<T> | null {
  try {
    const raw = storage?.getItem(key)
    if (!raw) return null
    const entry = JSON.parse(raw) as Partial<Entry<T>>
    return typeof entry.savedAt === 'number' && 'data' in entry ? (entry as Entry<T>) : null
  } catch {
    return null
  }
}

/**
 * Returns the value saved under `key` while it is younger than `ttl`; otherwise calls `load`
 * and saves the result. Failed loads are never saved, and a broken storage only disables caching.
 */
export async function cached<T>(
  key: string,
  load: () => Promise<T>,
  { ttl = ONE_HOUR, now = Date.now, storage = defaultStorage() }: CacheOptions = {},
): Promise<T> {
  const storageKey = `cache:${key}`
  const entry = readEntry<T>(storage, storageKey)
  if (entry) {
    const age = now() - entry.savedAt
    if (age >= 0 && age < ttl) return entry.data
  }

  const data = await load()
  try {
    storage?.setItem(storageKey, JSON.stringify({ savedAt: now(), data }))
  } catch {
    // Quota exceeded or storage disabled: the data is still good, it just is not cached.
  }
  return data
}
