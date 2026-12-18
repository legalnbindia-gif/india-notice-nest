import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/advanced-search")({
  staticData: { sitemap: false },
  beforeLoad: () => {
    throw redirect({ to: "/demo/advanced-search", replace: true });
  },
});
