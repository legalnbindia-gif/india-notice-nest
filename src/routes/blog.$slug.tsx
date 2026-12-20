import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteFooter, SiteMasthead } from "@/components/site/SiteFooter";
import { getBlogPost } from "@/lib/blog";
import { formatIstLong } from "@/lib/util";

export const Route = createFileRoute("/blog/$slug")({
  staticData: { sitemap: false },
  loader: ({ params }) => {
    const post = getBlogPost(params.slug);
    if (!post) throw notFound();
    return { post };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Post not found — Legal Notice Board" }, { name: "robots", content: "noindex" }] };
    }
    const { post } = loaderData;
    const title = `${post.title} — Legal Notice Board`;
    return {
      meta: [
        { title },
        { name: "description", content: post.description },
        { property: "og:title", content: title },
        { property: "og:description", content: post.description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="min-h-screen bg-background">
      <SiteMasthead />
      <main className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-serif text-4xl font-semibold">Post not found</h1>
        <p className="mt-3 text-muted-foreground">That article doesn't exist.</p>
        <Link to="/blog" className="mt-6 inline-block text-primary underline">
          Back to the blog
        </Link>
      </main>
    </div>
  ),
  component: BlogPostPage,
});

function BlogPostPage() {
  const { post } = Route.useLoaderData();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteMasthead />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <Link to="/blog" className="text-xs text-muted-foreground hover:text-foreground">
          ← All articles
        </Link>
        <article className="mt-4 border border-foreground/80 bg-card px-6 py-10 sm:px-10">
          <p className="font-mono text-[11px] text-muted-foreground">
            {formatIstLong(new Date(`${post.date}T12:00:00+05:30`))} · {post.author}
          </p>
          <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight sm:text-4xl">
            {post.title}
          </h1>
          <div className="mt-6 space-y-5 font-serif text-lg leading-relaxed text-foreground/90">
            {post.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
