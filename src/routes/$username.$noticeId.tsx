import { createFileRoute, notFound } from "@tanstack/react-router";
import { FilingNotice } from "@/components/site/FilingNotice";
import { getNoticeById, type NoticePublic } from "@/lib/api/noticesFns";

// Pretty public notice URL: /{publisher-username}/{reference}
export const Route = createFileRoute("/$username/$noticeId")({
  staticData: { sitemap: false },
  loader: async ({ params }) => {
    const notice = await getNoticeById({ data: { id: params.noticeId } });
    if (!notice) throw notFound();
    return { notice };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.notice.title} — Legal Notice Board` : "Notice — Legal Notice Board" },
      {
        name: "robots",
        content: loaderData?.notice.status === "published" ? "index,follow" : "noindex",
      },
    ],
  }),
  component: NoticePage,
});

function NoticePage() {
  const { notice } = Route.useLoaderData() as { notice: NoticePublic };
  return <FilingNotice notice={notice} />;
}
