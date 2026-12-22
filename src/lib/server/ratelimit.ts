import { Ratelimit } from "@upstash/ratelimit";
import { getRedis } from "./redis";

/**
 * Sliding-window rate limiting backed by Upstash Redis.
 * Without Redis (local development) it falls back to a process-local window:
 * per-instance only, but auth endpoints still fail closed instead of open.
 */
const limiters = new Map<string, Ratelimit>();
const localHits = new Map<string, number[]>();
let warnedAboutLocal = false;

function localLimit(name: string, identifier: string, limit: number, windowSeconds: number): number {
  if (!warnedAboutLocal) {
    warnedAboutLocal = true;
    console.warn("[rate-limit] Redis not configured; using process-local limits (per instance).");
  }
  const key = `${name}:${identifier}`;
  const now = Date.now();
  const cutoff = now - windowSeconds * 1000;
  const hits = (localHits.get(key) ?? []).filter((at) => at > cutoff);
  hits.push(now);
  localHits.set(key, hits);
  if (localHits.size > 5000) {
    for (const [k, v] of localHits) if (!v.some((at) => at > cutoff)) localHits.delete(k);
  }
  return hits.length <= limit ? 0 : Math.ceil((hits[0]! + windowSeconds * 1000 - now) / 1000);
}

function limiter(name: string, limit: number, windowSeconds: number): Ratelimit | null {
  const redis = getRedis();
  if (!redis) return null;
  const key = `${name}:${limit}:${windowSeconds}`;
  let value = limiters.get(key);
  if (!value) {
    value = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
      prefix: `lnb:rl:${name}`,
      analytics: false,
    });
    limiters.set(key, value);
  }
  return value;
}

/** Throws when `identifier` exceeds the limit for `name`. */
export async function enforceRateLimit(
  name: string,
  identifier: string,
  limit: number,
  windowSeconds: number,
): Promise<void> {
  const rate = limiter(name, limit, windowSeconds);
  if (!rate) {
    const retryAfter = localLimit(name, identifier, limit, windowSeconds);
    if (retryAfter > 0) {
      throw new Error(`Too many attempts. Please try again in ${retryAfter} seconds.`);
    }
    return;
  }
  const { success, reset } = await rate.limit(identifier);
  if (!success) {
    const seconds = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
    throw new Error(`Too many attempts. Please try again in ${seconds} seconds.`);
  }
}

/** Client IP from proxy headers (works behind Vercel / Cloudflare / local). */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-real-ip") ??
    "unknown"
  );
}
