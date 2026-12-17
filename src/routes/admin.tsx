import { createFileRoute, Link } from "@tanstack/react-router";
import { ManagementLayout, ManagementStats } from "@/components/site/ManagementLayout";
import { useManagement } from "@/components/site/ManagementProvider";
import { dashboardMetrics, objectionCutoff } from "@/lib/management-demo";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/admin")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Admin dashboard — Legal Notice Board" },
      {
        name: "description",
        content: "Moderation, publication and payment overview for the registry preview.",
      },
      { property: "og:title", content: "Admin dashboard — Legal Notice Board" },
      { property: "og:description", content: "Registry management preview." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminDashboard,
});
function AdminDashboard() {
  const { state } = useManagement();
  const m = dashboardMetrics(state);
  const counts = (field: "category" | "state") =>
    Array.from(new Set(state.notices.map((n) => n[field]))).map((label) => ({
      label,
      count: state.notices.filter((n) => n[field] === label).length,
    }));
  return (
    <ManagementLayout>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="smallcaps text-xs text-primary">Registry administration</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold">Dashboard</h1>
          <p className="mt-2 text-sm text-muted-foreground">The publication record, at a glance.</p>
        </div>
        <Button asChild>
          <Link to="/admin/approvals">Review pending notices ({m.pending})</Link>
        </Button>
      </div>
      <ManagementStats
        items={[
          { label: "Total notices", value: m.total },
          { label: "Awaiting review", value: m.pending },
          { label: "Published", value: m.published },
          { label: "Revision requested", value: m.revisions },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="border border-border bg-card p-5">
          <h2 className="font-serif text-xl font-semibold">Payments · demo only</h2>
          <p className="mt-5 font-serif text-3xl">₹{m.revenue}</p>
          <p className="text-xs text-muted-foreground">
            Successful fictional transactions · not actual revenue
          </p>
          <p className="mt-4 text-sm">{m.unpaid} notices awaiting payment</p>
          <p className="mt-2 text-sm">
            {state.transactions.filter((t) => t.status === "Successful").length} successful
            transactions
          </p>
        </section>
        <section className="border border-border bg-card p-5">
          <h2 className="font-serif text-xl font-semibold">Notice sources</h2>
          {(["user", "newspaper"] as const).map((source) => (
            <div key={source} className="mt-5">
              <p className="flex justify-between text-sm">
                <span>{source === "user" ? "User submitted" : "Newspaper sourced"}</span>
                <strong>{state.notices.filter((n) => n.source === source).length}</strong>
              </p>
              <div className="mt-2 h-2 bg-secondary">
                <div
                  className="h-full bg-primary"
                  style={{
                    width: `${(state.notices.filter((n) => n.source === source).length / Math.max(1, m.total)) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </section>
        <section className="border border-border bg-card p-5">
          <h2 className="font-serif text-xl font-semibold">Record integrity</h2>
          <dl className="mt-5 space-y-4 text-sm">
            {(["Correction", "Retraction", "Original"] as const).map((kind) => (
              <div key={kind} className="flex justify-between">
                <dt>{kind} notices</dt>
                <dd>{state.notices.filter((n) => n.kind === kind).length}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-xs text-muted-foreground">
            Published originals are never overwritten.
          </p>
        </section>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {(["category", "state"] as const).map((field) => (
          <section key={field} className="border border-border bg-card p-5">
            <h2 className="font-serif text-xl font-semibold">By {field}</h2>
            <dl className="mt-4 divide-y divide-border">
              {counts(field).map((c) => (
                <div key={c.label} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <dt>{c.label}</dt>
                  <dd className="font-mono">{c.count}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="border border-border p-5">
          <h2 className="font-serif text-xl font-semibold">Objection &amp; claims deadlines</h2>
          <p className="mt-2 text-xs text-muted-foreground">
            Publication date + specified days · IST calendar dates
          </p>
          {state.notices
            .filter((n) => n.status === "Published" && n.objectionDays > 0)
            .map((n) => (
              <p key={n.id} className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
                <Link
                  to="/filings/$noticeId"
                  params={{ noticeId: n.id }}
                  className="font-mono text-primary underline"
                >
                  {n.id}
                </Link>
                <span>{objectionCutoff(n.date, n.objectionDays)}</span>
              </p>
            ))}
        </section>
        <section className="border border-border p-5">
          <h2 className="font-serif text-xl font-semibold">Recent activity</h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            {state.activity.slice(0, 6).map((a, i) => (
              <li key={`${i}-${a}`} className="break-words">
                {a}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </ManagementLayout>
  );
}
