import { createFileRoute } from "@tanstack/react-router";

import { JournalLibrary } from "@/components/site/journal/JournalLibrary";
import {
  JOURNAL_CATEGORIES,
  JOURNAL_ENTRIES,
  JOURNAL_SORTS,
  type JournalCategoryKey,
  type JournalSort,
} from "@/lib/journal";

const TITLE = "The Notice Journal — Legal Notice Board · Guides for the public record";
const DESCRIPTION =
  "Twenty practical guides to public notices in India: name changes, lost documents, property notices, business compliance and family records.";
const OG_TITLE = "The Notice Journal — Legal Notice Board";
const OG_DESCRIPTION = "Practical, reviewed guides to public notices in India.";
const SITE_URL = "https://www.legalnoticeboard.com";

export type BlogSearch = {
  q?: string;
  cat?: JournalCategoryKey;
  sort?: JournalSort;
};

function parseBlogSearch(search: Record<string, unknown>): BlogSearch {
  const result: BlogSearch = {};
  // Keep raw q (including trailing spaces) so multi-word typing works in the controlled input.
  const rawQuery = search["q"];
  if (typeof rawQuery === "string" && rawQuery.length > 0) result.q = rawQuery;
  const rawCategory = search["cat"];
  if (
    typeof rawCategory === "string" &&
    Object.prototype.hasOwnProperty.call(JOURNAL_CATEGORIES, rawCategory)
  ) {
    result.cat = rawCategory as JournalCategoryKey;
  }
  const rawSort = search["sort"];
  if (typeof rawSort === "string" && (JOURNAL_SORTS as readonly string[]).includes(rawSort)) {
    result.sort = rawSort as JournalSort;
  }
  return result;
}

export const Route = createFileRoute("/blog/")({
  staticData: { sitemap: true },
  validateSearch: parseBlogSearch,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: OG_TITLE },
      { property: "og:description", content: OG_DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "The Notice Journal",
          publisher: { "@type": "Organization", name: "Legal Notice Board" },
          blogPost: JOURNAL_ENTRIES.map((entry) => ({
            "@type": "BlogPosting",
            headline: entry.post.title,
            url: `${SITE_URL}/blog/${entry.post.slug}`,
            datePublished: entry.post.date,
            keywords: entry.meta.keywords,
          })),
        }),
      },
    ],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const q = search.q ?? "";
  const cat: JournalCategoryKey | "all" = search.cat ?? "all";
  const sort: JournalSort = search.sort ?? "new";

  const update = (next: {
    q?: string;
    cat?: JournalCategoryKey | "all";
    sort?: JournalSort;
  }) => {
    const nextSearch: BlogSearch = {};
    if (next.q && next.q.length > 0) nextSearch.q = next.q;
    if (next.cat && next.cat !== "all") nextSearch.cat = next.cat;
    if (next.sort && next.sort !== "new") nextSearch.sort = next.sort;
    navigate({ search: nextSearch, replace: true, viewTransition: false });
  };

  return (
    <JournalLibrary
      q={q}
      cat={cat}
      sort={sort}
      onSearchChange={(value) => update({ q: value, cat, sort })}
      onCategoryChange={(nextCat) => update({ q, cat: nextCat, sort })}
      onSortChange={(nextSort) => update({ q, cat, sort: nextSort })}
      onReset={() => navigate({ search: {}, replace: true, viewTransition: false })}
    />
  );
}
