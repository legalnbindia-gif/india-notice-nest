import { createFileRoute } from "@tanstack/react-router";

import { JournalLibrary } from "@/components/site/journal/JournalLibrary";
import { JOURNAL_ENTRIES } from "@/lib/journal";

const TITLE = "The Notice Journal — Legal Notice Board · Guides for the public record";
const DESCRIPTION =
  "Practical guides to public notices in India: name changes, lost documents, property notices, business compliance and family records.";
const OG_TITLE = "The Notice Journal — Legal Notice Board";
const OG_DESCRIPTION = "Practical, reviewed guides to public notices in India.";
const SITE_URL = "https://www.legalnoticeboard.com";

export const Route = createFileRoute("/blog/")({
  staticData: { sitemap: true },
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
  component: JournalLibrary,
});
