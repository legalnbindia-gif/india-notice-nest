import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { SiteFooter, SiteMasthead } from "@/components/site/SiteFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  validateSearch: (s: Record<string, unknown>): { q?: string; page?: number } => ({
    ...(typeof s["q"] === "string" && s["q"].trim() ? { q: s["q"].trim() } : {}),
    ...(typeof s["page"] === "number" && s["page"] > 1 ? { page: s["page"] } : {}),
  }),
  loaderDeps: ({ search }) => ({ q: search.q ?? "", page: search.page ?? 1 }),
  loader: async ({ deps }) => {
    const page = await listPublicNotices({
      data: {
        search: deps.q || undefined,
        offset: (deps.page - 1) * PAGE_SIZE,
        limit: PAGE_SIZE,
      },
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
      { name: "robots", content: loaderData ? "index,follow" : "noindex" },
    ],
  }),
  component: PublishedNotices,
});

function PublishedNotices() {
  const { notices, total, page } = Route.useLoaderData();
  const { q } = Route.useSearch();
  const navigate = useNavigate();
  const [query, setQuery] = useState(q ?? "");
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate({ to: "/filings", search: query.trim() ? { q: query.trim() } : {}, replace: true });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteMasthead />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="font-serif text-4xl font-semibold">Published notices</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The permanent public record · {total.toLocaleString("en-IN")} notice
          {total === 1 ? "" : "s"}
        </p>

        <form onSubmit={onSearch} className="mt-6 flex max-w-xl gap-2" role="search">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, text or publisher"
              aria-label="Search published notices"
              maxLength={120}
              className="pl-9"
            />
          </div>
          <Button type="submit">Search</Button>
        </form>

        {q && (
          <p className="mt-3 text-sm">
            Results for “{q}” ·{" "}
            <Link to="/filings" search={{}} className="text-primary underline">
              clear
            </Link>
          </p>
        )}

        <div className="mt-6 divide-y divide-border border border-border">
          {notices.length === 0 && (
            <p className="p-6 text-sm text-muted-foreground">
              No published notices match this search.
            </p>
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
                      navigate({ to: "/filings", search: { q, page: page - 1 } as never, replace: true });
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
                      navigate({ to: "/filings", search: { q, page: page + 1 } as never, replace: true });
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
