import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteFooter, SiteMasthead } from "@/components/site/SiteFooter";
import { getPublisher, noticeDisplay, publisherNotices } from "@/lib/registry-demo";

export const Route = createFileRoute("/publishers/$publisherId")({
  staticData: { sitemap: false },
  loader: ({ params }) => {
    const publisher = getPublisher(params.publisherId);
    if (!publisher) throw notFound();
    return { publisher, notices: publisherNotices(publisher.id) };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.publisher.name} — Publisher on Legal Notice Board` : "Publisher not found — Legal Notice Board";
    const description = loaderData ? `Public notices published by ${loaderData.publisher.name}, ${loaderData.publisher.role}.` : "Publisher not found.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        { name: "twitter:card", content: "summary" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  errorComponent: ({ error }) => <p className="p-8">{error instanceof Error ? error.message : "Something went wrong."}</p>,
  notFoundComponent: () => (
    <div className="min-h-screen bg-background">
      <SiteMasthead />
      <main className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold">Publisher not found</h1>
        <Button asChild variant="link"><Link to="/">Back to recent notices</Link></Button>
      </main>
    </div>
  ),
  component: PublisherPage,
});

function PublisherPage() {
  const { publisher, notices } = Route.useLoaderData();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteMasthead />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Publisher</p>
        <h1 className="mt-1 font-serif text-4xl font-semibold">{publisher.name}</h1>
        <p className="mt-2 text-muted-foreground">{publisher.role} · {publisher.city}</p>
        <a href={`mailto:${publisher.email}`} className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
          <Mail className="h-4 w-4" />{publisher.email}
        </a>
        <h2 className="mt-10 border-b border-foreground pb-2 font-serif text-xl font-semibold">
          Notices published ({notices.length}{notices.length >= 60 ? "+" : ""})
        </h2>
        <ul className="divide-y divide-border">
          {notices.map((n) => (
            <li key={n.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3">
              <div className="min-w-0">
                <Link to="/registry/$noticeId" params={{ noticeId: n.id }} className="font-serif text-lg font-semibold hover:underline">
                  {noticeDisplay(n, "original").title}
                </Link>
                <p className="truncate text-xs text-muted-foreground">{n.category} · {n.city}, {n.state}</p>
              </div>
              <span className="shrink-0 font-mono text-xs text-muted-foreground">{n.id}</span>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </div>
  );
}
