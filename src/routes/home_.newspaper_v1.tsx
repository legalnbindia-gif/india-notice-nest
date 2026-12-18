import { createFileRoute } from "@tanstack/react-router";
import { RegistryHome } from "@/components/site/RegistryHome";
import { parseRegistrySearch } from "@/lib/registry-demo";

const TITLE = "Legal Notice Board — Registry layout preview";
const DESCRIPTION = "Explore the trial registry layout for Legal Notice Board: looping reference notices, original-language reading, translation previews and advanced search.";

export const Route = createFileRoute("/home_/newspaper_v1")({
  validateSearch: parseRegistrySearch,
  staticData: { sitemap: false },
  head: () => ({ meta: [
    { title: TITLE },
    { name: "description", content: DESCRIPTION },
    { property: "og:title", content: TITLE },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "robots", content: "noindex" },
  ] }),
  component: Page,
});

function Page() {
  const search = Route.useSearch();
  return <RegistryHome key={JSON.stringify(search)} initial={search} />;
}
