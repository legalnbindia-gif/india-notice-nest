import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter, SiteMasthead } from "@/components/site/SiteFooter";
import { publicStats } from "@/lib/api/noticesFns";

const TITLE = "About — Legal Notice Board";
const DESCRIPTION =
  "Legal Notice Board publishes legal public notices online: cheaper and easier to retrieve than newspaper notices. See how many notices are in our public record.";

const WHY = [
  ["Cost", "Per line, per edition, plus agency fees", "A flat ₹100 per notice, ₹300 with an image"],
  ["Time to publish", "Days, depending on the edition", "Submitted online in minutes, then reviewed"],
  ["Finding it later", "Clippings, PDFs, or a trip to the archive", "Permanent, searchable page with a stable link"],
  ["Language", "Whatever the edition prints", "Readable in 10 Indian languages"],
  ["Corrections", "Re-book and pay again", "Correction or retraction on the same record"],
  ["Proof", "A physical copy", "A shareable link with the publication date"],
] as const;

export const Route = createFileRoute("/about")({
  staticData: { sitemap: true },
  loader: async () => publicStats(),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { publishedNotices } = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteMasthead />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          About the registry
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold leading-tight sm:text-5xl">
          Public notices, kept on the record.
        </h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
          Legal Notice Board is a permanent, searchable home for legal public notices in India.
          Notices that would otherwise live in a single newspaper edition are published here with
          a stable link, a publication date and a readable copy in ten languages.
        </p>

        <section className="mt-8 border-y border-border py-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            In the public record
          </p>
          <p className="mt-1 font-serif text-5xl font-semibold">
            {publishedNotices.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            notices held, published and readable · live count from the registry cache
          </p>
        </section>

        <section className="mt-10">
          <h2 className="font-serif text-2xl font-semibold">Why publish with us</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            A newspaper notice is printed once and then hard to find. A notice here stays put,
            costs less, and can be read by anyone with the link.
          </p>
          <div className="mt-5 overflow-x-auto border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/60 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-2 font-medium"> </th>
                  <th className="px-4 py-2 font-medium">Traditional newspaper</th>
                  <th className="px-4 py-2 font-medium">Legal Notice Board</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {WHY.map(([label, newspaper, digital]) => (
                  <tr key={label} className="bg-card align-top">
                    <th className="w-32 px-4 py-3 text-left font-medium">{label}</th>
                    <td className="px-4 py-3 text-muted-foreground">{newspaper}</td>
                    <td className="px-4 py-3">{digital}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="font-serif text-2xl font-semibold">The legal position</h2>
          <div className="mt-4 border-l-2 border-primary bg-secondary/40 p-5 text-sm leading-relaxed">
            <p>
              Many Indian statutes still require publication in a newspaper for certain notices,
              and a newspaper notice remains the legally recognised route in those cases. Legal
              Notice Board does not replace that requirement today.
            </p>
            <p className="mt-3">
              With the Digital India initiative, public records and government services are moving
              online, and digital publication is the direction of travel. We are building for that
              transition: a permanent, verifiable digital record that can sit alongside newspaper
              publication, and eventually serve as the primary record.
            </p>
            <p className="mt-3 text-muted-foreground">
              This page is general information, not legal advice. For whether a notice must be
              published in a newspaper, consult the statute that applies to you or a lawyer.
            </p>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="font-serif text-2xl font-semibold">Who runs it</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Legal Notice Board is operated by Raghavy Foundation. Notices are reviewed before
            they enter the public record, and every entry keeps its original text alongside any
            translations.
          </p>
        </section>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            to="/filings"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Browse the record
          </Link>
          <Link
            to="/post-a-notice"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent"
          >
            Post a notice
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
