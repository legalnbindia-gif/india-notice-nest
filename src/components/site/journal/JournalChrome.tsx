import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { NOTICE_FEE, NOTICE_ORIGINAL_FEE } from "@/lib/util";
import { Price } from "../Price";
import { SiteFooter } from "../SiteFooter";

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
    <>
      <div className="journal">
        <JournalDefs />
        {children}
      </div>
      <SiteFooter />
    </>
  );
}

export function JournalMasthead() {
  return (
    <header className="mast">
      <Link className="brand" to="/blog">
        <img
          src="/brand/legal-notice-board-emblem.png"
          alt=""
          width={253}
          height={331}
          className="h-8 w-auto"
        />
        <span>Legal Notice Board</span>
      </Link>
      <Link className="postcta" to="/post-a-notice">
        Post a notice
        <span>
          &nbsp;·&nbsp;
          <Price
            current={NOTICE_FEE}
            original={NOTICE_ORIGINAL_FEE}
            currentClassName="price-now"
            originalClassName="price-was"
          />
        </span>
      </Link>
    </header>
  );
}

export function JournalSlip({ message }: { message: string }) {
  return (
    <div className={`slip${message ? " show" : ""}`} role="status" aria-live="polite">
      {message}
    </div>
  );
}
