import { Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";

import {
  JOURNAL_ENTRIES,
  formatJournalDate,
  getJournalCategory,
  type JournalEntry,
} from "@/lib/journal";
import { journalArt } from "@/lib/journal-art";
import { JournalFooter, JournalMasthead, JournalShell } from "./JournalChrome";

const NEWEST_FIRST = [...JOURNAL_ENTRIES].sort((a, b) =>
  b.post.date.localeCompare(a.post.date),
);

export function JournalLibrary() {
  return (
    <JournalShell>
      <JournalMasthead />
      <div className="wrap">
        <section>
          <div className="hero">
            <div>
              <div className="kicker rise d1">Reviewed by the Notice Desk · December 2026</div>
              <h1 className="rise d2">
                Public notices,
                <br />
                <em>explained properly.</em>
              </h1>
              <p className="stand rise d3">
                Practical guides to the notices Indians actually need — name changes, lost
                documents, property diligence, business compliance and family records. What the
                law requires, what it costs, and the order to do it in.
              </p>
            </div>
            <figure className="heroart rise d3">
              <div
                dangerouslySetInnerHTML={{
                  __html: journalArt(
                    0,
                    "A printer's desk with gazette pages, stamp, pen and magnifying glass",
                  ),
                }}
              />
              <figcaption>The Notice Desk</figcaption>
            </figure>
          </div>

          <div className="grid">
            {NEWEST_FIRST.map((entry) => (
              <JournalCard key={entry.post.slug} entry={entry} lead={entry.meta.number === 1} />
            ))}
          </div>
        </section>
        <JournalFooter />
      </div>
    </JournalShell>
  );
}

function JournalCard({ entry, lead }: { entry: JournalEntry; lead: boolean }) {
  const category = getJournalCategory(entry);
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: entry.post.slug }}
      className={`card in${lead ? " lead" : ""}`}
      style={{ "--sec": category.colorVar } as CSSProperties}
    >
      <div
        className="cimg"
        dangerouslySetInnerHTML={{
          __html: journalArt(entry.meta.number, entry.meta.illustrationAlt),
        }}
      />
      <div className="cbody">
        <span className="ctag">
          <span className="fol">№ {String(entry.meta.number).padStart(2, "0")}</span>
          <span className="cat">{category.name}</span>
        </span>
        <h3>{entry.post.title}</h3>
        <p className="cdek">{entry.post.description}</p>
        <span className="cmeta">
          <span>{formatJournalDate(entry.post.date)}</span>
          <span>{entry.readMinutes} min read</span>
        </span>
      </div>
    </Link>
  );
}
