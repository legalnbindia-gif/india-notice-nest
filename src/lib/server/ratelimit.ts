import { Ratelimit } from "@upstash/ratelimit";
import { getRedis } from "./redis";

/**
 * Sliding-window rate limiting backed by Upstash Redis.
 * When Redis isn't configured it is a no-op, so local development still works.
 */
const limiters = new Map<string, Ratelimit>();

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
  if (!rate) return;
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
