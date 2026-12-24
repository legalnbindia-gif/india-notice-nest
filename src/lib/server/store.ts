import type { ActivityDoc, AdminDoc, FindBuilder, NoticeDoc, NoticeStatus, PaymentDoc, SessionDoc, SettingsDoc, UserDoc } from "./dbTypes";
import { getCollections } from "./db";
import { newId } from "../util";
import { cacheDeleteByPrefix } from "./cache";

/** Activity log retention: prune to the newest 100 once it reaches 500. */
export const ACTIVITY_LIMIT = 500;
export const ACTIVITY_KEEP_AFTER_PRUNE = 100;

/**
 * Public notice pages are cached for an hour; every notice write clears them
 * so published, corrected or retracted notices show up immediately.
 */
export async function invalidatePublicCache(): Promise<void> {
  await Promise.all([
    cacheDeleteByPrefix("lnb:public:"),
    cacheDeleteByPrefix("lnb:notice:"),
    cacheDeleteByPrefix("lnb:publisher:"),
    cacheDeleteByPrefix("lnb:stats:"),
  ]);
}

export type Store = {
  users: {
    findOne(q: Record<string, unknown>): Promise<UserDoc | null>;
    find(q?: Record<string, unknown>): FindBuilder<UserDoc>;
    insertOne(doc: UserDoc): Promise<unknown>;
    countDocuments(q?: Record<string, unknown>): Promise<number>;
  };
  admins: {
    findOne(q: Record<string, unknown>): Promise<AdminDoc | null>;
    find(q?: Record<string, unknown>): FindBuilder<AdminDoc>;
    insertOne(doc: AdminDoc): Promise<unknown>;
    updateOne(q: Record<string, unknown>, patch: { $set: Partial<AdminDoc> }): Promise<unknown>;
  };
  notices: {
    findOne(q: Record<string, unknown>): Promise<NoticeDoc | null>;
    find(q?: Record<string, unknown>): FindBuilder<NoticeDoc>;
    insertOne(doc: NoticeDoc): Promise<unknown>;
    updateOne(q: Record<string, unknown>, patch: { $set: Partial<NoticeDoc> }): Promise<unknown>;
    deleteOne(q: Record<string, unknown>): Promise<unknown>;
    countDocuments(q?: Record<string, unknown>): Promise<number>;
    aggregate(pipeline: Record<string, unknown>[]): Promise<Array<Record<string, unknown>>>;
  };
  payments: {
    findOne(q: Record<string, unknown>): Promise<PaymentDoc | null>;
    find(q?: Record<string, unknown>): FindBuilder<PaymentDoc>;
    insertOne(doc: PaymentDoc): Promise<unknown>;
    updateOne(q: Record<string, unknown>, patch: { $set: Partial<PaymentDoc> }): Promise<unknown>;
    deleteMany(q: Record<string, unknown>): Promise<unknown>;
    aggregate(pipeline: Record<string, unknown>[]): Promise<Array<Record<string, unknown>>>;
  };
  activity: {
    find(q?: Record<string, unknown>): FindBuilder<ActivityDoc>;
    insertOne(doc: ActivityDoc): Promise<unknown>;
    deleteMany(q: Record<string, unknown>): Promise<unknown>;
    countDocuments(q?: Record<string, unknown>): Promise<number>;
  };
  sessions: {
    findOne(q: Record<string, unknown>): Promise<SessionDoc | null>;
    insertOne(doc: SessionDoc): Promise<unknown>;
    deleteOne(q: Record<string, unknown>): Promise<unknown>;
    deleteMany(q: Record<string, unknown>): Promise<unknown>;
  };
  settings: {
    findOne(q: Record<string, unknown>): Promise<SettingsDoc | null>;
    updateOne(
      q: Record<string, unknown>,
      patch: { $set: Partial<SettingsDoc> },
      options?: { upsert?: boolean },
    ): Promise<unknown>;
  };
};

export async function getStore(): Promise<Store> {
  return (await getCollections()) as unknown as Store;
}

export async function logActivity(actor: string, action: string, detail: string) {
  const s = await getStore();
  const doc: ActivityDoc = { _id: newId("act"), actor, action, detail, at: new Date() };
  await s.activity.insertOne(doc);

  // Keep the log bounded: at 500 entries, prune back to the newest 100.
  const count = await s.activity.countDocuments({});
  if (count >= ACTIVITY_LIMIT) {
    const keep = await s.activity
      .find({})
      .sort("at", -1)
      .limit(ACTIVITY_KEEP_AFTER_PRUNE)
      .toArray();
    await s.activity.deleteMany({ _id: { $nin: keep.map((a) => a._id) } });
  }
}

export async function findUserByEmail(email: string): Promise<UserDoc | null> {
  const s = await getStore();
  return s.users.findOne({ email: email.toLowerCase() });
}

export async function findAdminByEmail(email: string): Promise<AdminDoc | null> {
  const s = await getStore();
  return s.admins.findOne({ email: email.toLowerCase() });
}

export async function createUser(email: string, passwordHash: string, name: string) {
  const s = await getStore();
  const doc: UserDoc = {
    _id: newId("usr"),
    email: email.toLowerCase(),
    passwordHash,
    name,
    createdAt: new Date(),
  };
  await s.users.insertOne(doc);
  return doc;
}

export async function createAdmin(email: string, passwordHash: string) {
  const s = await getStore();
  const doc: AdminDoc = {
    _id: newId("adm"),
    email: email.toLowerCase(),
    passwordHash,
    createdAt: new Date(),
  };
  await s.admins.insertOne(doc);
  return doc;
}

export type NewNotice = Omit<
  NoticeDoc,
  | "_id"
  | "submittedAt"
  | "translations"
  | "translationsError"
  | "objectionEndDate"
  | "publishedAt"
  | "sourceLanguage"
  | "titleTranslations"
> & { amount?: number };

export async function insertNotice(n: NewNotice): Promise<NoticeDoc> {
  const s = await getStore();
  const now = new Date();
  const doc = {
    ...n,
    _id: newId("ntc"),
    submittedAt: now,
    updatedAt: now,
    publishedAt: null,
    objectionEndDate: null,
    translations: {},
    translationsError: null,
    sourceLanguage: "en",
    titleTranslations: {},
    titleBackground: n.titleBackground ?? null,
  } as NoticeDoc;
  // The reference index is unique. If two notices of the same publisher share
  // a day, city and phone suffix, add a small counter instead of failing.
  const baseReference = doc.reference;
  for (let attempt = 0; ; attempt++) {
    try {
      await s.notices.insertOne(doc);
      break;
    } catch (error) {
      const code = (error as { code?: number }).code;
      if (code !== 11000) throw error;
      if (attempt >= 20) {
        await invalidatePublicCache();
        throw error;
      }
      doc.reference = `${baseReference}-${attempt + 2}`;
    }
  }
  await invalidatePublicCache();
  return doc;
}

export async function updateNotice(id: string, patch: Partial<NoticeDoc>) {
  await updateNotices([{ id, patch }]);
}

/** Applies several notice updates and clears the public cache once. */
export async function updateNotices(updates: Array<{ id: string; patch: Partial<NoticeDoc> }>) {
  if (updates.length === 0) return;
  const s = await getStore();
  const now = new Date();
  for (const update of updates) {
    await s.notices.updateOne({ _id: update.id }, { $set: { ...update.patch, updatedAt: now } });
  }
  await invalidatePublicCache();
}

export async function findNotice(id: string): Promise<NoticeDoc | null> {
  const s = await getStore();
  return s.notices.findOne({ _id: id });
}

export async function findNoticeByReference(ref: string): Promise<NoticeDoc | null> {
  const s = await getStore();
  return s.notices.findOne({ reference: ref });
}

export type NoticeFilter = {
  ownerUserId?: string;
  status?: NoticeStatus;
  search?: string;
};

export async function listNotices(filter: NoticeFilter = {}): Promise<NoticeDoc[]> {
  const s = await getStore();
  const q: Record<string, unknown> = {};
  if (filter.ownerUserId) q["ownerUserId"] = filter.ownerUserId;
  if (filter.status) q["status"] = filter.status;
  const all = await s.notices.find(q).sort("submittedAt", -1).toArray();
  if (!filter.search) return all;
  const needle = filter.search.toLowerCase();
  return all.filter(
    (n) =>
      n.reference.toLowerCase().includes(needle) ||
      n.title.toLowerCase().includes(needle) ||
      n.publisherName.toLowerCase().includes(needle),
  );
}

export async function listNoticesByOwner(userId: string): Promise<NoticeDoc[]> {
  await pruneStaleDrafts();
  return listNotices({ ownerUserId: userId });
}

/** Abandoned drafts are removed after 90 days (checked at most once an hour). */
export const DRAFT_MAX_AGE_DAYS = 90;
let lastDraftPruneAt = 0;

export async function pruneStaleDrafts(now = Date.now()): Promise<number> {
  if (now - lastDraftPruneAt < 60 * 60 * 1000) return 0;
  lastDraftPruneAt = now;
  const s = await getStore();
  const cutoff = new Date(now - DRAFT_MAX_AGE_DAYS * 24 * 60 * 60 * 1000);
  const stale = await s.notices.find({ status: "draft", updatedAt: { $lt: cutoff } }).toArray();
  for (const notice of stale) await s.notices.deleteOne({ _id: notice._id });
  if (stale.length > 0) await invalidatePublicCache();
  return stale.length;
}

export async function listPublishedNotices(): Promise<NoticeDoc[]> {
  const s = await getStore();
  return s.notices.find({ status: "published" }).sort("publishedAt", -1).toArray();
}

export async function listPublishedByOwner(userId: string): Promise<NoticeDoc[]> {
  const s = await getStore();
  return s.notices.find({ ownerUserId: userId, status: "published" }).sort("publishedAt", -1).toArray();
}

export async function insertPayment(p: Omit<PaymentDoc, "_id" | "createdAt">): Promise<PaymentDoc> {
  const s = await getStore();
  const doc: PaymentDoc = { ...p, _id: newId("pay"), createdAt: new Date() };
  await s.payments.insertOne(doc);
  return doc;
}

export async function updatePayment(id: string, patch: Partial<PaymentDoc>) {
  const s = await getStore();
  await s.payments.updateOne({ _id: id }, { $set: patch });
}

export async function findPayment(id: string): Promise<PaymentDoc | null> {
  const s = await getStore();
  return s.payments.findOne({ _id: id });
}

export async function listPayments(filter: { userId?: string } = {}): Promise<PaymentDoc[]> {
  const s = await getStore();
  const q: Record<string, unknown> = {};
  if (filter.userId) q["userId"] = filter.userId;
  return s.payments.find(q).sort("createdAt", -1).toArray();
}

export async function listActivity(limit = 20): Promise<ActivityDoc[]> {
  const s = await getStore();
  return s.activity.find({}).sort("at", -1).limit(limit).toArray();
}
