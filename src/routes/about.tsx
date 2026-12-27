import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Price } from "@/components/site/Price";
import { SiteFooter, SiteMasthead } from "@/components/site/SiteFooter";
import { publicStats } from "@/lib/api/noticesFns";
import {
  NOTICE_FEE,
  NOTICE_IMAGE_FEE,
  NOTICE_ORIGINAL_FEE,
  NOTICE_ORIGINAL_IMAGE_FEE,
} from "@/lib/util";

const TITLE = "About — Legal Notice Board";
const DESCRIPTION =
  "Legal Notice Board keeps a permanent, searchable digital record of legal public notices alongside newspaper publication. See the record, the languages and who reviews notices.";

const LANGUAGES =
  "English, Hindi, Marathi, Urdu, Telugu, Gujarati, Bengali, Kannada, Punjabi and Tamil";

const WHY: Array<[string, ReactNode, ReactNode]> = [
  [
    "Cost",
    "Per line, per edition, plus agency fees",
    <>
      A flat <Price current={NOTICE_FEE} original={NOTICE_ORIGINAL_FEE} /> per notice, plus{" "}
      <Price current={NOTICE_IMAGE_FEE} original={NOTICE_ORIGINAL_IMAGE_FEE} /> with an image
    </>,
  ],
  ["Finding it later", "Clippings, PDFs, or a trip to the archive", "A permanent, searchable page with a stable link"],
  ["Reading it", "Whatever language the edition prints", `${LANGUAGES}; the original text governs`],
  ["Corrections", "Re-book and pay again", "A correction or retraction appended to the same record"],
  ["Discovery", "Not searchable across editions", "Search by reference, category, state or date"],
  ["Alongside the paper", "The clipping remains the legal proof where a newspaper is required", "A dated digital record you can keep, share and cite"],
];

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

/** A value we must supply before launch. Yellow, so it cannot ship unnoticed. */
function Slot({ children }: { children: ReactNode }) {
  return (
    <mark className="bg-yellow-200 px-1 font-medium text-yellow-950">
      [{children}]
    </mark>
  );
}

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
          Legal Notice Board is a permanent, searchable record of legal public notices in India.
          Where the law requires a newspaper, publish there; keep the record here too. We are a
          complement to newspaper publication, not a substitute for it.
        </p>

        <section className="mt-8 border-y border-border py-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            In the public record
          </p>
          <p className="mt-1 font-serif text-5xl font-semibold">
            {publishedNotices.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            notices published and readable since <Slot>launch month</Slot>
          </p>
        </section>

        <section className="mt-10">
          <h2 className="font-serif text-2xl font-semibold">
            What the newspaper cannot do for you
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Newspaper publication and a permanent record solve different problems. One carries
            legal weight where the statute demands it; the other makes the notice findable after
            the edition is gone.
          </p>
          <div className="mt-5 overflow-x-auto border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/60 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-2 font-medium"> </th>
                  <th className="px-4 py-2 font-medium">Printed newspaper</th>
                  <th className="px-4 py-2 font-medium">This record</th>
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
              What the record does today: it keeps the notice's original text, a publication date
              and a stable link; it makes the notice searchable by reference, category, state and
              date; and it offers {LANGUAGES} reading copies, with the original text governing.
              Where the law requires a newspaper, the two can run together.
            </p>
            <p className="mt-3 text-muted-foreground">
              With the Digital India initiative, public records are moving online. We are built
              for that direction, but we are not waiting for it: the record is useful alongside
              the newspaper now.
            </p>
            <p className="mt-3 text-muted-foreground">
              This page is general information, not legal advice. For whether a notice must be
              published in a newspaper, consult the statute that applies to you or a lawyer.
            </p>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="font-serif text-2xl font-semibold">What we promise about the record</h2>
          <ul className="mt-3 grid max-w-2xl list-disc gap-2 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li>
              The original text is kept as submitted. Translations never replace it, and the
              original governs if they differ.
            </li>
            <li>
              Corrections and retractions are appended to the same record, never silently
              rewritten.
            </li>
            <li>
              Every entry has a stable link that outlives the news cycle of the edition it came
              from.
            </li>
            <li>
              Taking your record with you: <Slot>export policy</Slot>. If the foundation ever
              winds down: <Slot>archival or continuity arrangement</Slot>.
            </li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="font-serif text-2xl font-semibold">Who runs it</h2>
          <div className="mt-3 grid max-w-2xl gap-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              Legal Notice Board is operated by <strong className="text-foreground">Raghavy
              Foundation</strong>, a <Slot>registered trust / Section 8 company</Slot>,
              registration no. <Slot>registration number</Slot>, registered at{" "}
              <Slot>registered address</Slot>.
            </p>
            <p>
              Notices are reviewed before publication by <Slot>reviewer name(s)</Slot>,
              advocate(s) enrolled <Slot>enrollment number(s)</Slot>, against{" "}
              <Slot>the review standard applied</Slot>.
            </p>
            <p>
              Write to{" "}
              <a href="mailto:contact@raghavy.com" className="underline underline-offset-2 hover:text-foreground">
                contact@raghavy.com
              </a>{" "}
              or <Slot>phone</Slot>; we reply within <Slot>response time</Slot>.
            </p>
          </div>
        </section>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            to="/"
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
