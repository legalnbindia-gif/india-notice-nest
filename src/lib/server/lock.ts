import { randomUUID } from "node:crypto";
import { getRedis } from "./redis";

/**
 * Short-lived mutual exclusion for admin actions on one record.
 *
 * Uses Upstash Redis when configured (so it works across serverless
 * instances) and a process-local map otherwise. The lock is a tie-breaker:
 * only the holder may change a notice, the others get a "try again" error.
 */
const localLocks = new Map<string, { token: string; until: number }>();

export async function acquireLock(name: string, ttlMs = 15_000): Promise<string | null> {
  const token = randomUUID();
  const redis = getRedis();
  if (redis) {
    const result = await redis.set(`lnb:lock:${name}`, token, { nx: true, px: ttlMs });
    return result === "OK" ? token : null;
  }

  const now = Date.now();
  const existing = localLocks.get(name);
  if (existing && existing.until > now) return null;
  localLocks.set(name, { token, until: now + ttlMs });
  return token;
}

export async function releaseLock(name: string, token: string): Promise<void> {
  const redis = getRedis();
  if (redis) {
    // Only release our own lock (it may have expired and been re-acquired).
    await redis
      .eval(
        'if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end',
        [`lnb:lock:${name}`],
        [token],
      )
      .catch(() => undefined);
    return;
  }
  const existing = localLocks.get(name);
  if (existing?.token === token) localLocks.delete(name);
}
