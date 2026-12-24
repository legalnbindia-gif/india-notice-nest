import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import { JOURNAL_CATEGORIES, type JournalCategoryKey } from "@/lib/journal-meta";
import { NOTICE_PRICE_INR } from "@/lib/registry-demo";

export type JournalTheme = "paper" | "night";

export function useJournalTheme(): {
  theme: JournalTheme;
  toggleTheme: () => void;
} {
  const [theme, setTheme] = useState<JournalTheme>("paper");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("lnb-journal-theme");
      if (saved === "night" || saved === "paper") setTheme(saved);
    } catch {
      // Storage can be unavailable in privacy modes; default paper stays.
    }
  }, []);

  const toggleTheme = () => {
    setTheme((previous) => {
      const next: JournalTheme = previous === "night" ? "paper" : "night";
      try {
        localStorage.setItem("lnb-journal-theme", next);
      } catch {
        // Ignore storage errors; the toggle still works for this visit.
      }
      return next;
    });
  };

  return { theme, toggleTheme };
}

/** SVG filter/pattern definitions referenced by the illustration builders. */
export function JournalDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <filter id="gr">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .5 0" />
        </filter>
        <pattern id="ht" width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M0 8L8 0" stroke="#26211a" strokeWidth="1" opacity=".22" />
        </pattern>
      </defs>
    </svg>
  );
}

export function JournalShell({ theme, children }: { theme: JournalTheme; children: ReactNode }) {
  return (
    <div className="journal" data-theme={theme}>
      <JournalDefs />
      {children}
    </div>
  );
}

type JournalMastheadProps = {
  mode: "library" | "article";
  theme: JournalTheme;
  onToggleTheme: () => void;
  /** Controlled search value for the library (URL-backed). */
  query?: string;
  onQueryChange?: (value: string) => void;
  /** Article view submits the search to the library. */
  onSearchSubmit?: (value: string) => void;
};

export function JournalMasthead({
  mode,
  theme,
  onToggleTheme,
  query,
  onQueryChange,
  onSearchSubmit,
}: JournalMastheadProps) {
  const [draft, setDraft] = useState("");
  const isLibrary = mode === "library";
  const inputValue = isLibrary ? (query ?? "") : draft;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const active = document.activeElement as HTMLElement | null;
      const tag = active?.tagName.toLowerCase() ?? "";
      if (tag === "input" || tag === "textarea" || tag === "select" || active?.isContentEditable) {
        return;
      }
      const input = document.getElementById("journal-search") as HTMLInputElement | null;
      if (!input) return;
      event.preventDefault();
      input.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="mast">
      <Link className="brand" to="/blog">
        <b>THE NOTICE JOURNAL</b>
        <span>Legal Notice Board · Guides for the public record</span>
      </Link>
      <nav className="mnav" aria-label="Journal navigation">
        {isLibrary ? (
          <Link to="/blog" className="on" aria-current="page">
            Library
          </Link>
        ) : (
          <Link to="/blog">Library</Link>
        )}
        {isLibrary ? (
          <a href="#sections">Sections</a>
        ) : (
          <Link to="/blog" hash="sections">
            Sections
          </Link>
        )}
        <Link to="/about">About ↗</Link>
      </nav>
      <form
        className="msearch"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          if (isLibrary) {
            const input = document.getElementById("journal-search") as HTMLInputElement | null;
            input?.blur();
            return;
          }
          onSearchSubmit?.(draft.trim());
        }}
      >
        <input
          id="journal-search"
          type="search"
          placeholder="Search twenty guides…"
          aria-label="Search guides"
          value={inputValue}
          onChange={(event) => {
            const value = event.target.value;
            if (isLibrary) onQueryChange?.(value);
            else setDraft(value);
          }}
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            if (isLibrary) onQueryChange?.("");
            else setDraft("");
            event.currentTarget.blur();
          }}
        />
        <kbd aria-hidden="true">/</kbd>
      </form>
      <button
        type="button"
        className="themebtn"
        aria-pressed={theme === "night"}
        title="Toggle reading light"
        onClick={onToggleTheme}
      >
        {theme === "night" ? "☀ Paper" : "☾ Lamplight"}
      </button>
      <Link className="postcta" to="/post-a-notice">
        Post a notice
        <span>&nbsp;· ₹{NOTICE_PRICE_INR}</span>
      </Link>
    </header>
  );
}

export function JournalFooter() {
  const categories = Object.entries(JOURNAL_CATEGORIES) as [
    JournalCategoryKey,
    { name: string; colorVar: string },
  ][];

  return (
    <footer>
      <div className="fgrid">
        <div className="fcol">
          <b>Sections</b>
          {categories.map(([key, category]) => (
            <Link key={key} to="/blog" search={{ cat: key }} viewTransition={false}>
              {category.name}
            </Link>
          ))}
        </div>
        <div className="fcol">
          <b>The registry</b>
          <Link to="/">Browse the record ↗</Link>
          <Link to="/post-a-notice">Post a notice ↗</Link>
          <Link to="/about">About &amp; legal position ↗</Link>
        </div>
        <div className="fcol" style={{ maxWidth: 340 }}>
          <b>A standing note</b>
          <span className="fnote">
            General information, not legal advice. Where a statute requires publication in a newspaper,
            that requirement stands — a Legal Notice Board record sits alongside it, permanently.
          </span>
        </div>
      </div>
      <div className="colo">
        <span>Set in Newsreader &amp; IBM Plex Mono · Illustrations drawn in-house, risograph style</span>
        <span>© 2026 Legal Notice Board · Raghavy Foundation, Bengaluru</span>
      </div>
    </footer>
  );
}

export function JournalSlip({ message }: { message: string }) {
  return (
    <div className={`slip${message ? " show" : ""}`} role="status" aria-live="polite">
      {message}
    </div>
  );
}
