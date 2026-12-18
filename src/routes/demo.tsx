import { createFileRoute } from "@tanstack/react-router";
import { RegistryHome } from "@/components/site/RegistryHome";
import { parseRegistrySearch } from "@/lib/registry-demo";

const TITLE = "Legal Notice Board — Public notices across India (demo)";
const DESCRIPTION =
  "Browse recent public notice samples across India, with multilingual reading, state and category search, and publication date filters.";

export const Route = createFileRoute("/demo")({
  validateSearch: parseRegistrySearch,
  staticData: { sitemap: true },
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
  return <RegistryHome key={JSON.stringify(search)} initial={search} />;
}
