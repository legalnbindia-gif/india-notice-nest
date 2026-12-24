import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter, SiteMasthead } from "@/components/site/SiteFooter";
import { BLOG_POSTS } from "@/lib/blog";
import { formatIstLong } from "@/lib/util";

const TITLE = "The Notice Journal — Legal Notice Board";
const DESCRIPTION =
  "In-depth guides to public notices in India: name changes, lost documents, property notices, business compliance and family records.";

function wordCount(post: (typeof BLOG_POSTS)[number]): number {
  const parts: string[] = [...(post.paragraphs ?? [])];
  for (const block of post.blocks ?? []) {
    if ("text" in block) parts.push(block.text);
    else if ("items" in block) parts.push(...block.items);
    else parts.push(...block.head, ...block.rows.flat());
  }
  for (const entry of post.faq ?? []) parts.push(entry.question, entry.answer);
  return parts.join(" ").trim().split(/\s+/).filter(Boolean).length;
}

export const Route = createFileRoute("/blog/")({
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
  component: BlogIndex,
});

function BlogIndex() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteMasthead />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-serif text-4xl font-semibold">The Notice Journal</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Plain-language guides to legal public notices in India — what the law requires, what it costs and the
          order to do it in.
        </p>
        <div className="mt-8 divide-y divide-border border-y border-border">
          {[...BLOG_POSTS]
            .sort((a, b) => b.date.localeCompare(a.date))
            .map((post) => (
              <article key={post.slug} className="py-6">
                <p className="font-mono text-[11px] text-muted-foreground">
                  {formatIstLong(new Date(`${post.date}T12:00:00+05:30`))}
                  {post.section ? ` · ${post.section}` : ""}
                  {post.blocks ? ` · ${wordCount(post).toLocaleString("en-IN")} words` : ""}
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold">
                  <Link to="/blog/$slug" params={{ slug: post.slug }} className="hover:underline">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">{post.description}</p>
                <Link
                  to="/blog/$slug"
                  params={{ slug: post.slug }}
                  className="mt-2 inline-block text-sm text-primary underline-offset-4 hover:underline"
                >
                  Read more →
                </Link>
              </article>
            ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
