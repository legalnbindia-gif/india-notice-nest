import { createFileRoute, redirect } from "@tanstack/react-router";
import { ManagementLayout, ManagementStats } from "@/components/site/ManagementLayout";
import { getCurrentAdmin } from "@/lib/api/authFns";
import { adminInsights } from "@/lib/api/noticesFns";

export const Route = createFileRoute("/admin_/insights")({
  staticData: { sitemap: false },
  loader: async () => {
    const admin = await getCurrentAdmin();
    if (!admin) throw redirect({ to: "/admin/login" });
    return adminInsights();
  },
  head: () => ({
    meta: [
      { title: "Insights — Legal Notice Board" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: InsightsPage,
});

function InsightsPage() {
  const { visitors, users, notices } = Route.useLoaderData();

  const todayVisitors = visitors.daily[0]?.uniqueVisitors ?? 0;
  const todayViews = visitors.daily[0]?.pageViews ?? 0;
  const last14 = [...visitors.daily.slice(0, 14)].reverse();
  const usersByDay = new Map(users.daily.map((d) => [d.day, d.count]));
  const noticesByDay = new Map(notices.daily.map((d) => [d.day, d.count]));

  return (
    <ManagementLayout showFooter={false} showPublicNav={false}>
      <div>
        <h1 className="font-serif text-4xl font-semibold">Insights</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Traffic, accounts and notices at a glance.
        </p>
      </div>

      <ManagementStats
        items={[
          { label: "Unique visitors today", value: todayVisitors },
          { label: "Unique visitors (30 days)", value: visitors.uniqueVisitors },
          { label: "Page views (30 days)", value: visitors.pageViews },
          { label: "Page views today", value: todayViews },
          { label: "Registered users", value: users.total },
          { label: "New users (7 days)", value: users.last7 },
          { label: "New users (30 days)", value: users.last30 },
          { label: "Total notices", value: notices.total },
          { label: "Notices (7 days)", value: notices.last7 },
          { label: "Published notices", value: notices.published },
          { label: "Awaiting review", value: notices.awaitingReview },
        ]}
      />

      {!visitors.configured && (
        <p className="mt-6 border border-border p-4 text-sm text-muted-foreground">
          Visitor analytics need Upstash Redis. Set <code>UPSTASH_REDIS_REST_URL</code> and{" "}
          <code>UPSTASH_REDIS_REST_TOKEN</code> to start collecting them. Account and notice
          statistics above still work without it.
        </p>
      )}

      <section className="mt-6 border border-border bg-card p-5">
        <h2 className="font-serif text-xl font-semibold">Last 14 days</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-[11px] uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="py-2 pr-4 font-medium">Date</th>
                <th className="px-3 py-2 font-medium">Visitors</th>
                <th className="px-3 py-2 font-medium">Page views</th>
                <th className="px-3 py-2 font-medium">New accounts</th>
                <th className="px-3 py-2 font-medium">New notices</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {last14.map((d) => (
                <tr key={d.day}>
                  <td className="py-2 pr-4 font-mono text-xs">{d.day}</td>
                  <td className="px-3 py-2">{d.uniqueVisitors}</td>
                  <td className="px-3 py-2">{d.pageViews}</td>
                  <td className="px-3 py-2">{usersByDay.get(d.day) ?? 0}</td>
                  <td className="px-3 py-2">{noticesByDay.get(d.day) ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </ManagementLayout>
  );
}
