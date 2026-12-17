import type { ActivityDoc, AdminDoc, NoticeDoc, NoticeStatus, PaymentDoc, UserDoc } from "./dbTypes";
import { getCollections } from "./db";
import { newId, referenceGenerate } from "./util";

export type Store = {
  users: {
    findOne(q: Record<string, unknown>): Promise<UserDoc | null>;
    find(q?: Record<string, unknown>): { toArray(): Promise<UserDoc[]> };
    insertOne(doc: UserDoc): Promise<unknown>;
  };
  admins: {
    findOne(q: Record<string, unknown>): Promise<AdminDoc | null>;
    insertOne(doc: AdminDoc): Promise<unknown>;
  };
  notices: {
    findOne(q: Record<string, unknown>): Promise<NoticeDoc | null>;
    find(q?: Record<string, unknown>): {
      sort(key: string, dir?: 1 | -1): { toArray(): Promise<NoticeDoc[]> };
      toArray(): Promise<NoticeDoc[]>;
    };
    insertOne(doc: NoticeDoc): Promise<unknown>;
    updateOne(q: Record<string, unknown>, patch: { $set: Partial<NoticeDoc> }): Promise<unknown>;
  };
  payments: {
    findOne(q: Record<string, unknown>): Promise<PaymentDoc | null>;
    find(q?: Record<string, unknown>): {
      sort(key: string, dir?: 1 | -1): { toArray(): Promise<PaymentDoc[]> };
      toArray(): Promise<PaymentDoc[]>;
    };
    insertOne(doc: PaymentDoc): Promise<unknown>;
    updateOne(q: Record<string, unknown>, patch: { $set: Partial<PaymentDoc> }): Promise<unknown>;
  };
  activity: {
    find(q?: Record<string, unknown>): {
      sort(key: string, dir?: 1 | -1): { limit(n: number): { toArray(): Promise<ActivityDoc[]> } };
      toArray(): Promise<ActivityDoc[]>;
    };
    insertOne(doc: ActivityDoc): Promise<unknown>;
  };
};

export async function getStore(): Promise<Store> {
  return (await getCollections()) as unknown as Store;
}

export async function logActivity(actor: string, action: string, detail: string) {
  const s = await getStore();
  const doc: ActivityDoc = { _id: newId("act"), actor, action, detail, at: new Date() };
  await s.activity.insertOne(doc);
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
  "_id" | "submittedAt" | "translations" | "translationsError" | "objectionEndDate" | "publishedAt"
> & { amount?: number };

export async function insertNotice(n: NewNotice): Promise<NoticeDoc> {
  const s = await getStore();
  const doc = {
    ...n,
    _id: newId("ntc"),
    submittedAt: new Date(),
    publishedAt: null,
    objectionEndDate: null,
    translations: {},
    translationsError: null,
  } as NoticeDoc;
  await s.notices.insertOne(doc);
  return doc;
}

export async function updateNotice(id: string, patch: Partial<NoticeDoc>) {
  const s = await getStore();
  await s.notices.updateOne({ _id: id }, { $set: patch });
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
  return listNotices({ ownerUserId: userId });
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

export { referenceGenerate };
