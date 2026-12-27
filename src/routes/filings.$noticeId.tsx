import { createFileRoute, notFound } from "@tanstack/react-router";
import { FilingNotice } from "@/components/site/FilingNotice";
import { getNoticeById, type NoticePublic } from "@/lib/api/noticesFns";

export const Route = createFileRoute("/filings/$noticeId")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>): { read?: 1 } =>
    Number(search["read"]) === 1 ? { read: 1 } : {},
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
  const { read } = Route.useSearch();
  return <FilingNotice notice={notice} initiallyExpanded={read === 1} />;
}
