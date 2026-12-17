import { Link } from "@tanstack/react-router";
import { NOTICE_PRICE_INR } from "@/lib/registry-demo";

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t-4 border-double border-foreground bg-secondary/40">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="font-serif text-xl font-bold uppercase">Legal Notice Board</p>
          <p className="mt-2 text-sm text-muted-foreground">
            India’s permanent, searchable public notice record. Publishing a notice costs ₹
            {NOTICE_PRICE_INR} per notice.
          </p>
        </div>
        <nav aria-label="Registry" className="grid content-start gap-2 text-sm">
          <Link to="/" className="hover:underline">
            Recent notices
          </Link>
          <Link to="/advanced-search" className="hover:underline">
            Advanced search
          </Link>
          <Link to="/post-a-notice" className="hover:underline">
            Post a notice · ₹{NOTICE_PRICE_INR}
          </Link>
          <Link to="/profile" className="hover:underline">
            My profile · preview
          </Link>
          <Link to="/admin" className="hover:underline">
            Admin · preview
          </Link>
          <Link to="/login" className="hover:underline">
            Log in
          </Link>
          <Link to="/signup" className="hover:underline">
            Sign up
          </Link>
        </nav>
        <div className="grid content-start gap-2 text-sm">
          <Link to="/terms" className="hover:underline">
            Terms &amp; Conditions
          </Link>
          <Link to="/privacy" className="hover:underline">
            Privacy Policy
          </Link>
          <a href="mailto:hello@legalnoticeboard.com" className="hover:underline">
            hello@legalnoticeboard.com
          </a>
        </div>
      </div>
      <p className="border-t border-border px-4 py-4 text-center text-xs text-muted-foreground">
        Legal Notice Board publishes notices as submitted and is not a legal adviser. © {2026} Legal
        Notice Board.
      </p>
    </footer>
  );
}

export function SiteMasthead() {
  return (
    <header className="mx-auto max-w-7xl px-4 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-foreground/20 pb-2 text-xs">
        <Link to="/" className="font-serif text-xl font-bold uppercase sm:text-2xl">
          Legal Notice Board
        </Link>
        <nav className="flex flex-wrap gap-3 text-muted-foreground">
          <Link to="/advanced-search" className="hover:text-foreground">
            Advanced search
          </Link>
          <Link to="/profile" className="hover:text-foreground">
            My profile
          </Link>
          <Link to="/login" className="hover:text-foreground">
            Log in
          </Link>
          <Link to="/signup" className="hover:text-foreground">
            Sign up
          </Link>
        </nav>
      </div>
      <div className="border-b-4 border-double border-foreground pt-1" />
    </header>
  );
}
