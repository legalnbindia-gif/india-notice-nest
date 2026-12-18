import { createFileRoute } from "@tanstack/react-router";
import { RegistryHome } from "@/components/site/RegistryHome";
import { listPublicNotices } from "@/lib/api/noticesFns";
import { parseRegistrySearch } from "@/lib/registry-demo";

const TITLE = "Legal Notice Board — Public notices across India";
const DESCRIPTION =
  "A permanent, searchable online home for legal public notices across India.";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  validateSearch: parseRegistrySearch,
  loader: async () => {
    const notices = await listPublicNotices({ data: {} });
    return { notices, total: notices.length };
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
  const { notices, total } = Route.useLoaderData();
  return (
    <RegistryHome
      key={JSON.stringify(search)}
      initial={search}
      realNotices={notices}
      totalPublished={total}
      includeDemo={false}
    />
  );
}
