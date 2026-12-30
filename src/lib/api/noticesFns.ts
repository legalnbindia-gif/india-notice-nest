import { createServerFn } from "@tanstack/react-start";
import { randomUUID } from "node:crypto";
import { requireUserId, requireAdminId, requireSuperAdminId } from "../server/guards";
import { currentSessionId, ENV_ADMIN_ID, envAdminCredentials, hashPassword, SUPER_ADMIN_DISPLAY_NAME } from "../server/auth";
import {
  findNotice,
  findNoticeByReference,
  findPayment,
  getStore,
  insertNotice,
  insertPayment,
  listActivity,
  listNotices,
  listNoticesByOwner,
  listPayments,
  listPublishedByOwner,
  listPublishedNotices,
  logActivity,
  pruneStaleDrafts,
  updatePayment,
  updateNotice,
  updateNotices,
  invalidatePublicCache,
  ACTIVITY_LIMIT,
  type NoticeFilter,
} from "../server/store";
import { normalizeAddress, normalizeHexColor, NOTICE_FEE, objectionEndDate, referenceGenerate, istDateKey } from "../util";
import { normalizeStoredNoticeImages, validateNoticeImageSelection } from "../notice-images";
import { previewNoticeTexts } from "../notice-preview";
import { buildPublicFilterFacets, type PublicFilterFacets } from "../public-facets";
import { cashfreeConfigured, createCashfreeOrder } from "../server/cashfree";
import type { AdminDoc, NoticeDoc, NoticeStatus } from "../server/dbTypes";
import { cacheGet, cacheGetOrSet, cacheSet, DEFAULT_CACHE_TTL_SECONDS } from "../server/cache";
import { markPaymentPaid, refundPayment, verifyCashfreePayment } from "../server/payments";
import {
  sendNoticeReceivedEmail,
  sendNoticeStatusEmail,
  sendPaymentReminderEmail,
} from "../server/email";
import { translateNoticeBody } from "../server/translate";
import { acquireLock, releaseLock } from "../server/lock";
import { readVisitStats } from "../server/visits";
import { getSiteSettings, setMaintenance } from "../server/settings";

export type SubmitNoticeInput = {
  category: string;
  subcategory: string;
  title: string;
  city: string;
  state: string;
  body: string;
  objectionDays: string;
  name: string;
  type: string;
  registration: string;
  phone: string;
  publicAddress: string;
  images: string[];
  primaryImageUrl: string | null;
  titleBackground?: string | null;
  kind?: "Original" | "Correction" | "Retraction";
  previousNoticeId?: string;
  /** When set, the existing draft is submitted instead of creating a notice. */
  draftId?: string;
};

export type NoticePublic = {
  id: string;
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
  contactEmail: string | null;
  publicAddress: string | null;
  /** Primary image URL, shown on the homepage. */
  imageUrl: string | null;
  /** All images attached to the notice, including the primary image. */
  images: string[];
  titleBackground: string | null;
  status: NoticeStatus;
  source: "newspaper" | "user";
  kind: string;
  previousNoticeId: string | null;
  reason: string | null;
  submittedAt: string;
  updatedAt: string;
  publishedAt: string | null;
  objectionEndDate: string | null;
  amount: number;
  translations: Record<string, string>;
  translationsError: string | null;
  sourceLanguage: string;
  titleTranslations: Record<string, string>;
  /** List/publisher previews: bodies and translations cut at 400 characters. */
  previewTruncatedLanguages?: string[];
  /** Owner/admin only: who last decided on this notice. */
  reviewedByEmail?: string | null;
  reviewedAt?: string | null;
  /** Admin queue only: what was actually paid, which can differ from the listed fee. */
  paidAmount?: number | null;
  paidGateway?: string | null;
};

export function toPublic(n: NoticeDoc, isOwnerOrAdmin: boolean): NoticePublic {
  const gallery = normalizeStoredNoticeImages(n.images, n.imageUrl);
  return {
    id: n._id,
    reference: n.reference,
    ownerUserId: n.ownerUserId,
    category: n.category,
    subcategory: n.subcategory ?? "",
    title: n.title,
    city: n.city,
    state: n.state,
    body: n.body,
    objectionDays: n.objectionDays,
    publisherName: n.publisherName,
    publisherType: n.publisherType,
    registration: n.registration,
    contactEmail: isOwnerOrAdmin ? n.contactEmail : n.status === "published" ? n.contactEmail : null,
    publicAddress: n.status === "published" ? n.publicAddress || null : null,
    imageUrl: gallery.primaryImageUrl,
    images: gallery.images,
    titleBackground: n.titleBackground ?? null,
    status: n.status,
    source: n.source ?? "user",
    kind: n.kind,
    previousNoticeId: n.previousNoticeId,
    reason: n.reason,
    submittedAt: n.submittedAt.toISOString(),
    updatedAt: (n.updatedAt ?? n.submittedAt).toISOString(),
    publishedAt: n.publishedAt ? n.publishedAt.toISOString() : null,
    objectionEndDate: n.objectionEndDate ? n.objectionEndDate.toISOString() : null,
    amount: n.amount,
    translations: n.translations,
    translationsError: n.translationsError,
    sourceLanguage: n.sourceLanguage ?? "en",
    titleTranslations: n.titleTranslations ?? {},
    ...(isOwnerOrAdmin
      ? {
          reviewedByEmail: n.reviewedByEmail ?? null,
          reviewedAt: n.reviewedAt ? n.reviewedAt.toISOString() : null,
        }
      : {}),
  };
}

/** Compact list/publisher response: bodies and translations max out at 400 chars. */
export function toPublicPreview(n: NoticeDoc, isOwnerOrAdmin: boolean): NoticePublic {
  const notice = toPublic(n, isOwnerOrAdmin);
  const preview = previewNoticeTexts(notice.body, notice.translations);
  return {
    ...notice,
    body: preview.body,
    translations: preview.translations,
    ...(preview.truncatedLanguages.length > 0
      ? { previewTruncatedLanguages: preview.truncatedLanguages }
      : {}),
  };
}

// Public list and publisher read models are cached for an hour in preview form;
// writes invalidate these keys (see invalidatePublicCache in store.ts). Full
// notice pages are read directly so long notice bodies never sit in Redis.
const publisherCacheKey = (userId: string) => `lnb:publisher:v3:${userId}`;
// A notice may be edited while it is a draft, unpaid, or sent back for revision.
const EDITABLE_STATUSES: NoticeStatus[] = ["draft", "pending_payment", "revision_requested"];
const isEditable = (status: NoticeStatus) => EDITABLE_STATUSES.includes(status);

/** Name shown for an admin in the UI; the environment super admin stays anonymous. */
async function adminDisplayName(adminId: string): Promise<string> {
  if (adminId === ENV_ADMIN_ID) return SUPER_ADMIN_DISPLAY_NAME;
  const admin = await (await getStore()).admins.findOne({ _id: adminId });
  return admin?.username ?? admin?.email ?? adminId;
}

const referenceBase = (fields: {
  city: string;
  publisherName: string;
  phone: string;
}, date: Date) =>
  referenceGenerate({
    city: fields.city,
    date,
    username: fields.publisherName,
    phone: fields.phone,
  });

/** Finds an unused reference, appending -2, -3 … only on a same-day collision. */
async function uniqueReference(base: string, excludeId?: string): Promise<string> {
  for (let i = 1; i <= 20; i++) {
    const candidate = i === 1 ? base : `${base}-${i}`;
    const existing = await findNoticeByReference(candidate);
    if (!existing || existing._id === excludeId) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}

export const submitNotice = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as SubmitNoticeInput)
  .handler(async ({ data }) => {
    const userId = await requireUserId();
    const store = await getStore();
    const user = await store.users.findOne({ _id: userId });
    if (!user) throw new Error("Please log in again.");

    const objectionDays = Number(data.objectionDays);
    const amount = NOTICE_FEE;
    const gallery = validateNoticeImageSelection(data.images, data.primaryImageUrl);
    const fields = {
      category: data.category,
      subcategory: data.subcategory ?? "",
      title: data.title,
      city: data.city,
      state: data.state,
      body: data.body,
      objectionDays,
      publisherName: data.name,
      publisherType: data.type,
      registration: data.registration,
      contactEmail: user.email,
      phone: data.phone,
      publicAddress: normalizeAddress(data.publicAddress),
      imageUrl: gallery.primaryImageUrl,
      images: gallery.images,
      titleBackground: normalizeHexColor(data.titleBackground),
    };

    if (data.draftId) {
      const existing = await findNotice(data.draftId);
      if (
        !existing ||
        existing.ownerUserId !== userId ||
        !isEditable(existing.status)
      ) {
        throw new Error("Notice not found.");
      }

      // A revision goes straight back to review: it was already paid for.
      if (existing.status === "revision_requested") {
        await updateNotice(existing._id, {
          ...fields,
          status: "pending_review",
          reason: null,
        });
        const notice = await findNotice(existing._id);
        if (notice) {
          try {
            const t = await translateNoticeBody(notice.body);
            await updateNotice(notice._id, {
              translations: t.translations,
              translationsError: t.error,
            });
          } catch {
            /* Translation is best-effort. */
          }
        }
        await logActivity(userId, "notice_resubmitted", `${existing.reference} · ${data.title}`);
        await sendNoticeReceivedEmail(user, existing, false);
        return {
          id: existing._id,
          reference: existing.reference,
          amount: 0,
          needsPayment: false,
        };
      }

      // An unpaid draft/notice can be edited, so its human-readable reference
      // follows the final city, publisher and phone on submission.
      const reference = await uniqueReference(
        referenceBase(fields, existing.submittedAt),
        existing._id,
      );
      await updateNotice(existing._id, { ...fields, reference, status: "pending_payment", amount });
      await logActivity(userId, "notice_submitted", `${reference} · ${data.title}`);
      await sendNoticeReceivedEmail(user, { ...existing, ...fields, reference }, true);
      return {
        id: existing._id,
        reference,
        amount,
        needsPayment: true,
      };
    }

    const reference = await uniqueReference(referenceBase(fields, new Date()));
    const notice = await insertNotice({
      reference,
      ownerUserId: userId,
      ...fields,
      status: "pending_payment",
      source: "user",
      kind: data.kind ?? "Original",
      previousNoticeId: data.previousNoticeId ?? null,
      reason: null,
      amount,
    } as never);

    await logActivity(userId, "notice_submitted", `${reference} · ${data.title}`);
    await sendNoticeReceivedEmail(user, notice, true);
    return {
      id: notice._id,
      reference,
      amount: notice.amount,
      needsPayment: true,
    };
  });

export type DraftInput = Partial<Omit<SubmitNoticeInput, "objectionDays">> & {
  objectionDays?: string;
  draftId?: string;
};

/** Creates or updates an editable draft; no validation beyond the owner check. */
export const saveDraft = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as DraftInput)
  .handler(async ({ data }) => {
    const userId = await requireUserId();
    await pruneStaleDrafts();
    const store = await getStore();
    const user = await store.users.findOne({ _id: userId });
    if (!user) throw new Error("Please log in again.");

    const objectionDays = Number(data.objectionDays);
    const gallery = validateNoticeImageSelection(data.images, data.primaryImageUrl);
    const fields = {
      category: data.category ?? "",
      subcategory: data.subcategory ?? "",
      title: data.title ?? "",
      city: data.city ?? "",
      state: data.state ?? "",
      body: data.body ?? "",
      objectionDays: Number.isFinite(objectionDays) ? objectionDays : 0,
      publisherName: data.name ?? user.name,
      publisherType: data.type ?? "individual",
      registration: data.registration ?? "",
      contactEmail: user.email,
      phone: data.phone ?? "",
      publicAddress: normalizeAddress(data.publicAddress ?? ""),
      imageUrl: gallery.primaryImageUrl,
      images: gallery.images,
      titleBackground: normalizeHexColor(data.titleBackground),
    };

    if (data.draftId) {
      const existing = await findNotice(data.draftId);
      if (!existing || existing.ownerUserId !== userId || !isEditable(existing.status)) {
        throw new Error("Notice not found.");
      }
      // A pending payment always uses the current flat publication fee.
      await updateNotice(
        existing._id,
        existing.status === "pending_payment" ? { ...fields, amount: NOTICE_FEE } : fields,
      );
      return { id: existing._id };
    }

    const reference = await uniqueReference(referenceBase(fields, new Date()));
    const notice = await insertNotice({
      reference,
      ownerUserId: userId,
      ...fields,
      status: "draft",
      source: "user",
      kind: "Original",
      previousNoticeId: null,
      reason: null,
      amount: 0,
    } as never);
    await logActivity(userId, "draft_saved", `${notice.reference} · draft`);
    return { id: notice._id };
  });

/** Loads one of the current user's editable notices (draft, unpaid or revision) for editing. */
export const getDraft = createServerFn({ method: "GET" })
  .validator((d: unknown) => d as { id: string })
  .handler(async ({ data }) => {
    const userId = await requireUserId();
    const notice = await findNotice(data.id);
    if (
      !notice ||
      notice.ownerUserId !== userId ||
      !isEditable(notice.status)
    ) {
      return null;
    }
    // The owner is resuming this notice, so the private phone can come along.
    return { ...toPublic(notice, true), phone: notice.phone };
  });

/** Deletes a draft or an unpaid notice owned by the current user. */
export const deleteNotice = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { noticeId: string })
  .handler(async ({ data }) => {
    const userId = await requireUserId();
    const notice = await findNotice(data.noticeId);
    if (!notice || notice.ownerUserId !== userId) throw new Error("Notice not found.");
    if (notice.status !== "draft" && notice.status !== "pending_payment") {
      throw new Error("Only drafts or unpaid notices can be deleted.");
    }
    const store = await getStore();
    const paid = await store.payments.findOne({ noticeId: notice._id, status: "success" });
    if (paid) throw new Error("This notice has a successful payment and cannot be deleted.");
    const pending = await store.payments.findOne({ noticeId: notice._id, status: "pending" });
    if (pending) {
      throw new Error(
        "A Cashfree payment is in progress for this notice. Finish it or wait a moment before deleting.",
      );
    }
    await store.payments.deleteMany({ noticeId: notice._id });
    await store.notices.deleteOne({ _id: notice._id });
    await invalidatePublicCache();
    await logActivity(userId, "notice_deleted", `${notice.reference} · ${notice.status}`);
    return { ok: true };
  });

export const startPayment = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { noticeId: string })
  .handler(async ({ data }) => {
    const userId = await requireUserId();
    const notice = await findNotice(data.noticeId);
    if (!notice || notice.ownerUserId !== userId) throw new Error("Notice not found.");
    if (notice.status !== "pending_payment") throw new Error("This notice is not awaiting payment.");

    const store = await getStore();
    const user = await store.users.findOne({ _id: userId });
    if (!user) throw new Error("Please log in again.");

    if (!cashfreeConfigured("production")) {
      throw new Error("Cashfree live payment keys are not configured.");
    }

    const orderId = `order_${randomUUID().replace(/-/g, "").slice(0, 20)}`;
    const chargeAmount = NOTICE_FEE;
    if (notice.amount !== chargeAmount) {
      await updateNotice(notice._id, { amount: chargeAmount });
    }

    // Create the gateway order first: if Cashfree fails, no pending payment is left behind.
    const order = await createCashfreeOrder({
      orderId,
      amount: chargeAmount,
      customerEmail: user.email,
      customerName: user.name,
      customerPhone: notice.phone,
      noticeReference: notice.reference,
      mode: "production",
    });
    if (!order.paymentSessionId) throw new Error("Cashfree did not return a payment session.");

    const payment = await insertPayment({
      noticeId: notice._id,
      userId,
      amount: chargeAmount,
      status: "pending",
      gateway: "cashfree_prod",
      orderId,
      transactionId: null,
    });

    return {
      paymentId: payment._id,
      orderId,
      paymentSessionId: order.paymentSessionId,
      amount: chargeAmount,
    };
  });

export const confirmPayment = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { paymentId: string })
  .handler(async ({ data }) => {
    const userId = await requireUserId();
    const payment = await findPayment(data.paymentId);
    if (!payment || payment.userId !== userId) throw new Error("Payment not found.");
    if (payment.status === "success") return { ok: true };

    return verifyCashfreePayment(payment);
  });

/** Confirms the payment referenced by a Cashfree return URL (?verify=<orderId>). */
export const confirmPaymentByOrder = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { orderId: string })
  .handler(async ({ data }) => {
    const userId = await requireUserId();
    const store = await getStore();
    const payment = await store.payments.findOne({ orderId: data.orderId });
    if (!payment || payment.userId !== userId) throw new Error("Payment not found.");
    return verifyCashfreePayment(payment);
  });

export const myNotices = createServerFn({ method: "GET" }).handler(async () => {
  const userId = await requireUserId();
  const notices = await listNoticesByOwner(userId);
  return notices.map((n) => toPublic(n, true));
});

export const myPayments = createServerFn({ method: "GET" }).handler(async () => {
  const userId = await requireUserId();
  const rows = await listPayments({ userId });
  return rows.map((p) => ({
    id: p._id,
    noticeId: p.noticeId,
    amount: p.amount,
    status: p.status,
    gateway: p.gateway,
    orderId: p.orderId,
    transactionId: p.transactionId,
    createdAt: p.createdAt.toISOString(),
  }));
});

export const createLinkedNotice = createServerFn({ method: "POST" })
  .validator(
    (d: unknown) =>
      d as {
        previousNoticeId: string;
        kind: "Correction" | "Retraction";
        title: string;
        body: string;
      },
  )
  .handler(async ({ data }) => {
    const userId = await requireUserId();
    const prev = await findNotice(data.previousNoticeId);
    if (!prev || prev.ownerUserId !== userId) throw new Error("Original notice not found.");
    if (prev.status !== "published") throw new Error("Only published notices can be corrected or retracted.");

    const reference = await uniqueReference(
      referenceBase(
        { city: prev.city, publisherName: prev.publisherName, phone: prev.phone },
        new Date(),
      ),
    );
    const notice = await insertNotice({
      reference,
      ownerUserId: userId,
      category: prev.category,
      subcategory: prev.subcategory ?? "",
      title: data.title,
      city: prev.city,
      state: prev.state,
      body: data.body,
      objectionDays: prev.objectionDays,
      publisherName: prev.publisherName,
      publisherType: prev.publisherType,
      registration: prev.registration,
      contactEmail: prev.contactEmail,
      phone: prev.phone,
      publicAddress: prev.publicAddress,
      imageUrl: null,
      images: [],
      titleBackground: null,
      status: "pending_payment",
      source: "user",
      kind: data.kind,
      previousNoticeId: prev._id,
      reason: null,
      amount: NOTICE_FEE,
    } as never);

    await logActivity(userId, `${data.kind.toLowerCase()}_submitted`, `${reference} links ${prev.reference}`);
    return { id: notice._id, reference };
  });

export const publisherProfile = createServerFn({ method: "GET" })
  .validator((d: unknown) => d as { userId: string })
  .handler(async ({ data }) => {
    const viewerUserId = await currentSessionId("user");
    const viewerAdminId = await currentSessionId("admin");
    const isSelf = viewerUserId === data.userId;
    const isAdmin = Boolean(viewerAdminId);
    const anonymous = !viewerUserId && !isAdmin;

    if (anonymous) {
      const cached = await cacheGet<Awaited<ReturnType<typeof buildPublisherProfile>>>(
        publisherCacheKey(data.userId),
      );
      if (cached) return cached;
    }

    const profile = await buildPublisherProfile(data.userId, isSelf, isAdmin);
    if (anonymous && profile) {
      await cacheSet(publisherCacheKey(data.userId), profile, DEFAULT_CACHE_TTL_SECONDS);
    }
    return profile;
  });

async function buildPublisherProfile(userId: string, isSelf: boolean, isAdmin: boolean) {
  const notices = await listPublishedByOwner(userId);

  // Privacy rule: a publisher with zero published notices does not exist publicly.
  if (notices.length === 0 && !isSelf && !isAdmin) return null;

  const store = await getStore();
  const owner = await store.users.findOne({ _id: userId });
  if (!owner) return null;

  return {
    userId: owner._id,
    name: owner.name,
    // Email is only exposed when the user has at least one published notice —
    // they consented at submission time that their login email is the public contact.
    email: notices.length > 0 ? owner.email : null,
    publishedNotices: notices.map((n) => toPublicPreview(n, isSelf || isAdmin)),
    isSelf,
  };
}

export const getNoticeByReference = createServerFn({ method: "GET" })
  .validator((d: unknown) => d as { reference: string })
  .handler(async ({ data }) => {
    const viewerUserId = await currentSessionId("user");
    const isAdmin = Boolean(await currentSessionId("admin"));
    const n = await findNoticeByReference(data.reference);
    if (!n) return null;
    if (n.status !== "published" && n.ownerUserId !== viewerUserId && !isAdmin) return null;
    return toPublic(n, n.ownerUserId === viewerUserId || isAdmin);
  });

export const getNoticeById = createServerFn({ method: "GET" })
  .validator((d: unknown) => d as { id: string })
  .handler(async ({ data }) => {
    const viewerUserId = await currentSessionId("user");
    const isAdmin = Boolean(await currentSessionId("admin"));
    let n = await findNotice(data.id);
    if (!n) n = await findNoticeByReference(data.id);
    if (!n) return null;
    if (n.status !== "published" && n.ownerUserId !== viewerUserId && !isAdmin) return null;
    return toPublic(n, n.ownerUserId === viewerUserId || isAdmin);
  });

export const listPublicNotices = createServerFn({ method: "GET" })
  .validator(
    (d: unknown) =>
      d as {
        category?: string;
        subcategory?: string;
        state?: string;
        source?: string;
        from?: string;
        to?: string;
        offset?: number;
        limit?: number;
      },
  )
  .handler(async ({ data }) => {
    const offset = Math.max(0, Math.floor(data.offset ?? 0));
    const limit = data.limit && data.limit > 0 ? Math.min(500, Math.floor(data.limit)) : 50;
    // One compact preview entry per page/filter combination instead of the whole registry.
    const key = `lnb:public:list:v3:${offset}:${limit}:${data.category ?? ""}:${data.subcategory ?? ""}:${data.state ?? ""}:${data.source ?? ""}:${data.from ?? ""}:${data.to ?? ""}`;

    return cacheGetOrSet(key, DEFAULT_CACHE_TTL_SECONDS, async () => {
      const store = await getStore();
      const query: Record<string, unknown> = { status: "published" };
      if (data.category) query["category"] = data.category;
      if (data.subcategory) query["subcategory"] = data.subcategory;
      if (data.state) query["state"] = data.state;
      if (data.source) query["source"] = data.source;
      if (data.from || data.to) {
        const range: Record<string, Date> = {};
        if (data.from) range["$gte"] = new Date(data.from);
        if (data.to) {
          const to = new Date(data.to);
          to.setHours(23, 59, 59, 999);
          range["$lte"] = to;
        }
        query["publishedAt"] = range;
      }

      // Served by the { status, publishedAt } index: no full collection load.
      const total = await store.notices.countDocuments(query);
      const docs = await store.notices
        .find(query)
        .sort("publishedAt", -1)
        .skip(offset)
        .limit(limit)
        .toArray();
      return { rows: docs.map((n) => toPublicPreview(n, false)), total };
    });
  });

/**
 * Registry size for the /about page. The count is cached in Redis (short TTL)
 * and invalidated whenever a notice changes, so it reads as a live figure
 * without counting the collection on every visit.
 */
export const publicStats = createServerFn({ method: "GET" }).handler(async () => {
  const publishedNotices = await cacheGetOrSet("lnb:stats:published", 60, async () => {
    const store = await getStore();
    return store.notices.countDocuments({ status: "published" });
  });
  return { publishedNotices };
});

/**
 * Filter dropdown values present in published notices. Only option lists are
 * returned (no counts), and the entry is invalidated with other public caches.
 */
export const publicFilterFacets = createServerFn({ method: "GET" }).handler(async () =>
  cacheGetOrSet("lnb:public:filters:v1", DEFAULT_CACHE_TTL_SECONDS, loadPublicFilterFacets),
);

async function loadPublicFilterFacets(): Promise<PublicFilterFacets> {
  const store = await getStore();
  const [stateRows, categoryRows, sourceRows] = await Promise.all([
    store.notices.aggregate([
      { $match: { status: "published" } },
      { $group: { _id: "$state", n: { $sum: 1 } } },
    ]),
    store.notices.aggregate([
      { $match: { status: "published" } },
      { $group: { _id: "$category", n: { $sum: 1 } } },
    ]),
    store.notices.aggregate([
      { $match: { status: "published" } },
      { $group: { _id: "$source", n: { $sum: 1 } } },
    ]),
  ]);

  const value = (row: Record<string, unknown>) => String(row["_id"] ?? "");
  const categories = [...new Set(categoryRows.map(value).filter(Boolean))];
  const subcategoryGroups = await Promise.all(
    categories.map(async (category) => {
      const rows = await store.notices.aggregate([
        { $match: { status: "published", category } },
        { $group: { _id: "$subcategory", n: { $sum: 1 } } },
      ]);
      return rows.map((row) => ({ category, subcategory: value(row) }));
    }),
  );

  return buildPublicFilterFacets({
    states: stateRows.map(value),
    categories,
    subcategories: subcategoryGroups.flat(),
    sources: sourceRows.map(value),
  });
}

// ---------- Admin ----------

export const adminQueue = createServerFn({ method: "GET" })
  .validator((d: unknown) => d as { status?: string; search?: string })
  .handler(async ({ data }) => {
    await requireAdminId();
    const status = data.status && data.status !== "all" ? (data.status as NoticeStatus) : undefined;
    const search = data.search || undefined;
    const filter: NoticeFilter = {};
    if (status) filter.status = status;
    if (search) filter.search = search;
    const notices = await listNotices(filter);
    const store = await getStore();
    const ids = notices.map((n) => n._id);
    const paid = ids.length
      ? await store.payments.find({ noticeId: { $in: ids }, status: "success" }).toArray()
      : [];
    const paidByNotice = new Map(paid.map((p) => [p.noticeId, p]));
    return notices.map((n) => ({
      ...toPublic(n, true),
      paidAmount: paidByNotice.get(n._id)?.amount ?? null,
      paidGateway: paidByNotice.get(n._id)?.gateway ?? null,
    }));
  });

export const adminDecide = createServerFn({ method: "POST" })
  .validator(
    (d: unknown) =>
      d as {
        noticeId: string;
        decision: "approve" | "publish" | "revision" | "reject";
        reason: string;
      },
  )
  .handler(async ({ data }) => {
    const adminId = await requireAdminId();
    const lockName = `notice:${data.noticeId}`;
    const lock = await acquireLock(lockName);
    if (!lock) {
      throw new Error(
        "Another administrator is reviewing this notice right now. Please try again in a moment.",
      );
    }

    try {
      const store = await getStore();
      const reviewerName = await adminDisplayName(adminId);
      const reviewer = {
        reviewedById: adminId,
        reviewedByEmail: reviewerName,
        reviewedAt: new Date(),
      };

      const notice = await findNotice(data.noticeId);
      if (!notice) throw new Error("Notice not found.");

      const notifyOwner = async (
        status: "approved" | "published" | "revision_requested" | "rejected",
        reason: string | null,
        refunded = false,
      ) => {
        const owner = await store.users.findOne({ _id: notice.ownerUserId });
        if (owner) await sendNoticeStatusEmail(owner, notice, status, reason, refunded);
      };

      if (data.decision === "approve") {
        if (notice.status !== "pending_review") {
          throw new Error("Only notices awaiting review can be approved.");
        }
        if (data.reason.trim()) {
          throw new Error(
            "Clear the reason to approve, or request a revision/rejection instead.",
          );
        }
        await updateNotice(notice._id, { status: "approved", reason: null, ...reviewer });
        await logActivity(adminId, "notice_approved", `${notice.reference} approved by ${reviewerName}`);
        await notifyOwner("approved", null);
        return { status: "approved" as const };
      }

      if (data.decision === "publish") {
        if (notice.status !== "approved") {
          throw new Error("Only approved notices can be added to the registry.");
        }
        const now = new Date();
        await updateNotice(notice._id, {
          status: "published",
          publishedAt: now,
          objectionEndDate: objectionEndDate(now, notice.objectionDays),
          reason: null,
          ...reviewer,
        });
        await logActivity(adminId, "notice_published", `${notice.reference} published`);
        await notifyOwner("published", null);
        return { status: "published" as const };
      }

      if (data.reason.trim().length < 3) {
        throw new Error(
          "A reason of at least 3 characters is required to request a revision or reject a notice.",
        );
      }
      const status: NoticeStatus =
        data.decision === "revision" ? "revision_requested" : "rejected";

      let refunded = false;
      if (status === "rejected") {
        // A previous rejection may have stopped after refund_pending; resume it
        // with the same refund id rather than leaving money in limbo.
        const paid = await store.payments.findOne({
          noticeId: notice._id,
          status: { $in: ["success", "refund_pending"] },
        });
        if (paid) {
          await refundPayment(paid, `Rejected notice ${notice.reference}`);
          refunded = true;
        }
      }

      await updateNotice(notice._id, {
        status,
        reason: data.reason.trim(),
        ...reviewer,
      });
      await logActivity(
        adminId,
        `notice_${status}`,
        `${notice.reference} · ${data.reason.slice(0, 80)} (by ${reviewerName})`,
      );
      await notifyOwner(status, data.reason.trim(), refunded);
      return { status };
    } finally {
      await releaseLock(lockName, lock);
    }
  });

export const adminApprovedNotices = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdminId();
  const store = await getStore();
  const approved = await listNotices({ status: "approved" });
  const ids = approved.map((n) => n._id);
  const paid = ids.length
    ? await store.payments.find({ noticeId: { $in: ids }, status: "success" }).toArray()
    : [];
  const paidByNotice = new Map(paid.map((p) => [p.noticeId, p]));
  const latest = await store.notices
    .find({ status: "published" })
    .sort("publishedAt", -1)
    .limit(1)
    .toArray();

  return {
    rows: approved.map((n) => ({
      ...toPublic(n, true),
      paidAmount: paidByNotice.get(n._id)?.amount ?? null,
      paidGateway: paidByNotice.get(n._id)?.gateway ?? null,
    })),
    lastPublishedAt: latest[0]?.publishedAt?.toISOString() ?? null,
  };
});

/** Sends an approved notice back to review before it is published. */
export const adminUnapprove = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { noticeId: string })
  .handler(async ({ data }) => {
    const adminId = await requireAdminId();
    const lockName = `notice:${data.noticeId}`;
    const lock = await acquireLock(lockName);
    if (!lock) {
      throw new Error("Another administrator is handling this notice right now. Please try again.");
    }
    try {
      const notice = await findNotice(data.noticeId);
      if (!notice) throw new Error("Notice not found.");
      if (notice.status !== "approved") {
        throw new Error("Only approved notices can be sent back for review.");
      }
      await updateNotice(notice._id, {
        status: "pending_review",
        reason: null,
        reviewedById: adminId,
        reviewedByEmail: await adminDisplayName(adminId),
        reviewedAt: new Date(),
      });
      await logActivity(adminId, "notice_unapproved", `${notice.reference} sent back for review`);
      return { ok: true };
    } finally {
      await releaseLock(lockName, lock);
    }
  });

/** Publishes every approved notice in one go. */
export const adminPublishAllApproved = createServerFn({ method: "POST" }).handler(async () => {
  const adminId = await requireAdminId();
  const approved = await listNotices({ status: "approved" });
  if (approved.length === 0) return { published: 0 };

  const store = await getStore();
  const adminName = await adminDisplayName(adminId);

  const now = new Date();
  await updateNotices(
    approved.map((notice) => ({
      id: notice._id,
      patch: {
        status: "published" as const,
        publishedAt: now,
        objectionEndDate: objectionEndDate(now, notice.objectionDays),
        reason: null,
        reviewedById: adminId,
        reviewedByEmail: adminName,
        reviewedAt: now,
      },
    })),
  );
  await logActivity(
    adminId,
    "notices_published",
    `${approved.length} approved notice(s) added to the registry by ${adminName}`,
  );
  return { published: approved.length };
});

export const adminDashboard = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdminId();
  const store = await getStore();
  const now = new Date();

  // Aggregations keep this O(admins/categories) instead of loading every notice.
  const [
    statusRows,
    categoryRows,
    stateRows,
    kindRows,
    publisherRows,
    paymentRows,
    upcomingRows,
    avgRows,
    userCount,
  ] = await Promise.all([
    store.notices.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
    store.notices.aggregate([{ $group: { _id: "$category", n: { $sum: 1 } } }]),
    store.notices.aggregate([{ $group: { _id: "$state", n: { $sum: 1 } } }]),
    store.notices.aggregate([{ $group: { _id: "$kind", n: { $sum: 1 } } }]),
    store.notices.aggregate([
      { $group: { _id: "$publisherName", n: { $sum: 1 } } },
      { $sort: { n: -1 } },
      { $limit: 6 },
    ]),
    store.payments.aggregate([
      { $match: { gateway: "cashfree_prod" } },
      {
        $group: {
          _id: { gateway: "$gateway", status: "$status" },
          n: { $sum: 1 },
          amount: { $sum: "$amount" },
        },
      },
    ]),
    store.notices.aggregate([
      { $match: { status: "published", objectionEndDate: { $gte: now } } },
      { $sort: { objectionEndDate: 1 } },
      { $limit: 8 },
    ]),
    store.notices.aggregate([
      { $match: { publishedAt: { $ne: null } } },
      { $project: { delta: { $subtract: ["$publishedAt", "$submittedAt"] } } },
      { $group: { _id: null, avg: { $avg: "$delta" } } },
    ]),
    store.users.countDocuments({}),
  ]);

  const toCounts = (rows: Array<Record<string, unknown>>) =>
    Object.fromEntries(rows.map((row) => [String(row["_id"]), Number(row["n"] ?? 0)]));
  const byStatus = toCounts(statusRows);
  const byCategory = toCounts(categoryRows);
  const byState = toCounts(stateRows);
  const byKind = toCounts(kindRows);
  const noticeCount = Object.values(byStatus).reduce((sum, n) => sum + n, 0);

  // Live Cashfree payments are the only money collected since launch.
  let revenue = 0;
  let attempts = 0;
  let successful = 0;
  let failed = 0;
  const gatewayTotals = new Map<
    string,
    { revenue: number; attempts: number; successful: number; failed: number }
  >();
  for (const row of paymentRows) {
    const id = row["_id"] as { gateway?: string; status?: string } | null;
    const key = id?.gateway ?? "unknown";
    const status = id?.status ?? "pending";
    const n = Number(row["n"] ?? 0);
    const amount = Number(row["amount"] ?? 0);
    const stat = gatewayTotals.get(key) ?? {
      revenue: 0,
      attempts: 0,
      successful: 0,
      failed: 0,
    };
    stat.attempts += n;
    attempts += n;
    if (status === "success") {
      stat.revenue += amount;
      stat.successful += n;
      revenue += amount;
      successful += n;
    }
    if (status === "failed") {
      stat.failed += n;
      failed += n;
    }
    gatewayTotals.set(key, stat);
  }
  const successRate = attempts ? Math.round((successful / attempts) * 100) : 0;
  const byGateway = [{ key: "cashfree_prod", label: "Live" }].map((g) => ({
    ...g,
    ...(gatewayTotals.get(g.key) ?? { revenue: 0, attempts: 0, successful: 0, failed: 0 }),
  }));

  // 12-week publication trend: 12 indexed counts instead of loading everything.
  const weekRanges: Array<{ start: Date; end: Date }> = [];
  for (let i = 11; i >= 0; i--) {
    const start = new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000);
    start.setHours(0, 0, 0, 0);
    weekRanges.push({ start, end: new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000) });
  }
  const weekCounts = await Promise.all(
    weekRanges.map(({ start, end }) =>
      store.notices.countDocuments({
        status: "published",
        publishedAt: { $gte: start, $lt: end },
      }),
    ),
  );
  const twelveWeeks = weekRanges.map(({ start }, index) => ({
    weekStart: start.toISOString().slice(0, 10),
    count: weekCounts[index] ?? 0,
  }));

  const upcomingObjections = upcomingRows.map((row) => ({
    id: String(row["_id"]),
    reference: String(row["reference"]),
    ends: (row["objectionEndDate"] as Date).toISOString(),
  }));

  const avgHours = Math.round(Number(avgRows[0]?.["avg"] ?? 0) / (1000 * 60 * 60));

  const topPublishers = publisherRows.map((row) => ({
    name: String(row["_id"]),
    count: Number(row["n"] ?? 0),
  }));

  const latest = await store.notices
    .find({ status: "published" })
    .sort("publishedAt", -1)
    .limit(1)
    .toArray();

  return {
    totals: {
      notices: noticeCount,
      pendingReview: byStatus["pending_review"] ?? 0,
      approved: byStatus["approved"] ?? 0,
      pendingPayment: byStatus["pending_payment"] ?? 0,
      published: byStatus["published"] ?? 0,
      revisionRequested: byStatus["revision_requested"] ?? 0,
      rejected: byStatus["rejected"] ?? 0,
      users: userCount,
    },
    payments: {
      revenue,
      attempts,
      successful,
      failed,
      successRate,
      byGateway,
    },
    byCategory,
    byState,
    byKind,
    publicationTrend: twelveWeeks,
    upcomingObjections,
    avgSubmissionToPublicationHours: avgHours,
    topPublishers,
    lastPublishedAt: latest[0]?.publishedAt?.toISOString() ?? null,
  };
});

const ACTIVITY_PAGE_SIZE = 20;

/** Traffic, account and notice statistics, loaded only when an admin opens the tab. */
export const adminInsights = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdminId();
  const store = await getStore();
  const [users, notices, visits] = await Promise.all([
    store.users.find({}).toArray(),
    store.notices.find({}).toArray(),
    readVisitStats(30),
  ]);

  const now = Date.now();
  const DAY = 86_400_000;
  const within = (date: Date | null | undefined, days: number) =>
    Boolean(date && now - date.getTime() <= days * DAY);

  const byStatus: Record<string, number> = {};
  for (const n of notices) byStatus[n.status] = (byStatus[n.status] ?? 0) + 1;

  const perDay = (dates: Array<Date | null>) => {
    const days: string[] = [];
    for (let i = 13; i >= 0; i--) days.push(istDateKey(new Date(now - i * DAY)));
    const counts = new Map(days.map((day) => [day, 0]));
    for (const date of dates) {
      if (!date) continue;
      const key = istDateKey(date);
      if (counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return days.map((day) => ({ day, count: counts.get(day) ?? 0 }));
  };

  return {
    visitors: visits,
    users: {
      total: users.length,
      last7: users.filter((u) => within(u.createdAt, 7)).length,
      last30: users.filter((u) => within(u.createdAt, 30)).length,
      daily: perDay(users.map((u) => u.createdAt)),
    },
    notices: {
      total: notices.length,
      last7: notices.filter((n) => within(n.submittedAt, 7)).length,
      last30: notices.filter((n) => within(n.submittedAt, 30)).length,
      published: byStatus["published"] ?? 0,
      awaitingReview: byStatus["pending_review"] ?? 0,
      daily: perDay(notices.map((n) => n.submittedAt)),
    },
  };
});

/** Transaction history, paginated and only loaded when an admin opens it. */
export const adminTransactions = createServerFn({ method: "GET" })
  .validator((d: unknown) => d as { page?: number })
  .handler(async ({ data }) => {
    await requireAdminId();
    const store = await getStore();
    const all = (await store.payments.find({}).toArray()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );

    const pageSize = 25;
    const pageCount = Math.max(1, Math.ceil(all.length / pageSize));
    const page = Math.min(Math.max(1, Math.floor(data.page ?? 1)), pageCount);
    const slice = all.slice((page - 1) * pageSize, page * pageSize);

    const noticeIds = [...new Set(slice.map((p) => p.noticeId))];
    const userIds = [...new Set(slice.map((p) => p.userId))];
    const [notices, users] = await Promise.all([
      noticeIds.length
        ? store.notices.find({ _id: { $in: noticeIds } }).toArray()
        : Promise.resolve([]),
      userIds.length ? store.users.find({ _id: { $in: userIds } }).toArray() : Promise.resolve([]),
    ]);
    const referenceById = new Map(notices.map((n) => [n._id, n.reference]));
    const emailById = new Map(users.map((u) => [u._id, u.email]));

    return {
      page,
      pageCount,
      total: all.length,
      rows: slice.map((p) => ({
        id: p._id,
        orderId: p.orderId,
        noticeId: p.noticeId,
        noticeReference: referenceById.get(p.noticeId) ?? p.noticeId,
        userEmail: emailById.get(p.userId) ?? p.userId,
        amount: p.amount,
        status: p.status,
        gateway: p.gateway,
        transactionId: p.transactionId,
        refundId: p.refundId ?? null,
        createdAt: p.createdAt.toISOString(),
      })),
    };
  });

/**
 * Re-checks stale pending Cashfree payments against the gateway, so a lost
 * webhook plus a closed browser tab can't leave a payment pending forever.
 */
export const adminReconcilePayments = createServerFn({ method: "POST" }).handler(async () => {
  await requireAdminId();
  const store = await getStore();
  const cutoff = new Date(Date.now() - 10 * 60 * 1000);
  const stale = await store.payments
    .find({
      status: "pending",
      gateway: "cashfree_prod",
      createdAt: { $lt: cutoff },
    })
    .limit(50)
    .toArray();

  let paid = 0;
  let failed = 0;
  let pending = 0;
  for (const payment of stale) {
    try {
      await verifyCashfreePayment(payment);
      paid += 1;
    } catch {
      const refreshed = await store.payments.findOne({ _id: payment._id });
      if (refreshed?.status === "failed") failed += 1;
      else pending += 1;
    }
  }
  return { checked: stale.length, paid, failed, pending };
});

/** Registered users, paginated and searchable by email or name. */
export const adminUsers = createServerFn({ method: "GET" })
  .validator((d: unknown) => d as { page?: number; search?: string })
  .handler(async ({ data }) => {
    await requireAdminId();
    const store = await getStore();
    const search = (data.search ?? "").trim();
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const query: Record<string, unknown> = search
      ? {
          $or: [
            { email: { $regex: escaped, $options: "i" } },
            { name: { $regex: escaped, $options: "i" } },
          ],
        }
      : {};

    const pageSize = 25;
    const total = await store.users.countDocuments(query);
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(Math.max(1, Math.floor(data.page ?? 1)), pageCount);
    const users = await store.users
      .find(query)
      .sort("createdAt", -1)
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .toArray();

    const rows = await Promise.all(
      users.map(async (u) => {
        const [notices, drafts, published] = await Promise.all([
          store.notices.countDocuments({ ownerUserId: u._id }),
          store.notices.countDocuments({ ownerUserId: u._id, status: "draft" }),
          store.notices.countDocuments({ ownerUserId: u._id, status: "published" }),
        ]);
        return {
          id: u._id,
          email: u.email,
          name: u.name,
          createdAt: u.createdAt.toISOString(),
          notices,
          drafts,
          published,
        };
      }),
    );
    return { rows, total, page, pageCount };
  });

/** One user with every notice (drafts included) and their payments. */
export const adminUserDetail = createServerFn({ method: "GET" })
  .validator((d: unknown) => d as { id: string })
  .handler(async ({ data }) => {
    await requireAdminId();
    const store = await getStore();
    const user = await store.users.findOne({ _id: data.id });
    if (!user) throw new Error("User not found.");
    const [notices, payments] = await Promise.all([
      listNotices({ ownerUserId: user._id }),
      listPayments({ userId: user._id }),
    ]);
    return {
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt.toISOString(),
      },
      notices: notices.map((n) => toPublic(n, true)),
      payments: payments.map((p) => ({
        id: p._id,
        orderId: p.orderId,
        amount: p.amount,
        status: p.status,
        gateway: p.gateway,
        createdAt: p.createdAt.toISOString(),
      })),
    };
  });

/**
 * Emails a payment reminder for unpaid Cashfree payments older than 48 hours.
 * Each payment is marked so a reminder is never sent twice.
 */
export const adminSendPaymentReminders = createServerFn({ method: "POST" }).handler(async () => {
  await requireAdminId();
  const store = await getStore();
  const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000);
  const pending = await store.payments
    .find({
      status: "pending",
      gateway: "cashfree_prod",
      createdAt: { $lt: cutoff },
      reminderSentAt: { $in: [null, undefined] },
    })
    .limit(25)
    .toArray();

  let sent = 0;
  for (const payment of pending) {
    const [notice, user] = await Promise.all([
      findNotice(payment.noticeId),
      store.users.findOne({ _id: payment.userId }),
    ]);
    if (!notice || !user) continue;
    await sendPaymentReminderEmail(user, notice, payment);
    await updatePayment(payment._id, { reminderSentAt: new Date() });
    sent += 1;
  }
  return { checked: pending.length, sent };
});

/** Activity log, paginated and only loaded when the admin opens it. */
export const adminActivity = createServerFn({ method: "GET" })
  .validator((d: unknown) => d as { page?: number })
  .handler(async ({ data }) => {
    await requireAdminId();
    const all = await listActivity(ACTIVITY_LIMIT);
    const pageCount = Math.max(1, Math.ceil(all.length / ACTIVITY_PAGE_SIZE));
    const page = Math.min(Math.max(1, Math.floor(data.page ?? 1)), pageCount);
    // The super admin's login name must never reach the client, including
    // from older log entries.
    const superName = envAdminCredentials()?.username;
    const hideSuper = (text: string) =>
      superName ? text.split(superName).join(SUPER_ADMIN_DISPLAY_NAME) : text;
    return {
      page,
      pageCount,
      total: all.length,
      rows: all
        .slice((page - 1) * ACTIVITY_PAGE_SIZE, page * ACTIVITY_PAGE_SIZE)
        .map((a) => ({
          id: a._id,
          actor: a.actor === ENV_ADMIN_ID ? SUPER_ADMIN_DISPLAY_NAME : hideSuper(a.actor),
          action: a.action,
          detail: hideSuper(a.detail),
          at: a.at.toISOString(),
        })),
    };
  });

export type AdminDashboardData = Awaited<ReturnType<typeof adminDashboard>>;
export type AdminQueueData = Awaited<ReturnType<typeof adminQueue>>;

// ---------- Admin team and site controls ----------

/** The admin team and per-admin approval counts. Base admins never see the super admin. */
export const adminTeam = createServerFn({ method: "GET" }).handler(async () => {
  const viewerId = await requireAdminId();
  const store = await getStore();
  const [admins, notices] = await Promise.all([
    store.admins.find({}).toArray(),
    store.notices.find({}).toArray(),
  ]);

  const counts = new Map<string, number>();
  for (const n of notices) {
    if (n.reviewedById) counts.set(n.reviewedById, (counts.get(n.reviewedById) ?? 0) + 1);
  }

  let viewerIsSuper = true;
  try {
    await requireSuperAdminId();
  } catch {
    viewerIsSuper = false;
  }

  const baseAdmins = admins
    .filter((a) => (a.role ?? "super") === "base")
    .map((a) => ({
      id: a._id,
      username: a.username ?? a.email,
      name: a.name ?? "",
      status: a.status ?? "active",
      createdAt: a.createdAt.toISOString(),
      approvedCount: counts.get(a._id) ?? 0,
    }))
    .sort((a, b) => a.username.localeCompare(b.username));

  return {
    viewerIsSuper,
    viewerApprovals: counts.get(viewerId) ?? 0,
    // Only the super admin learns about the super admin's numbers.
    superApprovals: viewerIsSuper ? (counts.get(ENV_ADMIN_ID) ?? 0) : null,
    baseAdmins,
  };
});

/** Pauses, revokes or restores a base admin (super admin only). */
export const adminSetBaseAdminStatus = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { adminId: string; status: "active" | "paused" | "revoked" })
  .handler(async ({ data }) => {
    const superId = await requireSuperAdminId();
    const store = await getStore();
    const admin = await store.admins.findOne({ _id: data.adminId });
    if (!admin || (admin.role ?? "super") !== "base") throw new Error("Admin not found.");
    await store.admins.updateOne({ _id: admin._id }, { $set: { status: data.status } });
    // A revoked admin must not keep a session that could revive on restore.
    if (data.status === "revoked") {
      await store.sessions.deleteMany({ subjectId: admin._id });
    }
    await logActivity(
      superId,
      "admin_status",
      `${admin.username ?? admin.email} → ${data.status}`,
    );
    return { ok: true };
  });

/** Creates a base admin (super admin only). */
export const adminCreateBaseAdmin = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { username: string; name?: string; password: string })
  .handler(async ({ data }) => {
    const superId = await requireSuperAdminId();
    const username = data.username.trim();
    if (!/^[A-Za-z0-9._-]{3,40}$/.test(username)) {
      throw new Error("Username must be 3-40 letters, numbers, dots, dashes or underscores.");
    }
    if (data.password.length < 8) throw new Error("Use at least 8 characters for the password.");
    const store = await getStore();
    if (await store.admins.findOne({ username })) throw new Error("That username is taken.");

    const admin: AdminDoc = {
      _id: `adm_${randomUUID().replace(/-/g, "").slice(0, 16)}`,
      email: `${username}@admin.local`,
      username,
      name: data.name?.trim() || username,
      passwordHash: hashPassword(data.password),
      role: "base",
      status: "active",
      createdAt: new Date(),
    };
    await store.admins.insertOne(admin);
    await logActivity(superId, "admin_created", `Base admin created: ${username}`);
    return { id: admin._id, username };
  });

/** Ends every session of a base admin (super admin only). */
export const adminLogoutAdminSessions = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { adminId: string })
  .handler(async ({ data }) => {
    const superId = await requireSuperAdminId();
    const store = await getStore();
    const admin = await store.admins.findOne({ _id: data.adminId });
    if (!admin || (admin.role ?? "super") !== "base") throw new Error("Admin not found.");
    await store.sessions.deleteMany({ subjectId: admin._id });
    await logActivity(superId, "admin_sessions_cleared", `Sessions cleared: ${admin.username ?? admin.email}`);
    return { ok: true };
  });

/** Current maintenance-mode state (any admin). */
export const adminMaintenanceStatus = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdminId();
  return getSiteSettings();
});

/** Takes the public site down or brings it back (super admin only). */
export const adminSetMaintenance = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { enabled: boolean; message?: string })
  .handler(async ({ data }) => {
    const superId = await requireSuperAdminId();
    await setMaintenance(data.enabled, superId, data.message ?? "");
    await logActivity(superId, "maintenance", data.enabled ? "Website taken down" : "Website restored");
    return { ok: true };
  });
