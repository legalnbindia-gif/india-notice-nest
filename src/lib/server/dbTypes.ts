export type UserDoc = {
  _id: string;
  email: string;
  passwordHash: string;
  name: string;
  createdAt: Date;
};

export type AdminRole = "super" | "base";
export type AdminStatus = "active" | "paused" | "revoked";

export type AdminDoc = {
  _id: string;
  /** Login identifier: an email for the original admins, a username for base admins. */
  email: string;
  username?: string;
  name?: string;
  passwordHash: string;
  role?: AdminRole;
  status?: AdminStatus;
  createdAt: Date;
};

export type SettingsDoc = {
  _id: string;
  maintenance?: boolean;
  maintenanceMessage?: string;
  updatedAt?: Date;
  updatedBy?: string;
};

export type NoticeStatus =
  | "draft"
  | "pending_payment"
  | "pending_review"
  | "approved"
  | "published"
  | "revision_requested"
  | "rejected";

export type NoticeDoc = {
  _id: string;
  reference: string;
  ownerUserId: string;
  category: string;
  subcategory: string;
  title: string;
  city: string;
  state: string;
  body: string;
  objectionDays: number;
  publisherName: string;
  publisherType: string;
  registration: string;
  contactEmail: string;
  phone: string;
  publicAddress: string;
  /** Primary image URL, shown on the homepage. */
  imageUrl: string | null;
  /** All images uploaded with the notice (primary image included); up to 4. */
  images?: string[];
  /** Optional background colour for the title, as #rrggbb. */
  titleBackground: string | null;
  status: NoticeStatus;
  /** Where the notice came from: a newspaper import or a user submission. */
  source: "newspaper" | "user";
  kind: "Original" | "Correction" | "Retraction";
  previousNoticeId: string | null;
  reason: string | null;
  submittedAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
  objectionEndDate: Date | null;
  amount: number;
  translations: Record<string, string>;
  translationsError: string | null;
  /** Language the notice was originally written in (defaults to "en"). */
  sourceLanguage: string;
  /** Title translations; body translations live in `translations`. */
  titleTranslations: Record<string, string>;
  /** The admin who last decided on this notice, and when. */
  reviewedById?: string | null;
  reviewedByEmail?: string | null;
  reviewedAt?: Date | null;
};

export type PaymentDoc = {
  _id: string;
  noticeId: string;
  userId: string;
  amount: number;
  status: "success" | "failed" | "pending" | "refund_pending" | "refunded";
  /** New payments are always cashfree_prod; cashfree_test is legacy history. */
  gateway: "cashfree_test" | "cashfree_prod";
  orderId: string;
  transactionId: string | null;
  createdAt: Date;
  /** Set when the payment has been refunded. */
  refundId?: string | null;
  refundedAt?: Date | null;
  /** Set after a payment-reminder email, so it is never sent twice. */
  reminderSentAt?: Date | null;
};

export type ActivityDoc = {
  _id: string;
  actor: string;
  action: string;
  detail: string;
  at: Date;
};

export type SessionDoc = {
  _id: string;
  kind: "user" | "admin";
  subjectId: string;
  /** Admin sessions: hash of the credential they were issued under, so a
   *  password rotation invalidates old sessions immediately. */
  credential?: string;
  createdAt: Date;
  expiresAt: Date;
};

export type Collections = {
  users: UserCollection;
  admins: AdminCollection;
  notices: NoticeCollection;
  payments: PaymentCollection;
  activity: ActivityCollection;
  sessions: SessionCollection;
  settings: SettingsCollection;
};

export interface FindBuilder<T> {
  sort(key: string, dir?: 1 | -1): FindBuilder<T>;
  limit(n: number): FindBuilder<T>;
  skip(n: number): FindBuilder<T>;
  toArray(): Promise<T[]>;
}

export type UserCollection = {
  findOne(q: Record<string, unknown>): Promise<UserDoc | null>;
  find(q?: Record<string, unknown>): FindBuilder<UserDoc>;
  insertOne(doc: UserDoc): Promise<unknown>;
  countDocuments(q?: Record<string, unknown>): Promise<number>;
};

export type AdminCollection = {
  findOne(q: Record<string, unknown>): Promise<AdminDoc | null>;
  find(q?: Record<string, unknown>): FindBuilder<AdminDoc>;
  insertOne(doc: AdminDoc): Promise<unknown>;
  updateOne(q: Record<string, unknown>, patch: { $set: Partial<AdminDoc> }): Promise<unknown>;
  deleteOne(q: Record<string, unknown>): Promise<unknown>;
};

export type SettingsCollection = {
  findOne(q: Record<string, unknown>): Promise<SettingsDoc | null>;
  updateOne(
    q: Record<string, unknown>,
    patch: { $set: Partial<SettingsDoc> },
    options?: { upsert?: boolean },
  ): Promise<unknown>;
};

export type NoticeCollection = {
  findOne(q: Record<string, unknown>): Promise<NoticeDoc | null>;
  find(q?: Record<string, unknown>): FindBuilder<NoticeDoc>;
  insertOne(doc: NoticeDoc): Promise<unknown>;
  updateOne(q: Record<string, unknown>, patch: { $set: Partial<NoticeDoc> }): Promise<unknown>;
  deleteOne(q: Record<string, unknown>): Promise<unknown>;
  countDocuments(q?: Record<string, unknown>): Promise<number>;
  aggregate(rows: Record<string, unknown>[]): Promise<Array<Record<string, unknown>>>;
};

export type PaymentCollection = {
  findOne(q: Record<string, unknown>): Promise<PaymentDoc | null>;
  find(q?: Record<string, unknown>): FindBuilder<PaymentDoc>;
  insertOne(doc: PaymentDoc): Promise<unknown>;
  updateOne(q: Record<string, unknown>, patch: { $set: Partial<PaymentDoc> }): Promise<unknown>;
  deleteMany(q: Record<string, unknown>): Promise<unknown>;
  aggregate(rows: Record<string, unknown>[]): Promise<Array<Record<string, unknown>>>;
};

export type ActivityCollection = {
  find(q?: Record<string, unknown>): FindBuilder<ActivityDoc>;
  insertOne(doc: ActivityDoc): Promise<unknown>;
  deleteMany(q: Record<string, unknown>): Promise<unknown>;
  countDocuments(q?: Record<string, unknown>): Promise<number>;
};

export type SessionCollection = {
  findOne(q: Record<string, unknown>): Promise<SessionDoc | null>;
  insertOne(doc: SessionDoc): Promise<unknown>;
  deleteOne(q: Record<string, unknown>): Promise<unknown>;
  deleteMany(q: Record<string, unknown>): Promise<unknown>;
};
