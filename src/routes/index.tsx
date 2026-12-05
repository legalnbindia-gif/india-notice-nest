import { createFileRoute } from "@tanstack/react-router";
import { RegistryHome } from "@/components/site/RegistryHome";

const TITLE = "The Legal Notice Board — Public notices across India";
const DESCRIPTION =
  "Browse recent public notice samples across India, with multilingual reading, state and category search, and publication date filters.";

export const Route = createFileRoute("/")({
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
  component: RegistryHome,
});
