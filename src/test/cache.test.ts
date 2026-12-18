import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cacheDeleteByPrefix,
  cacheGet,
  cacheGetOrSet,
  cacheSet,
  isCacheEnabled,
  isRedisConfigured,
} from "@/lib/server/cache";

// No Redis REST credentials are set in tests, so the cache uses its
// in-memory fallback. Keys are namespaced per test to avoid shared state.

describe("cache (in-memory fallback)", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("reports Redis as not configured without REST credentials", () => {
    expect(isRedisConfigured()).toBe(false);
  });

  it("stores and reads values", async () => {
    await cacheSet("t:roundtrip", { id: "ntc_1", title: "Test notice" }, 60);
    expect(await cacheGet("t:roundtrip")).toEqual({ id: "ntc_1", title: "Test notice" });
  });

  it("returns null on a miss", async () => {
    expect(await cacheGet("t:missing")).toBeNull();
  });

  it("expires entries after the TTL", async () => {
    vi.useFakeTimers();
    await cacheSet("t:expiring", "value", 60);
    expect(await cacheGet("t:expiring")).toBe("value");
    vi.advanceTimersByTime(61_000);
    expect(await cacheGet("t:expiring")).toBeNull();
  });

  it("loads once and serves the cached value afterwards", async () => {
    let calls = 0;
    const load = async () => {
      calls += 1;
      return { count: calls };
    };
    expect(await cacheGetOrSet("t:lazy", 60, load)).toEqual({ count: 1 });
    expect(await cacheGetOrSet("t:lazy", 60, load)).toEqual({ count: 1 });
    expect(calls).toBe(1);
  });

  it("deletes entries by prefix only", async () => {
    await cacheSet("t:prefix:a", 1, 60);
    await cacheSet("t:prefix:b", 2, 60);
    await cacheSet("t:other:c", 3, 60);
    await cacheDeleteByPrefix("t:prefix:");
    expect(await cacheGet("t:prefix:a")).toBeNull();
    expect(await cacheGet("t:prefix:b")).toBeNull();
    expect(await cacheGet("t:other:c")).toBe(3);
  });

  it("defaults CACHE_ENABLED to true", () => {
    delete process.env["CACHE_ENABLED"];
    expect(isCacheEnabled()).toBe(true);
  });

  it("accepts false/0/no/off as disabled", () => {
    try {
      for (const value of ["false", "0", "no", "off", "FALSE"]) {
        process.env["CACHE_ENABLED"] = value;
        expect(isCacheEnabled()).toBe(false);
      }
      process.env["CACHE_ENABLED"] = "true";
      expect(isCacheEnabled()).toBe(true);
    } finally {
      delete process.env["CACHE_ENABLED"];
    }
  });

  it("skips reads and writes when caching is disabled", async () => {
    process.env["CACHE_ENABLED"] = "false";
    try {
      await cacheSet("t:disabled", "value", 60);
      expect(await cacheGet("t:disabled")).toBeNull();

      let calls = 0;
      const load = async () => ({ calls: ++calls });
      expect(await cacheGetOrSet("t:disabled:lazy", 60, load)).toEqual({ calls: 1 });
      expect(await cacheGetOrSet("t:disabled:lazy", 60, load)).toEqual({ calls: 2 });
    } finally {
      delete process.env["CACHE_ENABLED"];
    }
  });
});
