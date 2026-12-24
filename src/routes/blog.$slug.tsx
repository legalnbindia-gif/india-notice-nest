import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { JournalArticle } from "@/components/site/journal/JournalArticle";
import { getBlogPost } from "@/lib/blog";
import { getJournalCategory, getJournalEntry } from "@/lib/journal";

const SITE_URL = "https://www.legalnoticeboard.com";

export const Route = createFileRoute("/blog/$slug")({
  staticData: { sitemap: false },
  loader: ({ params }) => {
    const post = getBlogPost(params.slug);
    if (!post || !getJournalEntry(post.slug)) throw notFound();
    return { post };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Post not found — Legal Notice Board" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { post } = loaderData;
    const entry = getJournalEntry(post.slug);
    const title = `${post.title} — Legal Notice Board`;
    const url = `${SITE_URL}/blog/${post.slug}`;
    const authorName =
      !post.author || post.author === "Legal Notice Board"
        ? "Legal Notice Board"
        : `${post.author}, Legal Notice Board`;
    const schema = entry
      ? [
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.description,
            datePublished: post.date,
            dateModified: "2026-12-22",
            author: {
              "@type": "Organization",
              name: authorName,
            },
            publisher: { "@type": "Organization", name: "Legal Notice Board" },
            mainEntityOfPage: url,
            keywords: entry.meta.keywords,
            articleSection: getJournalCategory(entry).name,
            timeRequired: `PT${entry.readMinutes}M`,
          },
          ...(entry.faq.length > 0
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: entry.faq.map((item) => ({
                    "@type": "Question",
                    name: item.question,
                    acceptedAnswer: { "@type": "Answer", text: item.answer },
                  })),
                },
              ]
            : []),
        ]
      : [];

    return {
      meta: [
        { title },
        { name: "description", content: post.description },
        { property: "og:title", content: title },
        { property: "og:description", content: post.description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary" },
      ],
      ...(schema.length > 0
        ? {
            scripts: [
              {
                type: "application/ld+json",
                children: JSON.stringify(schema),
              },
            ],
          }
        : {}),
    };
  },
  notFoundComponent: () => (
    <div className="journal" data-theme="paper">
      <div className="wrap">
        <header className="ahead">
          <div className="cat">The Notice Journal</div>
          <h1>Guide not found</h1>
          <p className="adek">
            That guide doesn't exist in the journal. Head back to the library to browse every
            section.
          </p>
        </header>
        <p style={{ marginTop: 24 }}>
          <Link to="/blog">← Back to the library</Link>
        </p>
      </div>
    </div>
  ),
  component: BlogPostPage,
});

function BlogPostPage() {
  const { post } = Route.useLoaderData();
  const navigate = Route.useNavigate();
  const entry = getJournalEntry(post.slug);
  if (!entry) return null;

  return (
    <JournalArticle
      entry={entry}
      onSearchSubmit={(value) => {
        navigate({
          to: "/blog",
          search: value ? { q: value } : {},
          viewTransition: false,
        });
      }}
    />
  );
}
