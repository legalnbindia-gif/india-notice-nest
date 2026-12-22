import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "@/components/site/AuthForm";

const TITLE = "Log in — Legal Notice Board";
const DESCRIPTION = "Log in to Legal Notice Board to publish and manage public notices across India.";

export const Route = createFileRoute("/login")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { redirect?: string } => {
    // Only same-site paths are accepted, never an external URL.
    const redirect = typeof s["redirect"] === "string" ? s["redirect"] : "";
    return redirect.startsWith("/") && !redirect.startsWith("//") ? { redirect } : {};
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { redirect } = Route.useSearch();
  return <AuthForm mode="login" redirectTo={redirect ?? "/profile"} />;
}
