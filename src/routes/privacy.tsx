import { createFileRoute } from "@tanstack/react-router";
import { SiteFooter, SiteMasthead } from "@/components/site/SiteFooter";

const TITLE = "Privacy Policy — Legal Notice Board";
const DESCRIPTION = "Privacy Policy for Legal Notice Board, India’s public notice registry.";

export const Route = createFileRoute("/privacy")({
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
        <h1 className="font-serif text-3xl font-semibold">Privacy Policy</h1>
        <p>We count basic visit statistics for every visitor: pages visited, where visitors came from, country, browser, operating system and device type, time on page, page speed, errors and clicks. This uses no cookies, stores nothing on your device, does not keep IP addresses and does not identify you. We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal. Detailed data is kept for 90 days and daily summaries for a year. Lovable collects this data for us. <a className="underline" href="https://lovable.dev/privacy">Lovable’s privacy policy</a> explains how it handles it.</p><p>Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.</p><p>Your chosen reading language is saved in your browser’s local storage. Sign-up and log-in forms are previews and do not store anything yet.</p><p>Contact: hello@legalnoticeboard.com</p>
      </main>
      <SiteFooter />
    </div>
  ),
});
