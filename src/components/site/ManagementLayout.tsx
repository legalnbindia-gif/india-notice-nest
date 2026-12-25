import { Link } from "@tanstack/react-router";
import { type ReactNode } from "react";
import { SiteFooter, SiteMasthead } from "./SiteFooter";
import { useSessionAdmin, useSessionUser } from "@/hooks/use-session";
import { adminLogout } from "@/lib/api/authFns";
export function ManagementLayout({
  children,
  showFooter = true,
  showPublicNav = true,
  showAdvancedSearch = true,
}: {
  children: ReactNode;
  showFooter?: boolean;
  showPublicNav?: boolean;
  showAdvancedSearch?: boolean;
}) {
  const admin = useSessionAdmin();
  const user = useSessionUser();
  const showNav = Boolean(admin || user);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteMasthead showPublicNav={showPublicNav} showAdvancedSearch={showAdvancedSearch} />
      <div className="mx-auto max-w-7xl px-4">
        {showNav && (
          <nav
            aria-label="Management preview"
            className="no-print flex flex-wrap gap-5 border-b border-border py-4 text-sm"
          >
          {admin ? (
            <>
              <Link to="/admin" activeProps={{ className: "font-semibold text-primary" }}>
                Admin dashboard
              </Link>
              <Link to="/admin/approvals" activeProps={{ className: "font-semibold text-primary" }}>
                Approval queue
              </Link>
              <Link to="/admin/approved" activeProps={{ className: "font-semibold text-primary" }}>
                Approved
              </Link>
              <Link to="/admin/activity" activeProps={{ className: "font-semibold text-primary" }}>
                Activity log
              </Link>
              <Link to="/admin/transactions" activeProps={{ className: "font-semibold text-primary" }}>
                Transactions
              </Link>
              <Link to="/admin/users" activeProps={{ className: "font-semibold text-primary" }}>
                Users
              </Link>
              <Link to="/admin/insights" activeProps={{ className: "font-semibold text-primary" }}>
                Insights
              </Link>
              <Link to="/admin/team" activeProps={{ className: "font-semibold text-primary" }}>
                Admins
              </Link>
              <button
                type="button"
                className="text-left text-muted-foreground hover:text-primary"
                onClick={async () => {
                  await adminLogout();
                  window.location.href = "/admin/login";
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <Link to="/profile" activeProps={{ className: "font-semibold text-primary" }}>
              My profile
            </Link>
          )}
          </nav>
        )}
        <main className="py-8">{children}</main>
      </div>
      {showFooter && <SiteFooter />}
    </div>
  );
}
export function ManagementStats({ items }: { items: { label: string; value: string | number }[] }) {
  return (
    <div className="my-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((i) => (
        <div key={i.label} className="border border-border bg-card p-5">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{i.label}</p>
          <p className="mt-2 font-serif text-3xl font-semibold">{i.value}</p>
        </div>
      ))}
    </div>
  );
}
