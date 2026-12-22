import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { ManagementLayout } from "@/components/site/ManagementLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { getCurrentAdmin } from "@/lib/api/authFns";
import { adminUserDetail, adminUsers } from "@/lib/api/noticesFns";
import { formatIstDateTime } from "@/lib/util";

const STATUS_STYLES: Record<string, string> = {
  published: "border-seal bg-seal/10 text-seal",
  approved: "border-border bg-secondary text-foreground",
  pending_review: "border-border bg-secondary text-foreground",
  pending_payment: "border-border bg-secondary text-muted-foreground",
  draft: "border-border bg-secondary text-muted-foreground",
  revision_requested: "border-destructive/40 bg-destructive/10 text-destructive",
  rejected: "border-destructive/40 bg-destructive/10 text-destructive",
};

export const Route = createFileRoute("/admin_/users")({
  staticData: { sitemap: false },
  validateSearch: (
    s: Record<string, unknown>,
  ): { page?: number; q?: string; user?: string } => ({
    ...(typeof s["page"] === "number" && s["page"] > 1 ? { page: s["page"] } : {}),
    ...(typeof s["q"] === "string" && s["q"] ? { q: s["q"] } : {}),
    ...(typeof s["user"] === "string" && s["user"] ? { user: s["user"] } : {}),
  }),
  loaderDeps: ({ search }) => ({
    page: search.page ?? 1,
    q: search.q ?? "",
    user: search.user,
  }),
  loader: async ({ deps }) => {
    const admin = await getCurrentAdmin();
    if (!admin) throw redirect({ to: "/admin/login" });
    const [data, detail] = await Promise.all([
      adminUsers({ data: { page: deps.page, search: deps.q } }),
      deps.user ? adminUserDetail({ data: { id: deps.user } }) : Promise.resolve(null),
    ]);
    return { data, detail };
  },
  head: () => ({
    meta: [
      { title: "Users — Legal Notice Board" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: UsersPage,
});

function UsersPage() {
  const { data, detail } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [query, setQuery] = useState(search.q ?? "");

  const go = (next: {
    page?: number | undefined;
    q?: string | undefined;
    user?: string | undefined;
  }) =>
    navigate({
      search: {
        ...(next.page && next.page > 1 ? { page: next.page } : {}),
        ...(next.q ? { q: next.q } : {}),
        ...(next.user ? { user: next.user } : {}),
      },
      replace: true,
    });

  return (
    <ManagementLayout showFooter={false} showPublicNav={false}>
      <h1 className="font-serif text-4xl font-semibold">Users</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {data.total.toLocaleString("en-IN")} registered user{data.total === 1 ? "" : "s"}. Open a
        user to see every notice they own, including drafts.
      </p>

      <form
        className="mt-4 flex max-w-md gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          go({ q: query.trim() || undefined });
        }}
      >
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by email or name"
          aria-label="Search users"
        />
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>

      <div className="mt-6 overflow-x-auto border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-secondary/60 text-[11px] uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-medium">User</th>
              <th className="px-3 py-2 font-medium">Joined</th>
              <th className="px-3 py-2 font-medium">Notices</th>
              <th className="px-3 py-2 font-medium">Drafts</th>
              <th className="px-3 py-2 font-medium">Published</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.rows.map((u) => (
              <tr key={u.id} className="bg-card">
                <td className="px-4 py-3">
                  <Link
                    to="/admin/users"
                    search={{ ...(search.q ? { q: search.q } : {}), user: u.id }}
                    className="text-primary underline-offset-2 hover:underline"
                  >
                    {u.name || u.email}
                  </Link>
                  <p className="text-xs text-muted-foreground">{u.email}</p>
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-xs text-muted-foreground">
                  {formatIstDateTime(new Date(u.createdAt))}
                </td>
                <td className="px-3 py-3 text-xs">{u.notices}</td>
                <td className="px-3 py-3 text-xs">{u.drafts}</td>
                <td className="px-3 py-3 text-xs">{u.published}</td>
              </tr>
            ))}
            {data.rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-muted-foreground">
                  No users found.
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
                  if (data.page > 1) go({ page: data.page - 1, q: search.q });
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
                  if (data.page < data.pageCount) go({ page: data.page + 1, q: search.q });
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      {detail && (
        <section className="mt-10 border-t border-border pt-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-semibold">{detail.user.name}</h2>
              <p className="text-sm text-muted-foreground">
                {detail.user.email} · joined {formatIstDateTime(new Date(detail.user.createdAt))}
              </p>
            </div>
            <Button variant="ghost" onClick={() => go({ q: search.q })}>
              Close
            </Button>
          </div>

          <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Notices ({detail.notices.length})
          </h3>
          <div className="mt-2 overflow-x-auto border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/60 text-[11px] uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-2 font-medium">Reference</th>
                  <th className="px-3 py-2 font-medium">Title</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium">Amount</th>
                  <th className="px-4 py-2 font-medium">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {detail.notices.map((n) => (
                  <tr key={n.id} className="bg-card">
                    <td className="px-4 py-3 font-mono text-xs">
                      <Link
                        to="/filings/$noticeId"
                        params={{ noticeId: n.id }}
                        className="text-primary underline-offset-2 hover:underline"
                      >
                        {n.reference}
                      </Link>
                    </td>
                    <td className="max-w-xs truncate px-3 py-3 text-xs">{n.title || "Untitled"}</td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-block border px-2 py-0.5 text-[11px] ${
                          STATUS_STYLES[n.status] ?? "border-border"
                        }`}
                      >
                        {n.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-xs">₹{n.amount}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                      {formatIstDateTime(new Date(n.updatedAt))}
                    </td>
                  </tr>
                ))}
                {detail.notices.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-6 text-center text-sm text-muted-foreground"
                    >
                      This user has no notices.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Payments ({detail.payments.length})
          </h3>
          <div className="mt-2 overflow-x-auto border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/60 text-[11px] uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-2 font-medium">Date</th>
                  <th className="px-3 py-2 font-medium">Order</th>
                  <th className="px-3 py-2 font-medium">Gateway</th>
                  <th className="px-3 py-2 font-medium">Amount</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {detail.payments.map((p) => (
                  <tr key={p.id} className="bg-card">
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                      {formatIstDateTime(new Date(p.createdAt))}
                    </td>
                    <td className="px-3 py-3 font-mono text-xs">{p.orderId}</td>
                    <td className="px-3 py-3 text-xs">{p.gateway}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-xs">₹{p.amount}</td>
                    <td className="px-4 py-3 text-xs capitalize">{p.status.replace(/_/g, " ")}</td>
                  </tr>
                ))}
                {detail.payments.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-6 text-center text-sm text-muted-foreground"
                    >
                      No payments from this user.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </ManagementLayout>
  );
}
