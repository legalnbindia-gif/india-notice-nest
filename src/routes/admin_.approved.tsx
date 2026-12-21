import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ManagementLayout } from "@/components/site/ManagementLayout";
import { Button } from "@/components/ui/button";
import { getCurrentAdmin } from "@/lib/api/authFns";
import {
  adminApprovedNotices,
  adminDecide,
  adminPublishAllApproved,
  adminUnapprove,
} from "@/lib/api/noticesFns";
import { formatIstDateTime, timeAgo } from "@/lib/util";

export const Route = createFileRoute("/admin_/approved")({
  staticData: { sitemap: false },
  loader: async () => {
    const admin = await getCurrentAdmin();
    if (!admin) throw redirect({ to: "/admin/login" });
    return adminApprovedNotices();
  },
  head: () => ({
    meta: [
      { title: "Approved notices — Legal Notice Board" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ApprovedPage,
});

function ApprovedPage() {
  const { rows, lastPublishedAt } = Route.useLoaderData();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  async function publishOne(id: string) {
    setBusyId(id);
    try {
      await adminDecide({ data: { noticeId: id, decision: "publish", reason: "" } });
      toast.success("Notice added to the registry.");
      window.location.reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to publish the notice.");
    } finally {
      setBusyId(null);
    }
  }

  async function publishAll() {
    setBulkBusy(true);
    try {
      const res = await adminPublishAllApproved();
      toast.success(`${res.published} notice${res.published === 1 ? "" : "s"} added to the registry.`);
      window.location.reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to publish the approved notices.");
    } finally {
      setBulkBusy(false);
    }
  }

  async function unapprove(id: string) {
    if (!window.confirm("Send this notice back to the approval queue?")) return;
    setBusyId(id);
    try {
      await adminUnapprove({ data: { noticeId: id } });
      toast.success("Notice sent back for review.");
      window.location.reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to unapprove the notice.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <ManagementLayout showFooter={false} showPublicNav={false}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-semibold">Approved notices</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {rows.length} notice{rows.length === 1 ? "" : "s"} waiting to be added to the registry ·
            last publication {timeAgo(lastPublishedAt)}.
          </p>
        </div>
        {rows.length > 0 && (
          <Button disabled={bulkBusy} onClick={publishAll}>
            {bulkBusy ? "Publishing…" : `Add all ${rows.length} to the registry`}
          </Button>
        )}
      </div>

      <div className="mt-6 overflow-x-auto border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-secondary/60 text-[11px] uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-medium">Reference</th>
              <th className="px-3 py-2 font-medium">Notice</th>
              <th className="px-3 py-2 font-medium">Fee</th>
              <th className="px-3 py-2 font-medium">Paid</th>
              <th className="px-3 py-2 font-medium">Approved by</th>
              <th className="px-4 py-2 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((n) => (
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
                  <p className="break-words font-serif text-base font-semibold leading-snug">
                    {n.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {n.city}, {n.state} · Updated {formatIstDateTime(new Date(n.updatedAt))}
                  </p>
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-xs">₹{n.amount}</td>
                <td className="whitespace-nowrap px-3 py-3 text-xs">
                  {n.paidAmount != null ? `₹${n.paidAmount}` : "Not paid"}
                </td>
                <td className="px-3 py-3 text-xs text-muted-foreground">
                  {n.reviewedByEmail ?? "—"}
                  {n.reviewedAt && (
                    <span className="mt-0.5 block">
                      {formatIstDateTime(new Date(n.reviewedAt))}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex flex-wrap justify-end gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      className="hover:bg-accent"
                      disabled={busyId !== null || bulkBusy}
                      onClick={() => publishOne(n.id)}
                    >
                      {busyId === n.id ? "Publishing…" : "Publish"}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={busyId !== null || bulkBusy}
                      onClick={() => unapprove(n.id)}
                    >
                      Unapprove
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-muted-foreground">
                  Nothing waiting to be published.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </ManagementLayout>
  );
}
