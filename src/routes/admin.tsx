import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ManagementLayout, ManagementStats } from "@/components/site/ManagementLayout";
import { Button } from "@/components/ui/button";
import { formatIstLong, timeAgo } from "@/lib/util";
import { getCurrentAdmin, adminLogout, adminSessionState } from "@/lib/api/authFns";
import {
  adminDashboard as adminDashboardFn,
  adminMaintenanceStatus,
  adminSetMaintenance,
} from "@/lib/api/noticesFns";
import { categoryLabel } from "@/lib/notices";

export const Route = createFileRoute("/admin")({
  staticData: { sitemap: false },
  loader: async () => {
    const admin = await getCurrentAdmin();
    const data = admin ? await adminDashboardFn() : null;
    const maintenance = admin ? await adminMaintenanceStatus() : null;
    const sessionState = admin ? "active" : (await adminSessionState()).state;
    return { admin, data, maintenance, sessionState };
  },
  head: () => ({ meta: [{ title: "Admin dashboard — Legal Notice Board" }, { name: "robots", content: "noindex" }] }),
  component: AdminDashboard,
});

function MaintenanceToggle({ enabled }: { enabled: boolean }) {
  const [busy, setBusy] = useState(false);
  async function toggle() {
    setBusy(true);
    try {
      await adminSetMaintenance({ data: { enabled: !enabled } });
      toast.success(enabled ? "Website is back online." : "Website taken down.");
      window.location.reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not change the website status.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Button variant={enabled ? "default" : "outline"} disabled={busy} onClick={toggle}>
      {busy ? "Working…" : enabled ? "Bring website back" : "Take website down"}
    </Button>
  );
}

function AdminDashboard() {
  const { admin, data, maintenance, sessionState } = Route.useLoaderData();

  if (!admin) {
    return (
      <ManagementLayout showFooter={false} showPublicNav={false}>
        <h1 className="font-serif text-4xl font-semibold">Administration console</h1>
        {sessionState === "paused" && (
          <p className="mt-4 border border-destructive/30 bg-destructive/5 p-3 text-sm">
            Your admin access has been paused by the registry administrator. Please contact them if
            you think this is a mistake.
          </p>
        )}
        {sessionState === "revoked" && (
          <p className="mt-4 border border-destructive/30 bg-destructive/5 p-3 text-sm">
            Your admin access has been revoked by the registry administrator. Please contact them if
            you think this is a mistake.
          </p>
        )}
        <p className="mt-4 text-sm text-muted-foreground">
          Administrator access is separate from a public account.
        </p>
        <Button asChild className="mt-6">
          <Link to="/admin/login">Admin sign-in</Link>
        </Button>
      </ManagementLayout>
    );
  }

  if (!data) {
    return (
      <ManagementLayout showFooter={false} showPublicNav={false}>
        <p className="p-6 text-sm text-muted-foreground">Loading the registry record…</p>
      </ManagementLayout>
    );
  }

  const t = data.totals;
  return (
    <ManagementLayout showFooter={false} showPublicNav={false}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="smallcaps text-xs text-primary">Registry administration</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold">Dashboard</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Signed in as {admin.displayName}. The publication record, at a glance.
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild>
            <Link to="/admin/approvals">Review pending notices ({t.pendingReview})</Link>
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              await adminLogout();
              window.location.href = "/admin/login";
            }}
          >
            Log out
          </Button>
        </div>
      </div>

      {t.approved > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-primary/30 bg-primary/5 p-4">
          <div>
            <p className="text-sm">
              {t.approved} approved notice{t.approved === 1 ? "" : "s"} waiting to be added to the
              registry.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Last notice published {timeAgo(data.lastPublishedAt)}.
            </p>
          </div>
          <Button asChild>
            <Link to="/admin/approved">Review approved notices</Link>
          </Button>
        </div>
      )}

      {admin.role === "super" && maintenance && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-border bg-card p-4">
          <div>
            <p className="text-sm font-medium">
              Website status: {maintenance.maintenance ? "taken down" : "live"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {maintenance.maintenance
                ? "Visitors currently see: “We’ll be with you soon.”"
                : "Temporarily take the public website down if needed."}
            </p>
          </div>
          <MaintenanceToggle enabled={maintenance.maintenance} />
        </div>
      )}

      <ManagementStats
        items={[
          { label: "Total notices", value: t.notices },
          { label: "Awaiting payment", value: t.pendingPayment },
          { label: "Awaiting review", value: t.pendingReview },
          { label: "Approved · awaiting registry", value: t.approved },
          { label: "Published", value: t.published },
          { label: "Revision requested", value: t.revisionRequested },
          { label: "Rejected", value: t.rejected },
          { label: "Registered users", value: t.users },
          { label: "Avg. submission → publication", value: `${data.avgSubmissionToPublicationHours} h` },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="border border-border bg-card p-5">
          <h2 className="font-serif text-xl font-semibold">Payments collected</h2>
          <p className="mt-5 font-serif text-3xl">₹{data.payments.revenue}</p>
          <p className="text-xs text-muted-foreground">
            {data.payments.successful} successful of {data.payments.attempts} attempts ·{" "}
            {data.payments.successRate}% success · {data.payments.failed} failed
          </p>
          <dl className="mt-4 space-y-1 border-t border-border pt-3 text-sm">
            {data.payments.byGateway.map((g) => (
              <div key={g.key} className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">{g.label}</dt>
                <dd className="font-mono">
                  ₹{g.revenue} · {g.successful}/{g.attempts}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="border border-border bg-card p-5">
          <h2 className="font-serif text-xl font-semibold">Record integrity</h2>
          <dl className="mt-5 space-y-4 text-sm">
            {Object.entries(data.byKind).map(([kind, count]) => (
              <div key={kind} className="flex justify-between">
                <dt className="capitalize">{kind} notices</dt>
                <dd className="font-mono">{count}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-xs text-muted-foreground">
            Published originals are never overwritten.
          </p>
        </section>
        <section className="border border-border bg-card p-5">
          <h2 className="font-serif text-xl font-semibold">Top publishers</h2>
          <dl className="mt-5 divide-y divide-border">
            {data.topPublishers.map((p) => (
              <div key={p.name} className="flex justify-between py-2 text-sm">
                <dt className="truncate">{p.name}</dt>
                <dd className="font-mono">{p.count}</dd>
              </div>
            ))}
            {data.topPublishers.length === 0 && (
              <p className="text-sm text-muted-foreground">No notices yet.</p>
            )}
          </dl>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="border border-border bg-card p-5">
          <h2 className="font-serif text-xl font-semibold">Publication trend · last 12 weeks</h2>
          <div className="mt-5 flex h-32 items-end gap-1">
            {data.publicationTrend.map((w) => {
              const max = Math.max(1, ...data.publicationTrend.map((x) => x.count));
              return (
                <div key={w.weekStart} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full bg-primary"
                    style={{ height: `${(w.count / max) * 100}%`, minHeight: w.count ? 4 : 2 }}
                    title={`${w.weekStart}: ${w.count}`}
                  />
                  <span className="text-[10px] text-muted-foreground">
                    {w.weekStart.slice(5, 10)}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
        <section className="border border-border bg-card p-5">
          <h2 className="font-serif text-xl font-semibold">Upcoming objection deadlines</h2>
          {data.upcomingObjections.length === 0 && (
            <p className="mt-4 text-sm text-muted-foreground">No open objection windows.</p>
          )}
          {data.upcomingObjections.map((o) => (
            <p key={o.id} className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
              <a href={`/filings/${o.id}`} className="font-mono text-primary underline">
                {o.reference}
              </a>
              <span>{formatIstLong(new Date(o.ends))}</span>
            </p>
          ))}
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {(
          [
            ["category", data.byCategory],
            ["state", data.byState],
          ] as const
        ).map(([label, entries]) => (
          <section key={label} className="border border-border bg-card p-5">
            <h2 className="font-serif text-xl font-semibold">By {label}</h2>
            <dl className="mt-4 divide-y divide-border">
              {Object.entries(entries).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <dt>
                    {label === "category" ? categoryLabel(k) : k}
                  </dt>
                  <dd className="font-mono">{v}</dd>
                </div>
              ))}
              {Object.keys(entries).length === 0 && (
                <p className="text-sm text-muted-foreground">Nothing yet.</p>
              )}
            </dl>
          </section>
        ))}
      </div>
    </ManagementLayout>
  );
}
