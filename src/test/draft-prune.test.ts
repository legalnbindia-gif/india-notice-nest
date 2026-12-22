import { describe, expect, it } from "vitest";
import { DRAFT_MAX_AGE_DAYS, getStore, pruneStaleDrafts } from "@/lib/server/store";

const DAY = 24 * 60 * 60 * 1000;

function draft(id: string, updatedAt: Date) {
  return {
    _id: id,
    reference: id,
    ownerUserId: "usr_draft_owner",
    category: "Property & Real Estate Notices",
    subcategory: "",
    title: "Draft",
    city: "New Delhi",
    state: "Delhi",
    body: "Draft body that is long enough to look like a real notice.",
    objectionDays: 30,
    publisherName: "Draft Person",
    publisherType: "individual",
    registration: "",
    contactEmail: "draft@example.com",
    phone: "",
    publicAddress: "",
    imageUrl: null,
    titleBackground: null,
    status: "draft",
    source: "user",
    kind: "Original",
    previousNoticeId: null,
    reason: null,
    submittedAt: updatedAt,
    updatedAt,
    publishedAt: null,
    objectionEndDate: null,
    amount: 0,
    translations: {},
    translationsError: null,
    sourceLanguage: "en",
    titleTranslations: {},
  };
}

describe("draft retention", () => {
  it("removes drafts untouched for more than 90 days, keeps newer ones", async () => {
    const store = await getStore();
    const now = Date.now();
    await store.notices.insertOne(draft("draft_stale", new Date(now - (DRAFT_MAX_AGE_DAYS + 1) * DAY)) as never);
    await store.notices.insertOne(draft("draft_fresh", new Date(now - 10 * DAY)) as never);

    await pruneStaleDrafts(now);

    expect(await store.notices.findOne({ _id: "draft_stale" })).toBeNull();
    expect(await store.notices.findOne({ _id: "draft_fresh" })).not.toBeNull();
  });
});
