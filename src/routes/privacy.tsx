import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { PRIVACY } from "@/lib/legal";

const TITLE = "Privacy Policy — Legal Notice Board";
const DESCRIPTION =
  "Privacy Policy for the websites and services operated by Raghavy Foundation, including Legal Notice Board.";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <LegalPage document={PRIVACY} />,
});
