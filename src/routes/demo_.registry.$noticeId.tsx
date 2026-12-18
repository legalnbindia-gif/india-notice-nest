import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Link2, Newspaper } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { NoticeTranslation } from "@/components/site/NoticeTranslation";
import { SiteFooter, SiteMasthead } from "@/components/site/SiteFooter";
import {
  LANGUAGE_OPTIONS,
  SOURCE_DISCLAIMER,
  getDemoNotice,
  istDateKey,
  noticeDisplay,
  publicationKey,
  type NoticeLanguage,
} from "@/lib/registry-demo";

export const Route = createFileRoute("/demo_/registry/$noticeId")({
  staticData: { sitemap: false },
  loader: ({ params }) => {
    const notice = getDemoNotice(params.noticeId);
    if (!notice) throw notFound();
    return { notice };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Notice not found — Legal Notice Board" }, { name: "robots", content: "noindex" }] };
    const copy = noticeDisplay(loaderData.notice, "original");
    const title = `${copy.title} · ${loaderData.notice.id} — Legal Notice Board`;
    return {
      meta: [
        { title },
        { name: "description", content: copy.text },
        { property: "og:title", content: title },
        { property: "og:description", content: copy.text },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  errorComponent: ({ error }) => <p className="p-8">{error instanceof Error ? error.message : "Something went wrong."}</p>,
  notFoundComponent: () => (
    <div className="min-h-screen bg-background">
      <SiteMasthead />
      <main className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold">Notice not found</h1>
        <p className="mt-3 text-muted-foreground">Check the reference number and try again.</p>
        <Button asChild variant="link"><Link to="/demo">Back to recent notices</Link></Button>
      </main>
    </div>
  ),
  component: NoticePage,
});

function NoticePage() {
  const { notice } = Route.useLoaderData();
  const [today, setToday] = useState("");
  const [language, setLanguage] = useState<NoticeLanguage>("original");
  useEffect(() => {
    setToday(istDateKey(new Date()));
    try {
      const saved = localStorage.getItem("lnb-notice-language");
      if (saved && Object.hasOwn(LANGUAGE_OPTIONS, saved)) setLanguage(saved as NoticeLanguage);
    } catch {
      /* storage unavailable */
    }
  }, []);
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn’t copy the link");
    }
  }
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteMasthead />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <NoticeTranslation key={language} notice={notice} language={language}>
          {(display, control) => (
            <article>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-primary">{notice.category}</span>
                <span className="font-mono text-muted-foreground">{notice.id}</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{notice.subcategory}</p>
              <h1 lang={display.language} className="mt-4 break-words font-serif text-4xl font-semibold leading-tight">
                {display.title}
              </h1>
              <p lang={display.language} className="mt-4 break-words font-serif text-lg leading-relaxed">
                {display.text}
              </p>
              <dl className="mt-8 grid gap-3 border-y border-border py-4 text-sm sm:grid-cols-2">
                <div><dt className="text-muted-foreground">Published by</dt><dd>
                  <Link to="/publishers/$publisherId" params={{ publisherId: notice.publisher.id }} className="font-medium underline-offset-2 hover:underline">{notice.publisher.name}</Link>
                </dd></div>
                <div><dt className="text-muted-foreground">Place</dt><dd>{notice.city}, {notice.state}</dd></div>
                <div><dt className="text-muted-foreground">Published</dt><dd className="font-mono">{today ? publicationKey(today, notice.daysAgo) : "—"}</dd></div>
                <div><dt className="text-muted-foreground">Source</dt><dd>{notice.source === "newspaper" ? "Newspaper-sourced" : "User submitted"}</dd></div>
              </dl>
              {notice.source === "newspaper" && (
                <p className="mt-4 flex gap-2 text-xs text-muted-foreground"><Newspaper className="h-4 w-4 shrink-0" />{SOURCE_DISCLAIMER}</p>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <Button variant="outline" onClick={copyLink}><Link2 />Copy shareable link</Button>
                {control}
              </div>
            </article>
          )}
        </NoticeTranslation>
      </main>
      <SiteFooter />
    </div>
  );
}
