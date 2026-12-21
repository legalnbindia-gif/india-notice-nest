import type { Collections, UserDoc, AdminDoc, NoticeDoc, PaymentDoc, ActivityDoc, SessionDoc, SettingsDoc, FindBuilder } from "./dbTypes";

declare global {
  interface ProcessEnv {
    MONGODB_URI?: string;
  }
}

type AnyDoc = Record<string, unknown>;

/** Minimal Mongo-style matcher for memory fallback queries. */
function matchesValue(value: unknown, condition: unknown): boolean {
  if (condition && typeof condition === "object" && !Array.isArray(condition)) {
    const c = condition as Record<string, unknown>;
    if ("$in" in c) return ((c["$in"] as unknown[]) ?? []).includes(value);
    if ("$nin" in c) return !((c["$nin"] as unknown[]) ?? []).includes(value);
    if ("$lt" in c) return (value as number) < (c["$lt"] as number);
    if ("$gt" in c) return (value as number) > (c["$gt"] as number);
  }
  return value === condition;
}

/** Minimal Mongo-like collection over an array, used until MONGODB_URI is set. */
export class MemoryCollection<T extends AnyDoc> {
  private docs: T[] = [];
  async insertOne(doc: T) {
    this.docs.push(doc);
    return { insertedId: doc["_id"] };
  }
  async findOne(query: Record<string, unknown>): Promise<T | null> {
    return (
      this.docs.find((d) =>
        Object.entries(query).every(([k, v]) => {
          if (v && typeof v === "object" && "$regex" in (v as object)) {
            const re = new RegExp(
              (v as { $regex: string }).$regex,
              (v as { $options?: string }).$options,
            );
            return re.test(String(d[k] ?? ""));
          }
          return d[k] === v;
        }),
      ) ?? null
    );
  }
  async updateOne(query: Record<string, unknown>, patch: { $set: Partial<T> }, options?: { upsert?: boolean }) {
    const doc = await this.findOne(query);
    if (doc) {
      Object.assign(doc, patch.$set);
      return { matchedCount: 1 };
    }
    if (options?.upsert) {
      this.docs.push({ ...query, ...patch.$set } as T);
      return { matchedCount: 0, upsertedCount: 1 };
    }
    return { matchedCount: 0 };
  }
  async deleteOne(query: Record<string, unknown>) {
    const index = this.docs.findIndex((d) =>
      Object.entries(query).every(([k, v]) => d[k] === v),
    );
    if (index >= 0) this.docs.splice(index, 1);
    return { deletedCount: index >= 0 ? 1 : 0 };
  }
  async deleteMany(query: Record<string, unknown>) {
    const before = this.docs.length;
    this.docs = this.docs.filter(
      (doc) => !Object.entries(query).every(([key, value]) => matchesValue(doc[key], value)),
    );
    return { deletedCount: before - this.docs.length };
  }
  async countDocuments(query: Record<string, unknown> = {}) {
    return this.docs.filter((doc) =>
      Object.entries(query).every(([key, value]) => matchesValue(doc[key], value)),
    ).length;
  }
  find(query: Record<string, unknown> = {}): FindBuilder<T> {
    const matches = this.docs.filter((d) =>
      Object.entries(query).every(([k, v]) => matchesValue(d[k], v)),
    );
    const sortArr = (key: string, dir: 1 | -1) =>
      [...matches].sort((a, b) =>
        dir === 1
          ? (a[key] as number) - (b[key] as number)
          : (b[key] as number) - (a[key] as number),
      );
    return {
      sort: (key: string, dir: 1 | -1 = 1) => ({
        toArray: async () => sortArr(key, dir),
        limit: (n: number) => ({ toArray: async () => sortArr(key, dir).slice(0, n) }),
      }),
      limit: (n: number) => ({
        sort: (key: string, dir: 1 | -1 = 1) => ({
          toArray: async () => sortArr(key, dir).slice(0, n),
        }),
        toArray: async () => matches.slice(0, n),
      }),
      toArray: async () => matches,
    };
  }
}

declare global {
  // eslint-disable-next-line no-var
  var __lnbMemory: Collections | undefined;
  // Kept on globalThis so Vite HMR reloads reuse one client instead of leaking connections.
  // eslint-disable-next-line no-var
  var __lnbMongo: Promise<unknown> | undefined;
}

export function isMongoConfigured(): boolean {
  return Boolean(process.env["MONGODB_URI"]);
}

async function mongoCollections(): Promise<Collections> {
  const { MongoClient } = await import("mongodb");
  const client = new MongoClient(process.env["MONGODB_URI"]!, {
    serverSelectionTimeoutMS: 4000,
    connectTimeoutMS: 4000,
  });
  await client.connect();
  const db = client.db();
  // Expired sessions are removed by MongoDB automatically.
  await db
    .collection("sessions")
    .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
    .catch(() => undefined);
  return {
    users: db.collection<UserDoc>("users") as unknown as UserCollection,
    admins: db.collection<AdminDoc>("admins") as unknown as AdminCollection,
    notices: db.collection<NoticeDoc>("notices") as unknown as NoticeCollection,
    payments: db.collection<PaymentDoc>("payments") as unknown as PaymentCollection,
    activity: db.collection<ActivityDoc>("activity") as unknown as ActivityCollection,
    sessions: db.collection<SessionDoc>("sessions") as unknown as SessionCollection,
    settings: db.collection<SettingsDoc>("settings") as unknown as SettingsCollection,
  };
}
type UserCollection = Collections["users"];
type AdminCollection = Collections["admins"];
type NoticeCollection = Collections["notices"];
type PaymentCollection = Collections["payments"];
type ActivityCollection = Collections["activity"];
type SessionCollection = Collections["sessions"];
type SettingsCollection = Collections["settings"];

export async function getCollections(): Promise<Collections> {
  if (isMongoConfigured()) {
    globalThis.__lnbMongo ??= mongoCollections().catch((e) => {
      globalThis.__lnbMongo = undefined;
      throw e;
    });
    return (await globalThis.__lnbMongo) as Collections;
  }
  globalThis.__lnbMemory ??= {
    users: new MemoryCollection<UserDoc>(),
    admins: new MemoryCollection<AdminDoc>(),
    notices: new MemoryCollection<NoticeDoc>(),
    payments: new MemoryCollection<PaymentDoc>(),
    activity: new MemoryCollection<ActivityDoc>(),
    sessions: new MemoryCollection<SessionDoc>(),
    settings: new MemoryCollection<SettingsDoc>(),
  };
  return globalThis.__lnbMemory;
}
