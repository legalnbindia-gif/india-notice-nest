import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Printer, Share2 } from "lucide-react";
import { toast } from "sonner";
import { ManagementLayout } from "@/components/site/ManagementLayout";
import { getNoticeById, publisherProfile, type NoticePublic } from "@/lib/api/noticesFns";
import { getCurrentUser } from "@/lib/api/authFns";
import { categoryLabel } from "@/lib/notices";
import { SOURCE_DISCLAIMER } from "@/lib/registry-demo";
import { formatIstDateTime, formatIstLong, LANGUAGE_LABELS, TRANSLATION_LANGUAGES, type TranslationLanguage, optimizedImageUrl, readableTextColor } from "@/lib/util";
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
      // Only published notices are part of the public record; drafts, unpaid
      // and rejected notices must never be indexed.
      {
        name: "robots",
        content: loaderData?.notice.status === "published" ? "index,follow" : "noindex",
      },
    ],
  }),
  component: FilingPage,
});

function FilingPage() {
  const { notice } = Route.useLoaderData() as { notice: NoticePublic };
  const [lang, setLang] = useState<TranslationLanguage>("en");
  const [printedAt, setPrintedAt] = useState<string | null>(null);
  useEffect(() => setPrintedAt(formatIstDateTime(new Date())), []);
  const originalLanguage = notice.sourceLanguage || "en";
  const shownText =
    lang === originalLanguage
      ? notice.body
      : (notice.translations[lang] ?? (lang === "en" ? notice.body : null));
  const shownTitle =
    lang === originalLanguage ? notice.title : (notice.titleTranslations[lang] ?? notice.title);

  return (
    <ManagementLayout>
      <article className="mx-auto max-w-3xl border border-border bg-card p-6 sm:p-10">
        <p className="font-mono text-xs text-primary">
          {notice.reference} · {notice.kind}
        </p>
        <h1
          className="mt-4 w-fit max-w-full break-words px-2 font-serif text-3xl font-semibold"
          style={
            notice.titleBackground
              ? {
                  backgroundColor: notice.titleBackground,
                  color: readableTextColor(notice.titleBackground),
                }
              : undefined
          }
        >
          {shownTitle}
        </h1>

        <StatusPanel notice={notice} />

        <div className="no-print mt-4 flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              const url = window.location.href;
              // Always copy the link and tell the user, then offer the native
              // share sheet too when the browser has one.
              try {
                await navigator.clipboard.writeText(url);
                toast.success("Link copied to clipboard");
              } catch {
                toast.error("Couldn't copy the link");
              }
              if (typeof navigator.share === "function") {
                try {
                  await navigator.share({ title: shownTitle, url });
                } catch {
                  /* The user cancelled the share sheet. */
                }
              }
            }}
          >
            <Share2 className="h-4 w-4" /> Share
          </Button>
        </div>

        <div className="no-print mt-6 flex flex-wrap gap-2 border-y border-border py-3 text-xs">
          {(["en", ...TRANSLATION_LANGUAGES.filter((l) => l !== "en")] as TranslationLanguage[]).map(
            (l) => {
              const available =
                l === "en" || l === originalLanguage || Boolean(notice.translations[l]);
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
        {shownText ? (
          <p className="mt-6 whitespace-pre-line break-words font-serif text-lg leading-relaxed">{shownText}</p>
        ) : (
          <p className="mt-6 text-sm text-muted-foreground">
            Translation unavailable
            {notice.translationsError ? `: ${notice.translationsError}` : " for this notice yet."}
          </p>
        )}

        {notice.imageUrl && (
          <img
            src={optimizedImageUrl(notice.imageUrl) ?? notice.imageUrl}
            alt="Attached to this notice"
            loading="lazy"
            className="mt-6 max-h-80 border"
          />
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
            <dt className="text-muted-foreground">
              {notice.source === "newspaper" ? "Published in" : "Publisher"}
            </dt>
            <dd>
              {notice.source === "newspaper" ? (
                notice.publisherName
              ) : (
                <PublisherLink notice={notice} />
              )}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Category</dt>
            <dd>
              {categoryLabel(notice.category)}
              {notice.subcategory && (
                <span className="block text-xs text-muted-foreground">{notice.subcategory}</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Source</dt>
            <dd>{notice.source === "newspaper" ? SOURCE_DISCLAIMER : "User submitted"}</dd>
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

        <p className="mt-8 hidden border-t border-border pt-3 text-xs text-muted-foreground print:block">
          {notice.reference}
          {printedAt && ` · printed from legalnoticeboard.com on ${printedAt} IST`}
        </p>
      </article>
    </ManagementLayout>
  );
}

const STATUS_COPY: Record<string, { label: string; hint: string }> = {
  draft: {
    label: "Draft",
    hint: "Not submitted yet. You can edit or delete it from your profile.",
  },
  pending_payment: {
    label: "Awaiting payment",
    hint: "Complete the fee payment and this notice enters review.",
  },
  pending_review: {
    label: "Under review",
    hint: "The registry team is checking this notice.",
  },
  approved: {
    label: "Approved",
    hint: "Soon to be added to the registry.",
  },
  published: {
    label: "Published",
    hint: "This notice is on the permanent public record.",
  },
  revision_requested: {
    label: "Revision requested",
    hint: "Update the notice using the feedback below.",
  },
  rejected: {
    label: "Rejected",
    hint: "This notice was not accepted for publication.",
  },
};

function StatusPanel({ notice }: { notice: NoticePublic }) {
  const copy = STATUS_COPY[notice.status] ?? {
    label: notice.status.replace(/_/g, " "),
    hint: "",
  };
  return (
    <section
      aria-label="Notice status"
      className="mt-6 border border-border bg-secondary/40 px-4 py-3"
    >
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className="border border-border bg-card px-2 py-0.5 text-xs font-semibold uppercase tracking-wide">
          {copy.label}
        </span>
        {copy.hint && <span className="text-muted-foreground">{copy.hint}</span>}
      </p>
      {notice.reason && (
        <p className="mt-2 text-sm">
          <span className="font-medium">Review feedback:</span> {notice.reason}
        </p>
      )}
      {notice.reviewedByEmail && notice.reviewedAt && (
        <p className="mt-2 text-xs text-muted-foreground">
          Last reviewed by {notice.reviewedByEmail} on{" "}
          {formatIstDateTime(new Date(notice.reviewedAt))} IST
        </p>
      )}
      <p className="mt-2 text-xs text-muted-foreground">
        Last updated {formatIstDateTime(new Date(notice.updatedAt))} IST
      </p>
    </section>
  );
}

function PublisherLink({ notice }: { notice: NoticePublic }) {  const [profile, setProfile] = useState<{ userId: string; name: string } | null>(null);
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
        const p = await publisherProfileFn({ data: { userId: notice.ownerUserId } }).catch(() => null);
        if (p) setProfile({ userId: p.userId, name: p.name });
      }}
    >
      {notice.publisherName}
    </button>
  );
}
