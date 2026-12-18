import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/registry/$noticeId")({
  staticData: { sitemap: false },
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/demo/registry/$noticeId", params });
  },
});
