import { describe, expect, it } from "vitest";
import {
  ACTIVITY_KEEP_AFTER_PRUNE,
  ACTIVITY_LIMIT,
  getStore,
  logActivity,
} from "@/lib/server/store";

describe("activity log retention", () => {
  it("prunes to the newest 100 once it reaches 500 entries", async () => {
    const store = await getStore();
    for (let i = 0; i < ACTIVITY_LIMIT - 1; i++) {
      await store.activity.insertOne({
        _id: `act_retention_${i}`,
        actor: "test",
        action: "test",
        detail: "test",
        at: new Date(Date.now() - (ACTIVITY_LIMIT - i) * 1000),
      });
    }

    await logActivity("tester", "test_action", "the 500th entry");

    const remaining = await store.activity.find({}).sort("at", -1).toArray();
    expect(remaining.length).toBe(ACTIVITY_KEEP_AFTER_PRUNE);
    expect(remaining[0]?.detail).toBe("the 500th entry");
  });
});
