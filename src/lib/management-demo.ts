import { makeDemoNotice, noticeDisplay } from "./registry-demo";
import { NOTICE_FEE } from "./util";

export type FilingStatus = "Pending review" | "Published" | "Revision requested" | "Rejected";
export type Filing = {
  id: string;
  title: string;
  text: string;
  owner: string;
  publisher: string;
  category: string;
  state: string;
  source: "user" | "newspaper";
  status: FilingStatus;
  payment: "Paid" | "Pending" | "Not required";
  date: string;
  objectionDays: number;
  kind: "Original" | "Correction" | "Retraction";
  previousId?: string;
  reason?: string;
};
export type Transaction = {
  id: string;
  noticeId: string;
  date: string;
  amount: number;
  status: "Successful" | "Failed" | "Pending";
  owner: string;
};
export type ManagementState = {
  notices: Filing[];
  transactions: Transaction[];
  activity: string[];
};
export const DEMO_OWNER = "priya-sundaram";
export function initialManagementState(): ManagementState {
  const notices: Filing[] = Array.from({ length: 8 }, (_, i) => {
    const n = makeDemoNotice(i);
    const copy = noticeDisplay(n, "en");
    return {
      id: n.id,
      title: copy.title,
      text: copy.text,
      owner: i < 5 ? DEMO_OWNER : n.publisher.id,
      publisher: i < 5 ? "Adv. Priya Sundaram" : n.publisher.name,
      category: n.category,
      state: n.state,
      source: i < 5 ? "user" : n.source,
      status: i < 2 ? "Published" : i === 4 ? "Revision requested" : "Pending review",
      payment: i === 3 ? "Pending" : n.source === "newspaper" && i >= 5 ? "Not required" : "Paid",
      date: `2026-12-${String(12 + (i % 4)).padStart(2, "0")}`,
      objectionDays: i % 3 === 0 ? 14 : 0,
      kind: "Original",
    };
  });
  return {
    notices,
    transactions: notices
      .filter((n) => n.source === "user")
      .map((n, i) => ({
        id: `DEMO-TXN-${1001 + i}`,
        noticeId: n.id,
        date: n.date,
        amount: NOTICE_FEE,
        status: n.payment === "Paid" ? "Successful" : "Pending",
        owner: n.owner,
      })),
    activity: ["Preview opened · fictional records loaded"],
  };
}
export function createLinkedNotice(
  state: ManagementState,
  oldId: string,
  kind: "Correction" | "Retraction",
  text: string,
  owner: string,
  today: string,
): ManagementState {
  const old = state.notices.find((n) => n.id === oldId);
  if (!old || old.owner !== owner || old.status !== "Published")
    throw new Error("Only your published notices can be corrected or retracted.");
  if (text.trim().length < 20) throw new Error("Please provide at least 20 characters.");
  if (state.notices.some((n) => n.previousId === oldId && n.status === "Pending review"))
    throw new Error("A linked notice is already awaiting review.");
  const id = `LNB-2026-${String(Math.max(4900, ...state.notices.map((n) => Number(n.id.slice(-6)))) + 1).padStart(6, "0")}`;
  const notice: Filing = {
    ...old,
    id,
    title: `${kind} of ${old.id}`,
    text: text.trim(),
    date: today,
    status: "Pending review",
    payment: "Pending",
    kind,
    previousId: old.id,
    objectionDays: 0,
  };
  return {
    ...state,
    notices: [notice, ...state.notices],
    transactions: [
      {
        id: `DEMO-TXN-${id.slice(-6)}`,
        noticeId: id,
        date: today,
        amount: NOTICE_FEE,
        status: "Pending",
        owner,
      },
      ...state.transactions,
    ],
    activity: [`${kind} submitted · ${id}`, ...state.activity],
  };
}
export function moderateNotice(
  state: ManagementState,
  id: string,
  status: "Published" | "Revision requested" | "Rejected",
  reason: string,
  today: string,
): ManagementState {
  const notice = state.notices.find((n) => n.id === id);
  if (!notice || notice.status !== "Pending review")
    throw new Error("This notice is not awaiting review.");
  if (status === "Published" && notice.payment === "Pending")
    throw new Error("Payment is pending.");
  if (status !== "Published" && reason.trim().length < 5)
    throw new Error("Enter a reason for the publisher.");
  return {
    ...state,
    notices: state.notices.map((n) =>
      n.id === id
        ? { ...n, status, reason: reason.trim(), date: status === "Published" ? today : n.date }
        : n,
    ),
    activity: [`${status} · ${id}${reason ? ` · ${reason.trim()}` : ""}`, ...state.activity],
  };
}
export function recordDemoPayment(
  state: ManagementState,
  id: string,
  owner: string,
): ManagementState {
  const n = state.notices.find((n) => n.id === id);
  if (!n || n.owner !== owner || n.payment !== "Pending")
    throw new Error("No pending payment for this notice.");
  return {
    ...state,
    notices: state.notices.map((n) => (n.id === id ? { ...n, payment: "Paid" } : n)),
    transactions: state.transactions.map((t) =>
      t.noticeId === id && t.status === "Pending" ? { ...t, status: "Successful" } : t,
    ),
    activity: [`Demo payment recorded · ${id}`, ...state.activity],
  };
}
export function objectionCutoff(date: string, days: number): string | null {
  if (!Number.isInteger(days) || days <= 0) return null;
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export function dashboardMetrics(state: ManagementState) {
  return {
    total: state.notices.length,
    pending: state.notices.filter((n) => n.status === "Pending review").length,
    published: state.notices.filter((n) => n.status === "Published").length,
    revisions: state.notices.filter((n) => n.status === "Revision requested").length,
    revenue: state.transactions
      .filter((t) => t.status === "Successful")
      .reduce((sum, t) => sum + t.amount, 0),
    unpaid: state.notices.filter((n) => n.payment === "Pending").length,
  };
}
