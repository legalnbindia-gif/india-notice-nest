import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { ManagementLayout, ManagementStats } from "@/components/site/ManagementLayout";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { getCurrentUser, logoutUser } from "@/lib/api/authFns";
import {
  confirmPayment,
  confirmPaymentByOrder,
  createLinkedNotice,
  deleteNotice,
  myNotices,
  myPayments,
  startPayment,
  type NoticePublic,
  type PaymentProvider,
} from "@/lib/api/noticesFns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatIstDateTime, formatIstLong, liveNoticeAmount } from "@/lib/util";
import { openCashfreeCheckout } from "@/lib/cashfree-checkout";

type PaymentRow = {
  id: string;
  noticeId: string;
  amount: number;
  status: string;
  gateway: string;
  orderId: string;
  transactionId: string | null;
  createdAt: string;
};

export const Route = createFileRoute("/profile")({
  validateSearch: (s: Record<string, unknown>): { tab?: string; verify?: string } => ({
    ...(typeof s["tab"] === "string" ? { tab: s["tab"] } : {}),
    ...(typeof s["verify"] === "string" && s["verify"] ? { verify: s["verify"] } : {}),
  }),
  staticData: { sitemap: false },
  loader: async () => {
    const user = await getCurrentUser();
    if (!user) return { user: null, notices: [] as NoticePublic[], payments: [] as PaymentRow[] };
    const [notices, payments] = await Promise.all([myNotices(), myPayments()]);
    return { user, notices, payments };
  },
  head: () => ({
    meta: [
      { title: "My profile — Legal Notice Board" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProfilePage,
});

const STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  pending_payment: "Awaiting payment",
  pending_review: "Awaiting review",
  approved: "Approved",
  published: "Published",
  revision_requested: "Revision requested",
  rejected: "Rejected",
};

function ProfilePage() {
  const { user, notices, payments } = Route.useLoaderData();
  const { tab, verify } = Route.useSearch();
  const navigate = useNavigate();
  const [action, setAction] = useState<{ notice: NoticePublic; kind: "Correction" | "Retraction" } | null>(
    null,
  );
  const [text, setText] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [payBusy, setPayBusy] = useState(false);
  const [txPage, setTxPage] = useState(1);
  const [ntPage, setNtPage] = useState(1);
  const [txStatus, setTxStatus] = useState("all");
  const [txSort, setTxSort] = useState("newest");
  const [txQuery, setTxQuery] = useState("");
  const [ntStatus, setNtStatus] = useState("all");
  const [ntSort, setNtSort] = useState("newest");
  const [ntQuery, setNtQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<NoticePublic | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const autoVerified = useRef(false);

  // Returning from Cashfree checkout (?verify=<orderId>): confirm the payment
  // automatically instead of making the user press a button.
  useEffect(() => {
    if (!verify || !user || autoVerified.current) return;
    autoVerified.current = true;
    confirmPaymentByOrder({ data: { orderId: verify } })
      .then(() => toast.success("Payment confirmed. The notice has entered the approval queue."))
      .catch((e) => toast.error(e instanceof Error ? e.message : "Could not confirm the payment."))
      .finally(() => window.location.replace("/profile"));
  }, [verify, user]);

  if (!user) {
    return (
      <ManagementLayout showAdvancedSearch={false}>
        <h1 className="font-serif text-4xl font-semibold">My profile</h1>
        <p className="mt-4 max-w-xl text-sm text-muted-foreground">
          Log in to see your notices, payments and review progress. Accounts without published
          notices stay completely private.
        </p>
        <div className="mt-6 flex gap-3">
          <Button asChild>
            <Link to="/login" search={{ redirect: "/profile" }}>
              Log in
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/signup" search={{ redirect: "/profile" }}>
              Create an account
            </Link>
          </Button>
        </div>
      </ManagementLayout>
    );
  }

  const publishedCount = notices.filter((n) => n.status === "published").length;
  const pending = notices.filter((n) => n.status === "pending_review").length;
  const approved = notices.filter((n) => n.status === "approved").length;
  const drafts = notices.filter((n) => n.status === "draft").length;
  const awaitingPayment = notices.filter((n) => n.status === "pending_payment").length;
  const paidTotal = payments
    .filter((p) => p.status === "success")
    .reduce((s, p) => s + p.amount, 0);

  // A Cashfree payment that was started but not yet confirmed, keyed by notice.
  const pendingGatewayPayments = new Map(
    payments
      .filter((p) => p.status === "pending" && p.gateway !== "simulated")
      .map((p) => [p.noticeId, p]),
  );

  // Only payments that were actually made or are being processed are listed.
  const activePayments = payments.filter((p) => p.status !== "failed");

  const txNeedle = txQuery.trim().toLowerCase();
  const paymentList = activePayments
    .filter((p) => txStatus === "all" || p.status === txStatus)
    .filter(
      (p) =>
        !txNeedle ||
        p.orderId.toLowerCase().includes(txNeedle) ||
        p.noticeId.toLowerCase().includes(txNeedle),
    )
    .sort((a, b) =>
      txSort === "oldest"
        ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

  const TX_PER_PAGE = 8;
  const txPageCount = Math.max(1, Math.ceil(paymentList.length / TX_PER_PAGE));
  const txPageSafe = Math.min(txPage, txPageCount);
  const txRows = paymentList.slice((txPageSafe - 1) * TX_PER_PAGE, txPageSafe * TX_PER_PAGE);

  const ntNeedle = ntQuery.trim().toLowerCase();
  const noticeList = notices
    .filter((n) => ntStatus === "all" || n.status === ntStatus)
    .filter(
      (n) =>
        !ntNeedle ||
        n.reference.toLowerCase().includes(ntNeedle) ||
        n.title.toLowerCase().includes(ntNeedle),
    )
    .sort((a, b) => {
      if (ntSort === "title-asc") return a.title.localeCompare(b.title);
      if (ntSort === "title-desc") return b.title.localeCompare(a.title);
      if (ntSort === "oldest")
        return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
      return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
    });

  const NT_PER_PAGE = 8;
  const ntPageCount = Math.max(1, Math.ceil(noticeList.length / NT_PER_PAGE));
  const ntPageSafe = Math.min(ntPage, ntPageCount);
  const ntRows = noticeList.slice((ntPageSafe - 1) * NT_PER_PAGE, ntPageSafe * NT_PER_PAGE);

  async function removeNotice() {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    try {
      await deleteNotice({ data: { noticeId: deleteTarget.id } });
      toast.success("Notice deleted.");
      window.location.reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete the notice.");
    } finally {
      setDeleteBusy(false);
    }
  }

  function deleteButton(notice: NoticePublic, className = "") {
    return (
      <Button
        variant="outline"
        size="sm"
        className={`hover:border-destructive hover:bg-destructive hover:text-destructive-foreground ${className}`}
        onClick={() => setDeleteTarget(notice)}
      >
        Delete
      </Button>
    );
  }

  function open(notice: NoticePublic, kind: "Correction" | "Retraction") {
    setAction({ notice, kind });
    setText(kind === "Correction" ? notice.body : "");
    setConsent(false);
  }

  async function submitLinked(e: React.FormEvent) {
    e.preventDefault();
    if (!action || !consent) return;
    setBusy(true);
    try {
      const res = await createLinkedNotice({
        data: {
          previousNoticeId: action.notice.id,
          kind: action.kind,
          title: `${action.kind} of notice ${action.notice.reference} — ${action.notice.title}`.slice(
            0,
            150,
          ),
          body: text,
        },
      });
      setAction(null);
      toast.success(`New linked notice ${res.reference} submitted. Pay its fee to enter review.`);
      await navigate({ to: "/profile" });
      window.location.reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to submit.");
    } finally {
      setBusy(false);
    }
  }

  async function pay(noticeId: string, provider: PaymentProvider) {
    if (payBusy) return;
    setPayBusy(true);
    try {
      const order = await startPayment({ data: { noticeId, provider } });
      if (provider !== "stub") {
        if (order.paymentSessionId) {
          await openCashfreeCheckout(
            order.paymentSessionId,
            provider === "cashfree_prod" ? "production" : "sandbox",
          );
        } else {
          toast.error("Cashfree keys are not configured for this environment.");
        }
        return;
      }
      await confirmPayment({ data: { paymentId: order.paymentId, simulate: true } });
      toast.success("Stub payment recorded. The notice has entered the approval queue.");
      window.location.reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Payment could not be completed.");
    } finally {
      setPayBusy(false);
    }
  }

  async function verifyPending(paymentId: string) {
    if (payBusy) return;
    setPayBusy(true);
    try {
      await confirmPayment({ data: { paymentId, simulate: false } });
      toast.success("Payment verified. The notice has entered the approval queue.");
      window.location.reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not verify the payment.");
    } finally {
      setPayBusy(false);
    }
  }

  return (
    <ManagementLayout showAdvancedSearch={false}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="smallcaps text-xs text-primary">My account</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold">{user.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{user.email}</p>
        </div>
        <div className="flex gap-3">
          <Button asChild>
            <Link to="/post-a-notice">Post a notice · from ₹100</Link>
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              await logoutUser();
              navigate({ to: "/" });
            }}
          >
            Log out
          </Button>
        </div>
      </div>
      <p className="mt-5 max-w-3xl text-xs leading-relaxed text-muted-foreground">
        This is your own account view — transactions are private. You have {publishedCount}{" "}
        published{" "}
        {publishedCount === 1 ? "notice" : "notices"}
        {publishedCount === 0
          ? ", so your public profile is hidden and your email is never shown to anyone."
          : "; your email is shown as the contact on those notices, as you consented when submitting them."}
      </p>
      <ManagementStats
        items={[
          { label: "Published notices", value: publishedCount },
          { label: "Drafts", value: drafts },
          { label: "Approved · awaiting registry", value: approved },
          { label: "Awaiting payment", value: awaitingPayment },
          { label: "Awaiting review", value: pending },
          { label: "Paid", value: `₹${paidTotal}` },
        ]}
      />
      <nav
        aria-label="Profile sections"
        className="flex gap-6 border-b border-border pb-3 text-sm"
      >
        <Link
          to="/profile"
          search={{ tab: "notices" }}
          className={tab !== "transactions" ? "font-semibold text-primary" : ""}
        >
          My notices ({notices.length})
        </Link>
        <Link
          to="/profile"
          search={{ tab: "transactions" }}
          className={tab === "transactions" ? "font-semibold text-primary" : ""}
        >
          Transactions ({activePayments.length})
        </Link>
      </nav>

      {tab === "transactions" ? (
        <section className="mt-6">
          <h2 className="font-serif text-2xl font-semibold">Previous transactions</h2>
          <p className="mt-2 text-xs text-muted-foreground">
            Payments you made or that are still processing. Cashfree test and live payments are
            labelled.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Input
              value={txQuery}
              onChange={(e) => setTxQuery(e.target.value)}
              placeholder="Search order or notice ID"
              aria-label="Search transactions"
              className="w-full sm:w-64"
            />
            <Select value={txStatus} onValueChange={setTxStatus}>
              <SelectTrigger className="w-44" aria-label="Filter transactions by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="pending">Processing</SelectItem>
                <SelectItem value="success">Paid</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
              </SelectContent>
            </Select>
            <Select value={txSort} onValueChange={setTxSort}>
              <SelectTrigger className="w-44" aria-label="Sort transactions">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest first</SelectItem>
                <SelectItem value="oldest">Oldest first</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="mt-5 divide-y divide-border border border-border">
            {paymentList.length === 0 && (
              <p className="p-6 text-sm text-muted-foreground">No payments match these filters.</p>
            )}
            {txRows.map((t) => (
              <article
                key={t.id}
                className="grid gap-3 bg-card p-5 sm:grid-cols-[minmax(0,1fr)_auto]"
              >
                <div>
                  <h3 className="font-mono text-sm">{t.orderId}</h3>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {new Date(t.createdAt).toLocaleString("en-IN", {
                      timeZone: "Asia/Kolkata",
                    })}{" "}
                    ·{" "}
                    {t.gateway === "cashfree_prod"
                      ? "Cashfree (live)"
                      : t.gateway === "cashfree_test"
                        ? "Cashfree (test)"
                        : "Simulated payment"}
                  </p>
                  <Link
                    to="/filings/$noticeId"
                    params={{ noticeId: t.noticeId }}
                    className="mt-2 inline-block font-mono text-xs text-primary underline"
                  >
                    {t.noticeId}
                  </Link>
                </div>
                <div>
                  <p className="font-serif text-xl">₹{t.amount}</p>
                  <p className="mt-2 text-sm capitalize">{t.status}</p>
                </div>
              </article>
            ))}
          </div>
          {paymentList.length > TX_PER_PAGE && (
            <Pagination className="mt-6">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    aria-disabled={txPageSafe === 1}
                    className={txPageSafe === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    onClick={(e) => {
                      e.preventDefault();
                      setTxPage(Math.max(1, txPageSafe - 1));
                    }}
                  />
                </PaginationItem>
                <PaginationItem>
                  <span className="px-3 text-sm text-muted-foreground">
                    Page {txPageSafe} of {txPageCount}
                  </span>
                </PaginationItem>
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    aria-disabled={txPageSafe === txPageCount}
                    className={
                      txPageSafe === txPageCount ? "pointer-events-none opacity-50" : "cursor-pointer"
                    }
                    onClick={(e) => {
                      e.preventDefault();
                      setTxPage(Math.min(txPageCount, txPageSafe + 1));
                    }}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </section>
      ) : (
        <section className="mt-6">
          <h2 className="font-serif text-2xl font-semibold">My notices</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Once published, a notice cannot be edited or deleted. Use the three-dot menu to publish
            a linked correction or retraction.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Input
              value={ntQuery}
              onChange={(e) => setNtQuery(e.target.value)}
              placeholder="Search reference or title"
              aria-label="Search notices"
              className="w-full sm:w-64"
            />
            <Select value={ntStatus} onValueChange={setNtStatus}>
              <SelectTrigger className="w-44" aria-label="Filter notices by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {Object.entries(STATUS_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={ntSort} onValueChange={setNtSort}>
              <SelectTrigger className="w-44" aria-label="Sort notices">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest first</SelectItem>
                <SelectItem value="oldest">Oldest first</SelectItem>
                <SelectItem value="title-asc">Title A–Z</SelectItem>
                <SelectItem value="title-desc">Title Z–A</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {notices.length === 0 && (
            <div className="mt-5 border border-border p-6">
              <p className="text-sm text-muted-foreground">No notices yet.</p>
              <Button asChild className="mt-4">
                <Link to="/post-a-notice">Post your first notice</Link>
              </Button>
            </div>
          )}

          {notices.length > 0 && noticeList.length === 0 && (
            <p className="mt-5 border border-border p-6 text-sm text-muted-foreground">
              No notices match these filters.
            </p>
          )}
          {noticeList.length > 0 && (
            <div className="mt-5 hidden overflow-x-auto border border-border md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-secondary/60 text-[11px] uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2 font-medium">Reference</th>
                    <th className="px-3 py-2 font-medium">Notice</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                    <th className="px-3 py-2 font-medium">Fee</th>
                    <th className="px-3 py-2 font-medium">Updated</th>
                    <th className="px-4 py-2 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {ntRows.map((n) => {
                    const pendingPayment = pendingGatewayPayments.get(n.id);
                    return (
                      <tr key={n.id} className="bg-card align-top">
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs">
                          <Link
                            to="/filings/$noticeId"
                            params={{ noticeId: n.id }}
                            className="text-primary underline"
                          >
                            {n.reference}
                          </Link>
                        </td>
                        <td className="max-w-md px-3 py-3">
                          <p className="break-words font-serif text-base font-semibold leading-snug">{n.title}</p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            {n.kind} · Submitted{" "}
                            {new Date(n.submittedAt).toLocaleDateString("en-IN", {
                              timeZone: "Asia/Kolkata",
                            })}
                            {n.publishedAt &&
                              ` · Published ${formatIstLong(new Date(n.publishedAt))}`}
                          </p>
                          {n.previousNoticeId && (
                            <p className="mt-1 text-[11px]">
                              Previous:{" "}
                              <Link
                                to="/filings/$noticeId"
                                params={{ noticeId: n.previousNoticeId }}
                                className="font-mono text-primary underline"
                              >
                                {n.previousNoticeId}
                              </Link>
                            </p>
                          )}
                          {n.reason && <p className="mt-1 text-xs">Review feedback: {n.reason}</p>}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-xs">
                          <span className="border border-border bg-secondary px-2 py-1">
                            {STATUS_LABELS[n.status] ?? n.status}
                          </span>
                          {n.status === "approved" && (
                            <span className="mt-1 block text-[11px] text-muted-foreground">
                              Soon in the registry
                            </span>
                          )}
                          {n.translationsError && (
                            <span className="mt-1 block text-[11px] text-muted-foreground">
                              Translation pending
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-xs">₹{n.amount}</td>
                        <td className="whitespace-nowrap px-3 py-3 text-xs text-muted-foreground">
                          {formatIstDateTime(new Date(n.updatedAt))}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {n.status === "published" && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`Actions for ${n.reference}`}
                                >
                                  <MoreHorizontal className="h-5 w-5" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onSelect={() => open(n, "Correction")}>
                                  Edit with a new notice
                                </DropdownMenuItem>
                                <DropdownMenuItem onSelect={() => open(n, "Retraction")}>
                                  Retract with a new notice
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                          {n.status === "pending_payment" && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="border-seal bg-seal text-seal-foreground hover:bg-seal/90 hover:text-seal-foreground"
                                >
                                  Pay
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onSelect={() => pay(n.id, "cashfree_test")}
                                >
                                  Pay ₹{n.amount} · Cashfree (test)
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onSelect={() => pay(n.id, "cashfree_prod")}
                                >
                                  Pay ₹{liveNoticeAmount(Boolean(n.imageUrl))} · Cashfree (live)
                                </DropdownMenuItem>
                                <DropdownMenuItem onSelect={() => pay(n.id, "stub")}>
                                  Stub payment
                                </DropdownMenuItem>
                                {pendingPayment && (
                                  <DropdownMenuItem
                                    onSelect={() => verifyPending(pendingPayment.id)}
                                  >
                                    I have paid — verify
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                          {n.status === "draft" && (
                            <div className="flex flex-col items-end gap-1">
                              <Button asChild variant="outline" size="sm" className="hover:bg-accent">
                                <Link to="/post-a-notice" search={{ draft: n.id }}>
                                  Edit draft
                                </Link>
                              </Button>
                              {deleteButton(n)}
                            </div>
                          )}
                          {n.status === "revision_requested" && (
                            <Button asChild variant="outline" size="sm" className="hover:bg-accent">
                              <Link to="/post-a-notice" search={{ draft: n.id }}>
                                Edit &amp; resubmit
                              </Link>
                            </Button>
                          )}
                          {n.status === "pending_payment" && (
                            <div className="flex flex-col items-end gap-1">
                              <Button asChild variant="outline" size="sm" className="hover:bg-accent">
                                <Link to="/post-a-notice" search={{ draft: n.id }}>
                                  Edit
                                </Link>
                              </Button>
                              {deleteButton(n)}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div
            className={`mt-5 divide-y divide-border border border-border md:hidden ${
              ntRows.length === 0 ? "hidden" : ""
            }`}
          >
            {ntRows.map((n) => (              <article key={n.id} className="bg-card p-5">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                  <div>
                    <Link
                      to="/filings/$noticeId"
                      params={{ noticeId: n.id }}
                      className="font-mono text-xs text-primary underline"
                    >
                      {n.reference}
                    </Link>
                    <h3 className="mt-2 break-words font-serif text-xl font-semibold">{n.title}</h3>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Submitted{" "}
                      {new Date(n.submittedAt).toLocaleDateString("en-IN", {
                        timeZone: "Asia/Kolkata",
                      })}{" "}
                      · {n.kind}
                      {n.publishedAt &&
                        ` · Published ${formatIstLong(new Date(n.publishedAt))}`}
                      {` · Updated ${formatIstDateTime(new Date(n.updatedAt))}`}
                    </p>
                  </div>
                  {n.status === "published" && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Actions for ${n.reference}`}
                            >
                              <MoreHorizontal className="h-5 w-5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onSelect={() => open(n, "Correction")}>
                              Edit with a new notice
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => open(n, "Retraction")}>
                              Retract with a new notice
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TooltipTrigger>
                      <TooltipContent>Notice actions</TooltipContent>
                    </Tooltip>
                  )}
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                  <span className="border border-border bg-secondary px-2 py-1">
                    {STATUS_LABELS[n.status] ?? n.status}
                  </span>
                  {n.status === "approved" && (
                    <span className="border border-border px-2 py-1 text-muted-foreground">
                      Soon to be added to the registry
                    </span>
                  )}
                  <span className="border border-border px-2 py-1">Fee: ₹{n.amount}</span>
                  {n.translationsError && (
                    <span className="border border-border px-2 py-1 text-muted-foreground">
                      Translation pending
                    </span>
                  )}
                </div>
                {n.previousNoticeId && (
                  <p className="mt-3 text-sm">
                    Previous notice:{" "}
                    <Link
                      to="/filings/$noticeId"
                      params={{ noticeId: n.previousNoticeId }}
                      className="font-mono text-primary underline"
                    >
                      {n.previousNoticeId}
                    </Link>
                  </p>
                )}
                {n.reason && <p className="mt-3 text-sm">Review feedback: {n.reason}</p>}
                {n.status === "draft" && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Button asChild variant="outline" size="sm" className="hover:bg-accent">
                      <Link to="/post-a-notice" search={{ draft: n.id }}>
                        Edit draft
                      </Link>
                    </Button>
                    {deleteButton(n)}
                  </div>
                )}
                {n.status === "revision_requested" && (
                  <Button asChild variant="outline" size="sm" className="mt-4">
                    <Link to="/post-a-notice" search={{ draft: n.id }}>
                      Edit &amp; resubmit
                    </Link>
                  </Button>
                )}
                {n.status === "pending_payment" && (
                  <div className="mt-4 flex flex-col items-start gap-2">
                    <Button
                      variant="outline"
                      disabled={busy || payBusy}
                      onClick={() => pay(n.id, "cashfree_test")}
                    >
                      Pay ₹{n.amount} · Cashfree (test)
                    </Button>
                    <Button
                      variant="outline"
                      disabled={busy || payBusy}
                      onClick={() => pay(n.id, "cashfree_prod")}
                    >
                      Pay ₹{liveNoticeAmount(Boolean(n.imageUrl))} · Cashfree (live)
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busy || payBusy}
                      onClick={() => pay(n.id, "stub")}
                    >
                      Stub payment — confirm and mark as paid
                    </Button>
                    {pendingGatewayPayments.get(n.id) && (
                      <div className="grid gap-1">
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={busy || payBusy}
                          onClick={() => {
                            const pendingPayment = pendingGatewayPayments.get(n.id);
                            if (pendingPayment) void verifyPending(pendingPayment.id);
                          }}
                        >
                          I have paid — verify payment
                        </Button>
                        <p className="text-xs text-muted-foreground">
                          Paid but not showing? Email hello@legalnoticeboard.com with your
                          reference {n.reference}.
                        </p>
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                      <Button asChild variant="outline" size="sm" className="hover:bg-accent">
                        <Link to="/post-a-notice" search={{ draft: n.id }}>
                          Edit notice
                        </Link>
                      </Button>
                      {deleteButton(n)}
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
          {noticeList.length > NT_PER_PAGE && (
            <Pagination className="mt-6">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    aria-disabled={ntPageSafe === 1}
                    className={ntPageSafe === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    onClick={(e) => {
                      e.preventDefault();
                      setNtPage(Math.max(1, ntPageSafe - 1));
                    }}
                  />
                </PaginationItem>
                <PaginationItem>
                  <span className="px-3 text-sm text-muted-foreground">
                    Page {ntPageSafe} of {ntPageCount}
                  </span>
                </PaginationItem>
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    aria-disabled={ntPageSafe === ntPageCount}
                    className={
                      ntPageSafe === ntPageCount ? "pointer-events-none opacity-50" : "cursor-pointer"
                    }
                    onClick={(e) => {
                      e.preventDefault();
                      setNtPage(Math.min(ntPageCount, ntPageSafe + 1));
                    }}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </section>
      )}

      <Dialog
        open={Boolean(action)}
        onOpenChange={(v) => {
          if (!v) setAction(null);
        }}
      >
        <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto">
          <DialogTitle>
            {action?.kind === "Correction"
              ? "Edit by publishing a new notice"
              : "Publish a retraction notice"}
          </DialogTitle>
          <DialogDescription>
            The original notice is preserved. This creates a separate ₹100 notice for approval; no
            money is taken here.
          </DialogDescription>
          {action && (
            <form onSubmit={submitLinked} className="space-y-4">
              <p className="text-sm">
                Previous notice:{" "}
                <a
                  href={`/filings/${action.notice.id}`}
                  className="font-mono text-primary underline"
                >
                  {action.notice.id}
                </a>
              </p>
              <div>
                <Label htmlFor="linked-text">
                  {action.kind === "Correction"
                    ? "Corrected notice text"
                    : "Retraction reason and notice text"}
                </Label>
                <Textarea
                  id="linked-text"
                  rows={7}
                  minLength={20}
                  maxLength={5000}
                  required
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="mt-2"
                />
              </div>
              <label className="flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  required
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1"
                />
                <span>
                  I understand this new notice cannot be edited once published. My account email
                  will be visible as the contact for it.
                </span>
              </label>
              <Button type="submit" disabled={!consent || busy}>
                {busy ? "Submitting…" : "Submit linked notice for review"}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogTitle>Delete this notice?</DialogTitle>
          <DialogDescription>
            {deleteTarget
              ? `“${deleteTarget.title}” (${deleteTarget.reference}) and any payment attempts for it will be permanently removed. This cannot be undone.`
              : ""}
          </DialogDescription>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" disabled={deleteBusy} onClick={removeNotice}>
              {deleteBusy ? "Deleting…" : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </ManagementLayout>
  );
}
