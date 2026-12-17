import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { ManagementLayout } from "@/components/site/ManagementLayout";
import { getNoticeById, publisherProfile, type NoticePublic } from "@/lib/server/noticesFns";
import { getCurrentUser } from "@/lib/server/authFns";
import { getCategory, type CategorySlug } from "@/lib/notices";
import { formatIstLong, LANGUAGE_LABELS, TRANSLATION_LANGUAGES, type TranslationLanguage } from "@/lib/server/util";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/filings/$noticeId")({
  staticData: { sitemap: false },
  loader: async ({ params }) => {
    const notice = await getNoticeById({ data: { id: params.noticeId } });
    if (!notice) throw notFound();
    return { notice };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.notice.title} — Legal Notice Board` : "Notice — Legal Notice Board" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: FilingPage,
});

function FilingPage() {
  const { notice } = Route.useLoaderData() as { notice: NoticePublic };
  const [lang, setLang] = useState<TranslationLanguage>("en");

  return (
    <ManagementLayout>
      <article className="mx-auto max-w-3xl border border-border bg-card p-6 sm:p-10">
        <p className="font-mono text-xs text-primary">
          {notice.reference} · {notice.kind} · {notice.status.replace(/_/g, " ")}
        </p>
        <h1 className="mt-4 font-serif text-3xl font-semibold">{notice.title}</h1>

        <div className="mt-6 flex flex-wrap gap-2 border-y border-border py-3 text-xs">
          {(["en", ...TRANSLATION_LANGUAGES.filter((l) => l !== "en")] as TranslationLanguage[]).map(
            (l) => {
              const available = l === "en" || Boolean(notice.translations[l]);
              return (
                <button
                  key={l}
                  type="button"
                  disabled={!available}
                  onClick={() => setLang(l)}
                  className={`border px-2 py-1 ${
                    lang === l ? "border-primary bg-primary/5 font-medium text-primary" : "border-border"
                  } ${!available ? "cursor-not-allowed opacity-40" : "hover:border-foreground/40"}`}
                >
                  {LANGUAGE_LABELS[l]}
                </button>
              );
            },
          )}
        </div>
        {lang === "en" ? (
          <p className="mt-6 whitespace-pre-line font-serif text-lg leading-relaxed">{notice.body}</p>
        ) : notice.translations[lang] ? (
          <p className="mt-6 whitespace-pre-line font-serif text-lg leading-relaxed">
            {notice.translations[lang]}
          </p>
        ) : (
          <p className="mt-6 text-sm text-muted-foreground">
            Translation unavailable
            {notice.translationsError ? `: ${notice.translationsError}` : " for this notice yet."}
          </p>
        )}

        {notice.imageUrl && (
          <img src={notice.imageUrl} alt="Attached to this notice" className="mt-6 max-h-80 border" />
        )}

        {notice.previousNoticeId && (
          <p className="mt-5 border-y border-border py-4 text-sm">
            {notice.kind} of notice{" "}
            <a href={`/filings/${notice.previousNoticeId}`} className="font-mono text-primary underline">
              {notice.previousNoticeId}
            </a>
            . The original remains on the record.
          </p>
        )}

        <dl className="mt-8 space-y-3 border-t border-border pt-5 text-sm">
          <div>
            <dt className="text-muted-foreground">Publisher</dt>
            <dd>
              <PublisherLink notice={notice} />
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Category</dt>
            <dd>{getCategory(notice.category as CategorySlug).name}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Place</dt>
            <dd>
              {notice.city}, {notice.state}
            </dd>
          </div>
          {notice.publishedAt && (
            <div>
              <dt className="text-muted-foreground">Publication date</dt>
              <dd>{formatIstLong(new Date(notice.publishedAt))}</dd>
            </div>
          )}
          {notice.publishedAt && notice.objectionEndDate && (
            <div>
              <dt className="text-muted-foreground">Objections / claims accepted until</dt>
              <dd>{formatIstLong(new Date(notice.objectionEndDate))}</dd>
            </div>
          )}
        </dl>

        {notice.status === "published" && (
          <p className="mt-6 text-xs text-muted-foreground">
            Published content cannot be edited. Corrections and retractions are separate linked
            notices.
          </p>
        )}
      </article>
    </ManagementLayout>
  );
}

function PublisherLink({ notice }: { notice: NoticePublic }) {
  const [profile, setProfile] = useState<{ userId: string; name: string } | null>(null);
  const publisherProfileFn = publisherProfile;
  const getCurrentUserFn = getCurrentUser;

  if (profile) {
    return (
      <Link to="/publishers/$publisherId" params={{ publisherId: profile.userId }} className="text-primary underline">
        {profile.name}
      </Link>
    );
  }

  // Best-effort resolve of the owner profile; falls back to plain name.
  return (
    <button
      type="button"
      className="text-primary underline"
      onClick={async () => {
        const user = await getCurrentUserFn();
        if (!user) return;
        const p = await publisherProfileFn({ data: { userId: notice.id } }).catch(() => null);
        if (p) setProfile({ userId: p.userId, name: p.name });
      }}
    >
      {notice.publisherName}
    </button>
  );
}
