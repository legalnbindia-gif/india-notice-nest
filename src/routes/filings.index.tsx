import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { SiteFooter, SiteMasthead } from "@/components/site/SiteFooter";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { listPublicNotices } from "@/lib/api/noticesFns";
import { categoryLabel } from "@/lib/notices";
import { SOURCE_DISCLAIMER } from "@/lib/registry-demo";
import { formatIstLong } from "@/lib/util";

const TITLE = "Published notices — Legal Notice Board";
const DESCRIPTION =
  "Browse the permanent public record of legal notices published across India, including newspaper-sourced and user-submitted notices.";

const PAGE_SIZE = 25;

export const Route = createFileRoute("/filings/")({
  staticData: { sitemap: true },
  validateSearch: (s: Record<string, unknown>): { page?: number } =>
    typeof s["page"] === "number" && s["page"] > 1 ? { page: s["page"] } : {},
  loaderDeps: ({ search }) => ({ page: search.page ?? 1 }),
  loader: async ({ deps }) => {
    const page = await listPublicNotices({
      data: { offset: (deps.page - 1) * PAGE_SIZE, limit: PAGE_SIZE },
    });
    return { notices: page.rows, total: page.total, page: deps.page };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      // Paginated listings beyond page 1 are crawl-budget traps: follow, don't index.
      {
        name: "robots",
        content: loaderData
          ? loaderData.page > 1
            ? "noindex,follow"
            : "index,follow"
          : "noindex",
      },
    ],
  }),
  component: PublishedNotices,
});

function PublishedNotices() {
  const { notices, total, page } = Route.useLoaderData();
  const navigate = useNavigate();
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteMasthead />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="font-serif text-4xl font-semibold">Published notices</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The permanent public record · {total.toLocaleString("en-IN")} notice
          {total === 1 ? "" : "s"}
        </p>

        <div className="mt-6 divide-y divide-border border border-border">
          {notices.length === 0 && (
            <p className="p-6 text-sm text-muted-foreground">No published notices yet.</p>
          )}
          {notices.map((n) => (
            <article key={n.id} className="bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-2 text-[11px]">
                <span className="font-semibold text-primary">{categoryLabel(n.category)}</span>
                <Link
                  to="/filings/$noticeId"
                  params={{ noticeId: n.id }}
                  className="font-mono text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                >
                  {n.reference}
                </Link>
              </div>
              <h2 className="mt-2 break-words font-serif text-xl font-semibold leading-snug">
                <Link to="/filings/$noticeId" params={{ noticeId: n.id }} className="hover:underline">
                  {n.title}
                </Link>
              </h2>
              <p className="mt-2 text-xs text-muted-foreground">
                {n.source === "newspaper" ? n.publisherName : `Published by ${n.publisherName}`} ·{" "}
                {n.city}, {n.state}
                {n.publishedAt && ` · Published ${formatIstLong(new Date(n.publishedAt))}`}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {n.source === "newspaper" ? (
                  <span className="inline-flex items-center gap-1">Newspaper-sourced</span>
                ) : (
                  "User submitted"
                )}
              </p>
            </article>
          ))}
        </div>

        {pageCount > 1 && (
          <Pagination className="mt-6">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  aria-disabled={page === 1}
                  className={page === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  onClick={(e) => {
                    e.preventDefault();
                    if (page > 1)
                      navigate({ to: "/filings", search: { page: page - 1 }, replace: true });
                  }}
                />
              </PaginationItem>
              <PaginationItem>
                <span className="px-3 text-sm text-muted-foreground">
                  Page {page} of {pageCount}
                </span>
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  href="#"
                  aria-disabled={page === pageCount}
                  className={
                    page === pageCount ? "pointer-events-none opacity-50" : "cursor-pointer"
                  }
                  onClick={(e) => {
                    e.preventDefault();
                    if (page < pageCount)
                      navigate({ to: "/filings", search: { page: page + 1 }, replace: true });
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}

        {notices.length > 0 && notices.some((n) => n.source === "newspaper") && (
          <p className="mt-6 text-xs leading-relaxed text-muted-foreground">{SOURCE_DISCLAIMER}</p>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
