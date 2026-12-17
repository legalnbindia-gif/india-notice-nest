import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteFooter, SiteMasthead } from "@/components/site/SiteFooter";
import { publisherProfile, type NoticePublic } from "@/lib/server/noticesFns";
import { getCategory, type CategorySlug } from "@/lib/notices";
import { formatIstLong } from "@/lib/server/util";

export const Route = createFileRoute("/publishers/$publisherId")({
  staticData: { sitemap: false },
  loader: async ({ params }) => {
    const profile = await publisherProfile({ data: { userId: params.publisherId } });
    if (!profile || profile.isSelf === undefined) throw notFound();
    return { profile };
  },
  head: ({ loaderData }) => {
    const name = loaderData?.profile?.name;
    const title = name ? `${name} — Publisher on Legal Notice Board` : "Publisher not found — Legal Notice Board";
    return {
      meta: [
        { title },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  errorComponent: ({ error }) => (
    <p className="p-8">{error instanceof Error ? error.message : "Something went wrong."}</p>
  ),
  notFoundComponent: () => (
    <div className="min-h-screen bg-background">
      <SiteMasthead />
      <main className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold">This publisher is not public</h1>
        <p className="mx-auto mt-4 max-w-md text-sm text-muted-foreground">
          Publishers only have a public profile once at least one of their notices is published.
          Until then, nothing about their account is shown.
        </p>
        <Button asChild variant="link">
          <Link to="/">Back to recent notices</Link>
        </Button>
      </main>
    </div>
  ),
  component: PublisherPage,
});

function PublisherPage() {
  const { profile } = Route.useLoaderData();
  const notices: NoticePublic[] = profile.publishedNotices;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteMasthead />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Publisher</p>
        <h1 className="mt-1 font-serif text-4xl font-semibold">{profile.name}</h1>
        {profile.email ? (
          <a
            href={`mailto:${profile.email}`}
            className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <Mail className="h-4 w-4" />
            {profile.email}
          </a>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            No contact email is shown for this publisher.
          </p>
        )}
        <h2 className="mt-10 border-b border-foreground pb-2 font-serif text-xl font-semibold">
          Notices published ({notices.length})
        </h2>
        <ul className="divide-y divide-border">
          {notices.map((n) => (
            <li key={n.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3">
              <div className="min-w-0">
                <Link
                  to="/filings/$noticeId"
                  params={{ noticeId: n.id }}
                  className="font-serif text-lg font-semibold hover:underline"
                >
                  {n.title}
                </Link>
                <p className="truncate text-xs text-muted-foreground">
                  {getCategory(n.category as CategorySlug).name} · {n.city}, {n.state}
                  {n.publishedAt ? ` · Published ${formatIstLong(new Date(n.publishedAt))}` : ""}
                </p>
              </div>
              <span className="shrink-0 font-mono text-xs text-muted-foreground">{n.reference}</span>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-xs text-muted-foreground">
          Contact details appear here only because the publisher consented when submitting a notice.
          Accounts with no published notices are private.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
