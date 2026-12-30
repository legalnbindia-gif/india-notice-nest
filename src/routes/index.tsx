import { createFileRoute } from "@tanstack/react-router";
import { useCallback } from "react";
import { RegistryHome, type FetchNoticePage } from "@/components/site/RegistryHome";
import { listPublicNotices, publicFilterFacets } from "@/lib/api/noticesFns";
import { parseRegistrySearch } from "@/lib/registry-demo";

const TITLE = "Legal Notice Board — Public notices across India";
const DESCRIPTION =
  "A permanent, searchable online home for legal public notices across India.";

// Only the first page is rendered up front; older notices are fetched on demand.
const INITIAL_NOTICES = 70;
const MORE_NOTICES = 24;

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  validateSearch: parseRegistrySearch,
  loaderDeps: ({ search }) => ({
    state: search.state ?? "",
    category: search.category ?? "",
    subcategory: search.subcategory ?? "",
    source: search.source ?? "",
    from: search.from ?? "",
    to: search.to ?? "",
  }),
  loader: async ({ deps }) => {
    // The total is deliberately not returned: the public homepage must not
    // expose the size of the registry, not even in the hydration payload.
    const [{ rows, total }, filterFacets] = await Promise.all([
      listPublicNotices({ data: { ...deps, limit: INITIAL_NOTICES } }),
      publicFilterFacets(),
    ]);
    return { notices: rows, filterFacets, hasMore: total > rows.length };
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const search = Route.useSearch();
  const { notices, filterFacets, hasMore } = Route.useLoaderData();
  const fetchNotices = useCallback<FetchNoticePage>(async (filters, offset) => {
    const limit = offset === 0 ? INITIAL_NOTICES : MORE_NOTICES;
    const { rows, total } = await listPublicNotices({
      data: { ...filters, offset, limit },
    });
    return { rows, hasMore: offset + rows.length < total };
  }, []);
  return (
    <RegistryHome
      key={JSON.stringify(search)}
      initial={search}
      realNotices={notices}
      filterFacets={filterFacets}
      initialHasMore={hasMore}
      includeDemo={false}
      fetchNotices={fetchNotices}
    />
  );
}
