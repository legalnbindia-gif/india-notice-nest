import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { NOTICE_PRICE_INR } from "@/lib/registry-demo";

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

export function JournalShell({ children }: { children: ReactNode }) {
  return (
    <div className="journal">
      <JournalDefs />
      {children}
    </div>
  );
}

export function JournalMasthead() {
  return (
    <header className="mast">
      <Link className="brand" to="/blog">
        <b>THE NOTICE JOURNAL</b>
        <span>Legal Notice Board · Guides for the public record</span>
      </Link>
      <Link className="postcta" to="/post-a-notice">
        Post a notice
        <span>&nbsp;· ₹{NOTICE_PRICE_INR}</span>
      </Link>
    </header>
  );
}

export function JournalFooter() {
  return (
    <footer>
      <div className="fgrid">
        <div className="fcol" style={{ maxWidth: 420 }}>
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
