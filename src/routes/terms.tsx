import { createFileRoute } from "@tanstack/react-router";
import { SiteFooter, SiteMasthead } from "@/components/site/SiteFooter";

const TITLE = "Terms & Conditions — Legal Notice Board";
const DESCRIPTION = "Terms & Conditions for Legal Notice Board, India’s public notice registry.";

export const Route = createFileRoute("/terms")({
  staticData: { sitemap: true },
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
  component: () => (
    <div className="min-h-screen bg-background text-foreground">
      <SiteMasthead />
      <main className="mx-auto max-w-3xl space-y-4 px-4 py-10 leading-relaxed">
        <h1 className="font-serif text-3xl font-semibold">Terms & Conditions</h1>
        <p>Legal Notice Board publishes public notices exactly as submitted by filers. We are not a law firm and do not give legal advice. Filers are responsible for the accuracy and legality of their notices.</p><p>Publishing a notice costs ₹100 per notice, plus ₹200 if a supporting image is attached (current demo pricing). Notices are verified before publication and form part of a permanent public record.</p><p>Newspaper-sourced notices are reproduced for reference and informational purposes only.</p><p>Questions: hello@legalnoticeboard.com</p>
      </main>
      <SiteFooter />
    </div>
  ),
});
