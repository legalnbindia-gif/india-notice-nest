import { Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";

import {
  JOURNAL_CATEGORIES,
  JOURNAL_ENTRIES,
  filterJournalEntries,
  formatJournalDate,
  getJournalCategory,
  getJournalCategoryCount,
  sortJournalEntries,
  type JournalCategoryKey,
  type JournalEntry,
  type JournalSort,
} from "@/lib/journal";
import { journalArt } from "@/lib/journal-art";
import {
  JournalFooter,
  JournalMasthead,
  JournalShell,
  useJournalTheme,
} from "./JournalChrome";

type JournalLibraryProps = {
  q: string;
  cat: JournalCategoryKey | "all";
  sort: JournalSort;
  onSearchChange: (value: string) => void;
  onCategoryChange: (category: JournalCategoryKey | "all") => void;
  onSortChange: (sort: JournalSort) => void;
  onReset: () => void;
};

type ChipDef = {
  key: JournalCategoryKey | "all";
  label: string;
  color: string;
  count: number;
};

export function JournalLibrary({
  q,
  cat,
  sort,
  onSearchChange,
  onCategoryChange,
  onSortChange,
  onReset,
}: JournalLibraryProps) {
  const { theme, toggleTheme } = useJournalTheme();

  const visible = sortJournalEntries(filterJournalEntries(JOURNAL_ENTRIES, { q, cat }), sort);

  const chipDefs: ChipDef[] = [
    { key: "all", label: "All", color: "var(--ink)", count: JOURNAL_ENTRIES.length },
    ...(
      Object.entries(JOURNAL_CATEGORIES) as [
        JournalCategoryKey,
        { name: string; colorVar: string },
      ][]
    ).map(([key, category]) => ({
      key,
      label: category.name,
      color: category.colorVar,
      count: getJournalCategoryCount(key),
    })),
  ];

  return (
    <JournalShell theme={theme}>
      <JournalMasthead
        mode="library"
        theme={theme}
        onToggleTheme={toggleTheme}
        query={q}
        onQueryChange={onSearchChange}
      />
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
                Twenty practical guides to the notices Indians actually need — name changes, lost
                documents, property diligence, business compliance and family records. What the law
                requires, what it costs, and the order to do it in.
              </p>
              <div className="herometa rise d4">
                <b>{JOURNAL_ENTRIES.length}</b> guides ·{" "}
                <b>{Object.keys(JOURNAL_CATEGORIES).length}</b> sections · reviewed Dec 2026 ·
                general information, not legal advice
              </div>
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
              <figcaption>The Notice Desk · twenty guides, six sections</figcaption>
            </figure>
          </div>

          <div className="fbar" id="sections" role="group" aria-label="Filter and sort guides">
            {chipDefs.map((chip) => (
              <button
                key={chip.key}
                type="button"
                className="chip"
                aria-pressed={cat === chip.key}
                style={{ "--cc": chip.color } as CSSProperties}
                onClick={() => onCategoryChange(chip.key)}
              >
                <i aria-hidden="true" />
                {chip.label}
                <em>{chip.count}</em>
              </button>
            ))}
            <span className="sortwrap">
              <label htmlFor="sortSel">Sort</label>
              <select
                id="sortSel"
                value={sort}
                onChange={(event) => onSortChange(event.target.value as JournalSort)}
              >
                <option value="new">Newest</option>
                <option value="old">Oldest</option>
                <option value="az">A–Z</option>
                <option value="short">Shortest read</option>
              </select>
            </span>
            <span className="count">
              {visible.length} of {JOURNAL_ENTRIES.length}
            </span>
          </div>

          {visible.length > 0 ? (
            <div className="grid">
              {visible.map((entry) => (
                <JournalCard key={entry.post.slug} entry={entry} lead={entry.meta.number === 1} />
              ))}
            </div>
          ) : (
            <div className="empty show">
              <p>Nothing in the journal matches.</p>
              <button type="button" onClick={onReset}>
                Clear search &amp; filter
              </button>
            </div>
          )}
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
