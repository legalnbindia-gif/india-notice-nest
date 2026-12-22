import { describe, expect, it } from "vitest";
import { getStore } from "@/lib/server/store";

describe("in-memory aggregation fallback", () => {
  it("matches MongoDB for match/group/project/sort/limit", async () => {
    const store = await getStore();
    const base = {
      ownerUserId: "usr_agg",
      category: "Property & Real Estate Notices",
      subcategory: "",
      title: "Aggregation test",
      city: "New Delhi",
      state: "Delhi",
      body: "Aggregation test body that is long enough to look like a real notice.",
      objectionDays: 30,
      publisherName: "Agg Publisher",
      publisherType: "individual",
      registration: "",
      contactEmail: "agg@example.com",
      phone: "",
      publicAddress: "",
      imageUrl: null,
      titleBackground: null,
      source: "user",
      kind: "Original",
      previousNoticeId: null,
      reason: null,
      publishedAt: null,
      objectionEndDate: null,
      amount: 10,
      translations: {},
      translationsError: null,
      sourceLanguage: "en",
      titleTranslations: {},
    };
    const submittedAt = new Date("2026-01-01T00:00:00Z");
    await store.notices.insertOne({ ...base, _id: "agg_1", reference: "agg_1", status: "published", submittedAt, updatedAt: submittedAt, publishedAt: new Date("2026-01-02T00:00:00Z") } as never);
    await store.notices.insertOne({ ...base, _id: "agg_2", reference: "agg_2", status: "published", submittedAt, updatedAt: submittedAt, publishedAt: new Date("2026-01-03T00:00:00Z") } as never);
    await store.notices.insertOne({ ...base, _id: "agg_3", reference: "agg_3", status: "pending_review", submittedAt, updatedAt: submittedAt } as never);

    const grouped = await store.notices.aggregate([
      { $match: { status: "published" } },
      { $group: { _id: "$status", n: { $sum: 1 }, amount: { $sum: "$amount" } } },
    ]);
    expect(grouped).toEqual([{ _id: "published", n: 2, amount: 20 }]);

    const avg = await store.notices.aggregate([
      { $match: { publishedAt: { $ne: null } } },
      { $project: { delta: { $subtract: ["$publishedAt", "$submittedAt"] } } },
      { $group: { _id: null, avg: { $avg: "$delta" } } },
    ]);
    // 1 day and 2 days in ms, averaged.
    expect(avg[0]?.["avg"]).toBe(1.5 * 24 * 60 * 60 * 1000);

    const latest = await store.notices.aggregate([
      { $match: { status: "published" } },
      { $sort: { publishedAt: -1 } },
      { $limit: 1 },
    ]);
    expect(latest[0]?.["_id"]).toBe("agg_2");
  });
});
