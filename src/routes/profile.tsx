import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { ManagementLayout, ManagementStats } from "@/components/site/ManagementLayout";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Label } from "@/components/ui/label";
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
  createLinkedNotice,
  myNotices,
  myPayments,
  startPayment,
  type NoticePublic,
  type PaymentProvider,
} from "@/lib/api/noticesFns";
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
  validateSearch: (s: Record<string, unknown>): { tab?: string } =>
    typeof s["tab"] === "string" ? { tab: s["tab"] } : {},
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
  pending_payment: "Awaiting payment",
  pending_review: "Awaiting review",
  approved: "Approved",
  published: "Published",
  revision_requested: "Revision requested",
  rejected: "Rejected",
};

function ProfilePage() {
  const { user, notices, payments } = Route.useLoaderData();
  const { tab } = Route.useSearch();
  const navigate = useNavigate();
  const [action, setAction] = useState<{ notice: NoticePublic; kind: "Correction" | "Retraction" } | null>(
    null,
  );
  const [text, setText] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);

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
          { label: "Approved · awaiting registry", value: approved },
          { label: "Awaiting payment", value: awaitingPayment },
          { label: "Awaiting review", value: pending },
          { label: "Paid (test mode)", value: `₹${paidTotal}` },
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
          Transactions ({payments.length})
        </Link>
      </nav>

      {tab === "transactions" ? (
        <section className="mt-6">
          <h2 className="font-serif text-2xl font-semibold">Previous transactions</h2>
          <p className="mt-2 text-xs text-muted-foreground">
            Every payment attempt is recorded. Test mode only — no real money moves.
          </p>
          <div className="mt-5 divide-y divide-border border border-border">
            {payments.length === 0 && (
              <p className="p-6 text-sm text-muted-foreground">No payments yet.</p>
            )}
            {payments.map((t) => (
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
        </section>
      ) : (
        <section className="mt-6">
          <h2 className="font-serif text-2xl font-semibold">My notices</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Once published, a notice cannot be edited or deleted. Use the three-dot menu to publish
            a linked correction or retraction.
          </p>
          <div className="mt-5 divide-y divide-border border border-border">
            {notices.length === 0 && (
              <div className="p-6">
                <p className="text-sm text-muted-foreground">No notices yet.</p>
                <Button asChild className="mt-4">
                  <Link to="/post-a-notice">Post your first notice</Link>
                </Button>
              </div>
            )}
            {notices.map((n) => (
              <article key={n.id} className="bg-card p-5">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                  <div>
                    <Link
                      to="/filings/$noticeId"
                      params={{ noticeId: n.id }}
                      className="font-mono text-xs text-primary underline"
                    >
                      {n.reference}
                    </Link>
                    <h3 className="mt-2 font-serif text-xl font-semibold">{n.title}</h3>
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
                  <span className="border border-border px-2 py-1">Payment: ₹{n.amount}</span>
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
                {n.status === "pending_payment" && (
                  <div className="mt-4 flex flex-col items-start gap-2">
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() => pay(n.id, "cashfree_test")}
                    >
                      Pay ₹{n.amount} · Cashfree (test)
                    </Button>
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() => pay(n.id, "cashfree_prod")}
                    >
                      Pay ₹{liveNoticeAmount(Boolean(n.imageUrl))} · Cashfree (live)
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => pay(n.id, "stub")}
                    >
                      Stub payment — confirm and mark as paid
                    </Button>
                    {pendingGatewayPayments.get(n.id) && (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={busy}
                        onClick={async () => {
                          const pendingPayment = pendingGatewayPayments.get(n.id);
                          if (!pendingPayment) return;
                          try {
                            await confirmPayment({
                              data: { paymentId: pendingPayment.id, simulate: false },
                            });
                            toast.success(
                              "Payment verified. The notice has entered the approval queue.",
                            );
                            window.location.reload();
                          } catch (e) {
                            toast.error(
                              e instanceof Error ? e.message : "Could not verify the payment.",
                            );
                          }
                        }}
                      >
                        I have paid — verify payment
                      </Button>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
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
    </ManagementLayout>
  );
}
