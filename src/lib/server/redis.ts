import { Redis } from "@upstash/redis";

/**
 * Shared Upstash Redis client.
 *
 * Lives under lib/server because the REST token is a server-only secret and
 * this module must never be imported by browser code.
 */
declare global {
  interface ProcessEnv {
    UPSTASH_REDIS_REST_URL?: string;
    UPSTASH_REDIS_REST_TOKEN?: string;
  }
}

let client: Redis | undefined;

function credentials(): { url: string; token: string } | null {
  const url = process.env["UPSTASH_REDIS_REST_URL"] || process.env["REDIS_REST_URL"];
  const token = process.env["UPSTASH_REDIS_REST_TOKEN"] || process.env["REDIS_REST_TOKEN"];
  return url && token ? { url, token } : null;
}

/** True when the Upstash REST credentials are present. */
export function isUpstashRedisConfigured(): boolean {
  return credentials() !== null;
}

/** The shared client, or null when Redis is not configured. */
export function getRedis(): Redis | null {
  const creds = credentials();
  if (!creds) return null;
  client ??= new Redis({ url: creds.url, token: creds.token });
  return client;
}
