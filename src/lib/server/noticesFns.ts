import { createServerFn } from "@tanstack/react-start";
import { randomUUID } from "node:crypto";
import { requireUserId, requireAdminId } from "./guards";
import { currentSessionId } from "./auth";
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
  updateNotice,
  updatePayment,
  type NoticeFilter,
} from "./store";
import { NOTICE_FEE, objectionEndDate, referenceGenerate } from "./util";
import { translateNoticeBody } from "./translate";
import { cashfreeConfigured, createCashfreeOrder, verifyCashfreeOrder } from "./cashfree";
import type { NoticeDoc, NoticeStatus } from "./dbTypes";

export type SubmitNoticeInput = {
  category: string;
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
  imageUrl: string | null;
  kind?: "Original" | "Correction" | "Retraction";
  previousNoticeId?: string;
};

export type NoticePublic = {
  id: string;
  reference: string;
  category: string;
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
  imageUrl: string | null;
  status: NoticeStatus;
  kind: string;
  previousNoticeId: string | null;
  reason: string | null;
  submittedAt: string;
  publishedAt: string | null;
  objectionEndDate: string | null;
  amount: number;
  translations: Record<string, string>;
  translationsError: string | null;
};

export function toPublic(n: NoticeDoc, isOwnerOrAdmin: boolean): NoticePublic {
  return {
    id: n._id,
    reference: n.reference,
    category: n.category,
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
    imageUrl: n.imageUrl,
    status: n.status,
    kind: n.kind,
    previousNoticeId: n.previousNoticeId,
    reason: n.reason,
    submittedAt: n.submittedAt.toISOString(),
    publishedAt: n.publishedAt ? n.publishedAt.toISOString() : null,
    objectionEndDate: n.objectionEndDate ? n.objectionEndDate.toISOString() : null,
    amount: n.amount,
    translations: n.translations,
    translationsError: n.translationsError,
  };
}

export const submitNotice = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as SubmitNoticeInput)
  .handler(async ({ data }) => {
    const userId = requireUserId();
    const store = await getStore();
    const user = await store.users.findOne({ _id: userId });
    if (!user) throw new Error("Please log in again.");

    const objectionDays = Number(data.objectionDays);
    const reference = referenceGenerate();
    const notice = await insertNotice({
      reference,
      ownerUserId: userId,
      category: data.category,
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
      publicAddress: data.publicAddress,
      imageUrl: data.imageUrl ?? null,
      status: "pending_payment",
      kind: data.kind ?? "Original",
      previousNoticeId: data.previousNoticeId ?? null,
      reason: null,
      amount: NOTICE_FEE,
    } as never);

    await logActivity(userId, "notice_submitted", `${reference} · ${data.title}`);
    return { id: notice._id, reference };
  });

export const startPayment = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { noticeId: string })
  .handler(async ({ data }) => {
    const userId = requireUserId();
    const notice = await findNotice(data.noticeId);
    if (!notice || notice.ownerUserId !== userId) throw new Error("Notice not found.");
    if (notice.status !== "pending_payment") throw new Error("This notice is not awaiting payment.");

    const store = await getStore();
    const user = await store.users.findOne({ _id: userId });
    if (!user) throw new Error("Please log in again.");

    const orderId = `order_${randomUUID().replace(/-/g, "").slice(0, 20)}`;
    const payment = await insertPayment({
      noticeId: notice._id,
      userId,
      amount: notice.amount,
      status: "pending",
      gateway: cashfreeConfigured() ? "cashfree" : "simulated",
      orderId,
      transactionId: null,
    });

    const order = await createCashfreeOrder({
      orderId,
      amount: notice.amount,
      customerEmail: user.email,
      customerName: user.name,
      noticeReference: notice.reference,
    });

    return {
      paymentId: payment._id,
      orderId,
      mode: order.mode,
      paymentSessionId: order.paymentSessionId,
      amount: notice.amount,
    };
  });

export const confirmPayment = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { paymentId: string; simulate: boolean })
  .handler(async ({ data }) => {
    const userId = requireUserId();
    const payment = await findPayment(data.paymentId);
    if (!payment || payment.userId !== userId) throw new Error("Payment not found.");
    if (payment.status === "success") return { ok: true };

    let transactionId: string | null = null;
    if (!data.simulate && cashfreeConfigured()) {
      const result = await verifyCashfreeOrder(payment.orderId);
      if (!result.paid) {
        await updatePayment(payment._id, { status: "failed" });
        throw new Error("The payment was not completed. Please try again.");
      }
      transactionId = result.transactionId;
    } else {
      transactionId = `sim_${randomUUID().slice(0, 12)}`;
    }

    await updatePayment(payment._id, { status: "success", transactionId });
    await updateNotice(payment.noticeId, { status: "pending_review" });

    // Best-effort translation after payment; never blocks the flow.
    const notice = await findNotice(payment.noticeId);
    if (notice) {
      const t = await translateNoticeBody(notice.body);
      await updateNotice(notice._id, {
        translations: t.translations,
        translationsError: t.error,
      });
    }

    await logActivity(userId, "payment_success", `${payment.orderId} · ₹${payment.amount}`);
    return { ok: true };
  });

export const myNotices = createServerFn({ method: "GET" }).handler(async () => {
  const userId = requireUserId();
  const notices = await listNoticesByOwner(userId);
  return notices.map((n) => toPublic(n, true));
});

export const myPayments = createServerFn({ method: "GET" }).handler(async () => {
  const userId = requireUserId();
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
    const userId = requireUserId();
    const prev = await findNotice(data.previousNoticeId);
    if (!prev || prev.ownerUserId !== userId) throw new Error("Original notice not found.");
    if (prev.status !== "published") throw new Error("Only published notices can be corrected or retracted.");

    const reference = referenceGenerate();
    const notice = await insertNotice({
      reference,
      ownerUserId: userId,
      category: prev.category,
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
      status: "pending_payment",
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
    const viewerUserId = currentSessionId("user");
    const viewerAdminId = currentSessionId("admin");
    const notices = await listPublishedByOwner(data.userId);
    const isSelf = viewerUserId === data.userId;
    const isAdmin = Boolean(viewerAdminId);

    // Privacy rule: a publisher with zero published notices does not exist publicly.
    if (notices.length === 0 && !isSelf && !isAdmin) return null;

    const store = await getStore();
    const owner = await store.users.findOne({ _id: data.userId });
    if (!owner) return null;

    return {
      userId: owner._id,
      name: owner.name,
      // Email is only exposed when the user has at least one published notice —
      // they consented at submission time that their login email is the public contact.
      email: notices.length > 0 ? owner.email : null,
      publishedNotices: notices.map((n) => toPublic(n, isSelf || isAdmin)),
      isSelf,
    };
  });

export const getNoticeByReference = createServerFn({ method: "GET" })
  .validator((d: unknown) => d as { reference: string })
  .handler(async ({ data }) => {
    const viewerUserId = currentSessionId("user");
    const isAdmin = Boolean(currentSessionId("admin"));
    const n = await findNoticeByReference(data.reference);
    if (!n) return null;
    if (n.status !== "published" && n.ownerUserId !== viewerUserId && !isAdmin) return null;
    return toPublic(n, n.ownerUserId === viewerUserId || isAdmin);
  });

export const getNoticeById = createServerFn({ method: "GET" })
  .validator((d: unknown) => d as { id: string })
  .handler(async ({ data }) => {
    const viewerUserId = currentSessionId("user");
    const isAdmin = Boolean(currentSessionId("admin"));
    const n = await findNotice(data.id);
    if (!n) return null;
    if (n.status !== "published" && n.ownerUserId !== viewerUserId && !isAdmin) return null;
    return toPublic(n, n.ownerUserId === viewerUserId || isAdmin);
  });

export const listPublicNotices = createServerFn({ method: "GET" })
  .validator(
    (d: unknown) =>
      d as {
        category?: string;
        state?: string;
        search?: string;
        from?: string;
        to?: string;
      },
  )
  .handler(async ({ data }) => {
    const published = await listPublishedNotices();
    let rows = published;
    if (data.category) rows = rows.filter((n) => n.category === data.category);
    if (data.state) rows = rows.filter((n) => n.state === data.state);
    if (data.search) {
      const q = data.search.toLowerCase();
      rows = rows.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.body.toLowerCase().includes(q) ||
          n.publisherName.toLowerCase().includes(q),
      );
    }
    if (data.from) {
      const from = new Date(data.from);
      rows = rows.filter((n) => n.publishedAt && n.publishedAt >= from);
    }
    if (data.to) {
      const to = new Date(data.to);
      to.setHours(23, 59, 59, 999);
      rows = rows.filter((n) => n.publishedAt && n.publishedAt <= to);
    }
    return rows.map((n) => toPublic(n, false));
  });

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
    return notices.map((n) => toPublic(n, true));
  });

export const adminDecide = createServerFn({ method: "POST" })
  .validator(
    (d: unknown) =>
      d as { noticeId: string; decision: "publish" | "revision" | "reject"; reason: string },
  )
  .handler(async ({ data }) => {
    const adminId = await requireAdminId();
    const notice = await findNotice(data.noticeId);
    if (!notice) throw new Error("Notice not found.");

    if (data.decision === "publish") {
      if (notice.status !== "pending_review") {
        throw new Error("Only paid, submitted notices can be published.");
      }
      const now = new Date();
      await updateNotice(notice._id, {
        status: "published",
        publishedAt: now,
        objectionEndDate: objectionEndDate(now, notice.objectionDays),
        reason: null,
      });
      await logActivity(adminId, "notice_published", `${notice.reference} published`);
      return { status: "published" as const };
    }

    if (!data.reason.trim()) {
      throw new Error("A reason is required to request a revision or reject a notice.");
    }
    const status: NoticeStatus =
      data.decision === "revision" ? "revision_requested" : "rejected";
    await updateNotice(notice._id, { status, reason: data.reason.trim() });
    await logActivity(adminId, `notice_${status}`, `${notice.reference} · ${data.reason.slice(0, 80)}`);
    return { status };
  });

export const adminDashboard = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdminId();
  const store = await getStore();
  const all = await store.notices.find({}).toArray();
  const payments = await store.payments.find({}).toArray();
  const activity = await listActivity(30);

  const users = await store.users.find({}).toArray();
  const byStatus: Record<string, number> = {};
  for (const n of all) byStatus[n.status] = (byStatus[n.status] ?? 0) + 1;

  const successful = payments.filter((p) => p.status === "success");
  const revenue = successful.reduce((s, p) => s + p.amount, 0);
  const successRate = payments.length ? Math.round((successful.length / payments.length) * 100) : 0;

  const byCategory: Record<string, number> = {};
  const byState: Record<string, number> = {};
  const byKind: Record<string, number> = {};
  const byPublisher: Record<string, number> = {};
  for (const n of all) {
    byCategory[n.category] = (byCategory[n.category] ?? 0) + 1;
    byState[n.state] = (byState[n.state] ?? 0) + 1;
    byKind[n.kind] = (byKind[n.kind] ?? 0) + 1;
    byPublisher[n.publisherName] = (byPublisher[n.publisherName] ?? 0) + 1;
  }

  const now = Date.now();
  const twelveWeeks: { weekStart: string; count: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const start = new Date(now - i * 7 * 24 * 60 * 60 * 1000);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
    const count = all.filter((n) => n.publishedAt && n.publishedAt >= start && n.publishedAt < end).length;
    twelveWeeks.push({ weekStart: start.toISOString().slice(0, 10), count });
  }

  const publishedWithObjection = all.filter(
    (n) => n.status === "published" && n.objectionEndDate,
  );
  const upcomingObjections = publishedWithObjection
    .filter((n) => n.objectionEndDate! >= new Date())
    .sort((a, b) => a.objectionEndDate!.getTime() - b.objectionEndDate!.getTime())
    .slice(0, 8)
    .map((n) => ({
      id: n._id,
      reference: n.reference,
      ends: n.objectionEndDate!.toISOString(),
    }));

  const submittedToPublished = all
    .filter((n) => n.publishedAt)
    .map((n) => n.publishedAt!.getTime() - n.submittedAt.getTime());
  const avgHours = submittedToPublished.length
    ? Math.round(
        submittedToPublished.reduce((s, ms) => s + ms, 0) /
          submittedToPublished.length /
          (1000 * 60 * 60),
      )
    : 0;

  const topPublishers = Object.entries(byPublisher)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({ name, count }));

  return {
    totals: {
      notices: all.length,
      pendingReview: byStatus["pending_review"] ?? 0,
      pendingPayment: byStatus["pending_payment"] ?? 0,
      published: byStatus["published"] ?? 0,
      revisionRequested: byStatus["revision_requested"] ?? 0,
      rejected: byStatus["rejected"] ?? 0,
      users: users.length,
    },
    payments: {
      revenue,
      attempts: payments.length,
      successful: successful.length,
      failed: payments.filter((p) => p.status === "failed").length,
      successRate,
    },
    byCategory,
    byState,
    byKind,
    publicationTrend: twelveWeeks,
    upcomingObjections,
    avgSubmissionToPublicationHours: avgHours,
    topPublishers,
    activity: activity.map((a) => ({
      id: a._id,
      actor: a.actor,
      action: a.action,
      detail: a.detail,
      at: a.at.toISOString(),
    })),
  };
});

export type AdminDashboardData = Awaited<ReturnType<typeof adminDashboard>>;
export type AdminQueueData = Awaited<ReturnType<typeof adminQueue>>;
