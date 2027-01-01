import { Link } from "@tanstack/react-router";
import { useSessionUser } from "@/hooks/use-session";
import { SocialLinks } from "./SocialLinks";

export function SiteFooter() {
  return (
    <footer className="no-print mt-12 border-t-4 border-double border-foreground bg-secondary/40">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <Link to="/" aria-label="Legal Notice Board — home" className="inline-block">
            <img
              src="/brand/legal-notice-board-logo.png"
              alt="Legal Notice Board — Indian public notices"
              width={912}
              height={480}
              className="h-auto w-44 sm:w-48"
            />
          </Link>
          <p className="mt-2 text-sm text-muted-foreground">
            India’s permanent, searchable public notice record — complementing newspaper
            publication, not replacing it.
          </p>
        </div>
        <nav aria-label="Registry" className="grid content-start gap-2 text-sm">
          <Link to="/" className="hover:underline">
            Recent notices
          </Link>
          <Link to="/advanced-search" className="hover:underline">
            Advanced search
          </Link>
          <Link to="/blog" className="hover:underline">
            Blog
          </Link>
          <Link to="/about" className="hover:underline">
            About
          </Link>
          <Link to="/post-a-notice" className="hover:underline">
            Post a notice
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
          <a href="mailto:contact@raghavy.com" className="hover:underline">
            contact@raghavy.com
          </a>
          <SocialLinks className="mt-2" />
        </div>
      </div>
      <p className="border-t border-border px-4 py-4 text-center text-xs text-muted-foreground">
        Legal Notice Board publishes notices as submitted and is not a legal adviser. © {2026} Legal
        Notice Board.
      </p>
    </footer>
  );
}

export function SiteMasthead({
  showPublicNav = true,
  showAdvancedSearch = true,
}: {
  showPublicNav?: boolean;
  showAdvancedSearch?: boolean;
}) {
  const user = useSessionUser();
  return (
    <header className="no-print mx-auto max-w-7xl px-4 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-foreground/20 pb-2 text-xs">
        <Link to="/" aria-label="Legal Notice Board — home" className="block shrink-0">
          <img
            src="/brand/legal-notice-board-logo.png"
            alt="Legal Notice Board — Indian public notices"
            width={912}
            height={480}
            className="h-16 w-auto sm:h-20"
          />
        </Link>
        {showPublicNav && (
          <nav className="flex flex-wrap gap-3 text-muted-foreground">
            {showAdvancedSearch && (
              <Link to="/" className="hover:text-foreground">
                Search
              </Link>
            )}
            {user === null && (
              <>
                <Link to="/login" className="hover:text-foreground">
                  Log in
                </Link>
                <Link to="/signup" className="hover:text-foreground">
                  Sign up
                </Link>
              </>
            )}
            {user && (
              <Link to="/profile" className="hover:text-foreground">
                My profile
              </Link>
            )}
          </nav>
        )}
      </div>
      <div className="border-b-4 border-double border-foreground pt-1" />
    </header>
  );
}
