import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter, SiteMasthead } from "@/components/site/SiteFooter";
import { BLOG_POSTS } from "@/lib/blog";
import { formatIstLong } from "@/lib/util";

const TITLE = "Blog — Legal Notice Board";
const DESCRIPTION =
  "Guides and explanations about legal public notices in India: what they are, how to publish them, and when you need one.";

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
        <h1 className="font-serif text-4xl font-semibold">Blog</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Plain-language guides to legal public notices in India.
        </p>
        <div className="mt-8 divide-y divide-border border-y border-border">
          {BLOG_POSTS.map((post) => (
            <article key={post.slug} className="py-6">
              <p className="font-mono text-[11px] text-muted-foreground">
                {formatIstLong(new Date(`${post.date}T12:00:00+05:30`))}
                {post.section ? ` · ${post.section}` : ""}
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
