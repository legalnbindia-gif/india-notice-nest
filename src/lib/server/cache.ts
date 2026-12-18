/**
 * Small TTL cache used for public read models (notice pages, publisher pages).
 *
 * When a Redis REST endpoint is configured it is used as the backing store:
 *   REDIS_REST_URL / REDIS_REST_TOKEN
 * (or the Upstash-style UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN)
 *
 * REST rather than a TCP client keeps this working on the Cloudflare Workers
 * runtime where the site is deployed. Without those variables the cache falls
 * back to an in-memory map, so local development and previews still work.
 *
 * Reads are two-tier: process memory first, then Redis. When Redis is shared
 * between instances, memory entries are kept for only MEMORY_TTL_MS so an
 * invalidation from another instance becomes visible quickly.
 *
 * Set CACHE_ENABLED=false to turn caching off entirely (it is on by default).
 */

declare global {
  interface ProcessEnv {
    CACHE_ENABLED?: string;
    REDIS_REST_URL?: string;
    REDIS_REST_TOKEN?: string;
    UPSTASH_REDIS_REST_URL?: string;
    UPSTASH_REDIS_REST_TOKEN?: string;
  }
  // eslint-disable-next-line no-var
  var __lnbCache: Map<string, { value: string; expiresAt: number }> | undefined;
}

/** Pages are cached for one hour. */
export const DEFAULT_CACHE_TTL_SECONDS = 60 * 60;

const REQUEST_TIMEOUT_MS = 1500;
const DISABLED_VALUES = new Set(["false", "0", "no", "off"]);
/** Max time a value may be served from process memory when Redis is shared. */
const MEMORY_TTL_MS = 30_000;

/** Caching is on unless CACHE_ENABLED is set to false/0/no/off. */
export function isCacheEnabled(): boolean {
  const value = process.env["CACHE_ENABLED"];
  if (value === undefined || value.trim() === "") return true;
  return !DISABLED_VALUES.has(value.trim().toLowerCase());
}

function memory(): Map<string, { value: string; expiresAt: number }> {
  globalThis.__lnbCache ??= new Map();
  return globalThis.__lnbCache;
}

function restUrl(): string | undefined {
  return process.env["REDIS_REST_URL"] || process.env["UPSTASH_REDIS_REST_URL"];
}

function restToken(): string | undefined {
  return process.env["REDIS_REST_TOKEN"] || process.env["UPSTASH_REDIS_REST_TOKEN"];
}

/** True when a Redis REST endpoint is configured; false means in-memory only. */
export function isRedisConfigured(): boolean {
  return Boolean(restUrl() && restToken());
}

/** Runs one Redis command over the REST API. Returns null on any failure. */
async function redisCommand(command: Array<string | number>): Promise<unknown> {
  const url = restUrl();
  const token = restToken();
  if (!url || !token) return null;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: unknown };
    return json.result ?? null;
  } catch {
    return null;
  }
}

function memoryGet(key: string): string | null {
  const entry = memory().get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    memory().delete(key);
    return null;
  }
  return entry.value;
}

function memorySet(key: string, value: string, ttlSeconds: number): void {
  const ttlMs = isRedisConfigured()
    ? Math.min(MEMORY_TTL_MS, ttlSeconds * 1000)
    : ttlSeconds * 1000;
  memory().set(key, { value, expiresAt: Date.now() + ttlMs });
}

function parseJson<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  if (!isCacheEnabled()) return null;

  // Fast path: process memory (microseconds).
  const local = memoryGet(key);
  if (local != null) return parseJson<T>(local);

  if (!isRedisConfigured()) return null;
  const fromRedis = (await redisCommand(["GET", key])) as string | null;
  if (fromRedis == null) return null;
  memorySet(key, fromRedis, DEFAULT_CACHE_TTL_SECONDS);
  return parseJson<T>(fromRedis);
}

export async function cacheSet(
  key: string,
  value: unknown,
  ttlSeconds: number = DEFAULT_CACHE_TTL_SECONDS,
): Promise<void> {
  if (!isCacheEnabled()) return;
  const raw = JSON.stringify(value);
  memorySet(key, raw, ttlSeconds);
  if (isRedisConfigured()) await redisCommand(["SET", key, raw, "EX", ttlSeconds]);
}

/** Returns the cached value, or loads it, caches it, and returns it on a miss. */
export async function cacheGetOrSet<T>(
  key: string,
  ttlSeconds: number,
  load: () => Promise<T>,
): Promise<T> {
  if (!isCacheEnabled()) return load();
  const hit = await cacheGet<T>(key);
  if (hit !== null) return hit;
  const value = await load();
  if (value !== null && value !== undefined) await cacheSet(key, value, ttlSeconds);
  return value;
}

export async function cacheDelete(...keys: string[]): Promise<void> {
  if (!isCacheEnabled()) return;
  for (const key of keys) memory().delete(key);
  if (isRedisConfigured() && keys.length > 0) await redisCommand(["DEL", ...keys]);
}

/** Removes every cached entry whose key starts with `prefix`. */
export async function cacheDeleteByPrefix(prefix: string): Promise<void> {
  if (!isCacheEnabled()) return;
  for (const key of [...memory().keys()]) {
    if (key.startsWith(prefix)) memory().delete(key);
  }
  if (!isRedisConfigured()) return;

  let cursor = "0";
  do {
    const page = (await redisCommand([
      "SCAN",
      cursor,
      "MATCH",
      `${prefix}*`,
      "COUNT",
      100,
    ])) as [string, string[]] | null;
    if (!page) return;
    cursor = page[0];
    if (page[1].length > 0) await redisCommand(["DEL", ...page[1]]);
  } while (cursor !== "0");
}
