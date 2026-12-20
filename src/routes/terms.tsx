import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { TERMS } from "@/lib/legal";

const TITLE = "Terms & Conditions — Legal Notice Board";
const DESCRIPTION =
  "Terms & Conditions for the websites and services operated by Raghavy Foundation, including Legal Notice Board.";

export const Route = createFileRoute("/terms")({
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
  component: () => <LegalPage document={TERMS} />,
});
