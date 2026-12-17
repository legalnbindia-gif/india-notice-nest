import { Link } from "@tanstack/react-router";
import { type ReactNode } from "react";
import { SiteFooter, SiteMasthead } from "./SiteFooter";
import { useManagement } from "./ManagementProvider";
export function ManagementLayout({ children }: { children: ReactNode }) {
  const { ready } = useManagement();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteMasthead />
      <div className="mx-auto max-w-7xl px-4">
        <p
          role="status"
          className="mt-5 border border-primary/20 bg-primary/5 px-4 py-3 text-xs leading-relaxed"
        >
          {ready ? "Interactive preview" : "Loading preview"} — fictional accounts, notices and
          transactions. No real sign-in, payments or publication. Changes reset on refresh.
        </p>
        <nav
          aria-label="Management preview"
          className="flex flex-wrap gap-5 border-b border-border py-4 text-sm"
        >
          <Link to="/profile" activeProps={{ className: "font-semibold text-primary" }}>
            My profile
          </Link>
          <Link to="/admin" activeProps={{ className: "font-semibold text-primary" }}>
            Admin dashboard
          </Link>
          <Link to="/admin/approvals" activeProps={{ className: "font-semibold text-primary" }}>
            Approval queue
          </Link>
        </nav>
        <main className="py-8">{children}</main>
      </div>
      <SiteFooter />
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
