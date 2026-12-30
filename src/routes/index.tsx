import { createFileRoute } from "@tanstack/react-router";
import { RegistryHome } from "@/components/site/RegistryHome";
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
  loader: async () => {
    // The total is deliberately not returned: the public homepage must not
    // expose the size of the registry, not even in the hydration payload.
    const [{ rows }, filterFacets] = await Promise.all([
      listPublicNotices({ data: { limit: INITIAL_NOTICES } }),
      publicFilterFacets(),
    ]);
    return { notices: rows, filterFacets };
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
  const { notices, filterFacets } = Route.useLoaderData();
  return (
    <RegistryHome
      key={JSON.stringify(search)}
      initial={search}
      realNotices={notices}
      filterFacets={filterFacets}
      includeDemo={false}
      loadMoreNotices={async (offset) => {
        const page = await listPublicNotices({ data: { offset, limit: MORE_NOTICES } });
        return page.rows;
      }}
    />
  );
}
