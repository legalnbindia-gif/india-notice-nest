import { createFileRoute, Link, redirect, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ManagementLayout } from "@/components/site/ManagementLayout";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { getCurrentAdmin } from "@/lib/api/authFns";
import {
  adminReconcilePayments,
  adminSendPaymentReminders,
  adminTransactions,
} from "@/lib/api/noticesFns";
import { formatIstDateTime } from "@/lib/util";

const STATUS_STYLES: Record<string, string> = {
  success: "border-seal bg-seal/10 text-seal",
  pending: "border-border bg-secondary text-foreground",
  failed: "border-destructive/40 bg-destructive/10 text-destructive",
  refund_pending: "border-border bg-secondary text-muted-foreground",
  refunded: "border-border bg-secondary text-muted-foreground",
};

const GATEWAY_LABELS: Record<string, string> = {
  cashfree_prod: "Cashfree (live)",
  cashfree_test: "Cashfree (test)",
  simulated: "Simulated",
};

export const Route = createFileRoute("/admin_/transactions")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { page?: number } =>
    typeof s["page"] === "number" && s["page"] > 1 ? { page: s["page"] } : {},
  loaderDeps: ({ search }) => ({ page: search.page ?? 1 }),
  loader: async ({ deps }) => {
    const admin = await getCurrentAdmin();
    if (!admin) throw redirect({ to: "/admin/login" });
    return adminTransactions({ data: { page: deps.page } });
  },
  head: () => ({
    meta: [
      { title: "Transactions — Legal Notice Board" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TransactionsPage,
});

function TransactionsPage() {
  const data = Route.useLoaderData();
  const navigate = Route.useNavigate();
  const router = useRouter();
  const [reconciling, setReconciling] = useState(false);
  const [reminding, setReminding] = useState(false);

  async function remind() {
    setReminding(true);
    try {
      const result = await adminSendPaymentReminders();
      toast.success(`Reminders sent: ${result.sent} of ${result.checked} unpaid payment(s).`);
      await router.invalidate();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send reminders.");
    } finally {
      setReminding(false);
    }
  }

  async function reconcile() {
    setReconciling(true);
    try {
      const result = await adminReconcilePayments();
      toast.success(
        `Checked ${result.checked} pending payment(s): ${result.paid} confirmed, ${result.failed} failed, ${result.pending} still pending.`,
      );
      await router.invalidate();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Reconciliation failed.");
    } finally {
      setReconciling(false);
    }
  }

  if (!data) return null;

  const goToPage = (page: number) =>
    navigate({ search: page > 1 ? { page } : {}, replace: true });

  return (
    <ManagementLayout showFooter={false} showPublicNav={false}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-semibold">Transactions</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {data.total} payment{data.total === 1 ? "" : "s"} across test, live and simulated
            gateways.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={remind} disabled={reminding}>
            {reminding ? "Sending…" : "Send payment reminders"}
          </Button>
          <Button variant="outline" onClick={reconcile} disabled={reconciling}>
            {reconciling ? "Reconciling…" : "Reconcile pending payments"}
          </Button>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-secondary/60 text-[11px] uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-medium">Date</th>
              <th className="px-3 py-2 font-medium">Order</th>
              <th className="px-3 py-2 font-medium">Notice</th>
              <th className="px-3 py-2 font-medium">User</th>
              <th className="px-3 py-2 font-medium">Gateway</th>
              <th className="px-3 py-2 font-medium">Amount</th>
              <th className="px-4 py-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.rows.map((t) => (
              <tr key={t.id} className="bg-card align-top">
                <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                  {formatIstDateTime(new Date(t.createdAt))}
                </td>
                <td className="px-3 py-3">
                  <p className="font-mono text-xs">{t.orderId}</p>
                  {t.transactionId && (
                    <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                      txn {t.transactionId}
                    </p>
                  )}
                  {t.refundId && (
                    <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                      refund {t.refundId}
                    </p>
                  )}
                </td>
                <td className="px-3 py-3 font-mono text-xs">
                  <Link
                    to="/filings/$noticeId"
                    params={{ noticeId: t.noticeId }}
                    className="text-primary underline-offset-2 hover:underline"
                  >
                    {t.noticeReference}
                  </Link>
                </td>
                <td className="px-3 py-3 text-xs text-muted-foreground">{t.userEmail}</td>
                <td className="whitespace-nowrap px-3 py-3 text-xs">
                  {GATEWAY_LABELS[t.gateway] ?? t.gateway}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-xs">₹{t.amount}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-block border px-2 py-0.5 text-[11px] capitalize ${
                      STATUS_STYLES[t.status] ?? "border-border"
                    }`}
                  >
                    {t.status}
                  </span>
                </td>
              </tr>
            ))}
            {data.rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-muted-foreground">
                  No transactions recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {data.pageCount > 1 && (
        <Pagination className="mt-6">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                aria-disabled={data.page === 1}
                className={data.page === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                onClick={(e) => {
                  e.preventDefault();
                  goToPage(Math.max(1, data.page - 1));
                }}
              />
            </PaginationItem>
            <PaginationItem>
              <span className="px-3 text-sm text-muted-foreground">
                Page {data.page} of {data.pageCount}
              </span>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                href="#"
                aria-disabled={data.page === data.pageCount}
                className={
                  data.page === data.pageCount ? "pointer-events-none opacity-50" : "cursor-pointer"
                }
                onClick={(e) => {
                  e.preventDefault();
                  goToPage(Math.min(data.pageCount, data.page + 1));
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </ManagementLayout>
  );
}
