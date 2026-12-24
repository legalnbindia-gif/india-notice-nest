import { createFileRoute, redirect } from "@tanstack/react-router";

// Common misspelling of /blog — keep the old plural URL working.
export const Route = createFileRoute("/blogs")({
  staticData: { sitemap: false },
  beforeLoad: () => {
    throw redirect({ to: "/blog", replace: true });
  },
});
