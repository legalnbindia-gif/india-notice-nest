import { createHash } from "node:crypto";
import { getRedis } from "./redis";
import { istDateKey } from "../util";

/**
 * Lightweight, privacy-friendly visit counting.
 *
 * A salted-free SHA-256 of (IP + user agent) is truncated to 16 hex chars and
 * added to a daily HyperLogLog; no raw IP or user agent is stored. Page views
 * are a simple counter per day. Both keys expire after 120 days.
 *
 * Requires Upstash Redis; without it nothing is recorded.
 */
const KEEP_SECONDS = 60 * 60 * 24 * 120;
const BOT_PATTERN = /bot|crawler|spider|headless|preview|slurp|bingpreview/i;

function dayKey(daysAgo: number): string {
  return istDateKey(new Date(Date.now() - daysAgo * 86_400_000));
}

export async function recordVisit(request: Request): Promise<void> {
  const redis = getRedis();
  if (!redis) return;
  if (request.method !== "GET") return;
  if (!(request.headers.get("accept") ?? "").includes("text/html")) return;

  const url = new URL(request.url);
  if (url.pathname.startsWith("/assets") || url.pathname.includes(".")) return;

  const userAgent = request.headers.get("user-agent") ?? "";
  if (!userAgent || BOT_PATTERN.test(userAgent)) return;

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const visitor = createHash("sha256").update(`${ip}|${userAgent}`).digest("hex").slice(0, 16);
  const day = dayKey(0);

  await redis
    .eval(
      `redis.call("PFADD", KEYS[1], ARGV[1])
       redis.call("EXPIRE", KEYS[1], ARGV[2])
       redis.call("INCR", KEYS[2])
       redis.call("EXPIRE", KEYS[2], ARGV[2])
       return 1`,
      [`lnb:uv:${day}`, `lnb:pv:${day}`],
      [visitor, String(KEEP_SECONDS)],
    )
    .catch(() => undefined);
}

export type VisitStats = {
  configured: boolean;
  uniqueVisitors: number;
  pageViews: number;
  daily: Array<{ day: string; uniqueVisitors: number; pageViews: number }>;
};

/** Reads unique visitors (HyperLogLog union) and page views for the last `days` days. */
export async function readVisitStats(days = 30): Promise<VisitStats> {
  const redis = getRedis();
  if (!redis) {
    return { configured: false, uniqueVisitors: 0, pageViews: 0, daily: [] };
  }

  const daysList = Array.from({ length: days }, (_, i) => dayKey(i));
  const uvKeys = daysList.map((day) => `lnb:uv:${day}`);
  const pvKeys = daysList.map((day) => `lnb:pv:${day}`);

  const [uniqueVisitors, dailyCounts, pageViewValues] = await Promise.all([
    redis
      .eval(`return redis.call("PFCOUNT", unpack(KEYS))`, uvKeys, [])
      .catch(() => 0),
    redis
      .eval(
        `local out = {}
         for i, k in ipairs(KEYS) do out[i] = redis.call("PFCOUNT", k) end
         return out`,
        uvKeys,
        [],
      )
      .catch(() => []),
    redis.mget(...pvKeys).catch(() => []),
  ]);

  const daily = daysList.map((day, index) => ({
    day,
    uniqueVisitors: Number((dailyCounts as number[])[index] ?? 0),
    pageViews: Number((pageViewValues as Array<string | number | null>)[index] ?? 0),
  }));
  const pageViews = daily.reduce((sum, d) => sum + d.pageViews, 0);

  return {
    configured: true,
    uniqueVisitors: Number(uniqueVisitors ?? 0),
    pageViews,
    daily,
  };
}
