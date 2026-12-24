import { Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";

import {
  JOURNAL_ENTRIES,
  formatJournalDate,
  getJournalCategory,
  type JournalEntry,
} from "@/lib/journal";
import { journalArt } from "@/lib/journal-art";
import { JournalMasthead, JournalShell } from "./JournalChrome";

const NEWEST_FIRST = [...JOURNAL_ENTRIES].sort((a, b) =>
  b.post.date.localeCompare(a.post.date),
);

export function JournalLibrary() {
  return (
    <JournalShell>
      <JournalMasthead />
      <div className="wrap">
        <section>
          <div className="grid">
            {NEWEST_FIRST.map((entry) => (
              <JournalCard key={entry.post.slug} entry={entry} lead={entry.meta.number === 1} />
            ))}
          </div>
        </section>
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
