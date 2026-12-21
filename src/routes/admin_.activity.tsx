import { createFileRoute, redirect } from "@tanstack/react-router";
import { ManagementLayout } from "@/components/site/ManagementLayout";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { getCurrentAdmin } from "@/lib/api/authFns";
import { adminActivity } from "@/lib/api/noticesFns";
import { formatIstDateTime } from "@/lib/util";

export const Route = createFileRoute("/admin_/activity")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { page?: number } =>
    typeof s["page"] === "number" && s["page"] > 1 ? { page: s["page"] } : {},
  loaderDeps: ({ search }) => ({ page: search.page ?? 1 }),
  loader: async ({ deps }) => {
    const admin = await getCurrentAdmin();
    if (!admin) throw redirect({ to: "/admin/login" });
    return adminActivity({ data: { page: deps.page } });
  },
  head: () => ({
    meta: [
      { title: "Activity log — Legal Notice Board" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ActivityPage,
});

function ActivityPage() {
  const data = Route.useLoaderData();
  const navigate = Route.useNavigate();
  if (!data) return null;

  const goToPage = (page: number) =>
    navigate({ search: page > 1 ? { page } : {}, replace: true });

  return (
    <ManagementLayout showFooter={false} showPublicNav={false}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-semibold">Activity log</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {data.total} recorded action{data.total === 1 ? "" : "s"} · the log keeps the latest
            500 entries and prunes to the last 100 once full.
          </p>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-secondary/60 text-[11px] uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-medium">When</th>
              <th className="px-3 py-2 font-medium">Action</th>
              <th className="px-3 py-2 font-medium">Detail</th>
              <th className="px-4 py-2 font-medium">Actor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.rows.map((a) => (
              <tr key={a.id} className="bg-card align-top">
                <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                  {formatIstDateTime(new Date(a.at))}
                </td>
                <td className="whitespace-nowrap px-3 py-3 font-medium capitalize">
                  {a.action.replace(/_/g, " ")}
                </td>
                <td className="px-3 py-3 text-muted-foreground">{a.detail}</td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">
                  {a.actor === "env-admin" ? "superadmin" : a.actor}
                </td>
              </tr>
            ))}
            {data.rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-sm text-muted-foreground">
                  No activity recorded yet.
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
                  data.page === data.pageCount
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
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
