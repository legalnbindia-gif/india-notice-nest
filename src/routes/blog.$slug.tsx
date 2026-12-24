import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteFooter, SiteMasthead } from "@/components/site/SiteFooter";
import { getBlogPost, type BlogBlock } from "@/lib/blog";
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
            {post.paragraphs?.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
            {post.blocks?.map((block, index) => (
              <BlogBlockView key={index} block={block} />
            ))}
          </div>
          {post.faq && post.faq.length > 0 && (
            <section className="mt-10 border-t-2 border-foreground pt-4">
              <h2 className="font-serif text-2xl font-semibold">Questions, answered</h2>
              {post.faq.map((entry) => (
                <details key={entry.question} className="border-b border-border py-3">
                  <summary className="cursor-pointer font-serif text-lg font-semibold">
                    {entry.question}
                  </summary>
                  <p className="mt-2 text-foreground/80">{entry.answer}</p>
                </details>
              ))}
            </section>
          )}
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}

function BlogBlockView({ block }: { block: BlogBlock }) {
  if (block.type === "p") return <p>{block.text}</p>;
  if (block.type === "h") {
    return (
      <h2 className="pt-4 font-serif text-2xl font-semibold leading-snug">{block.text}</h2>
    );
  }
  if (block.type === "ul" || block.type === "ol") {
    const List = block.type === "ul" ? "ul" : "ol";
    return (
      <List className={block.type === "ul" ? "list-disc space-y-2 pl-6" : "list-decimal space-y-2 pl-6"}>
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </List>
    );
  }
  if (block.type === "table") {
    return (
      <div className="overflow-x-auto">
        <table className="w-full border-y-2 border-foreground text-left text-base">
          <thead>
            <tr>
              {block.head.map((cell) => (
                <th
                  key={cell}
                  className="px-3 py-2 font-mono text-[10px] uppercase tracking-wide text-muted-foreground"
                >
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="border-t border-border">
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="px-3 py-2 align-top">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return <p className="border-y border-border py-3 italic text-muted-foreground">{block.text}</p>;
}
