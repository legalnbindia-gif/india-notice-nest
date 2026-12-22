import { createFileRoute, redirect } from "@tanstack/react-router";

// The homepage is the registry. This URL stays as a redirect so old links keep
// working; individual notice pages remain at /filings/$noticeId.
export const Route = createFileRoute("/filings/")({
  staticData: { sitemap: false },
  beforeLoad: () => {
    throw redirect({ to: "/", replace: true });
  },
});
