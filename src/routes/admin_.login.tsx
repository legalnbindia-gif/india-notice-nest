import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminLogin } from "@/lib/api/authFns";

const TITLE = "Admin login — Legal Notice Board";

export const Route = createFileRoute("/admin_/login")({
  validateSearch: (s: Record<string, unknown>): { first?: string } =>
    String(s["first"] ?? "") === "1" ? { first: "1" } : {},
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const firstRun = search.first === "1";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setError("");
    setBusy(true);
    try {
      if (firstRun) {
        const { adminSignup } = await import("@/lib/api/authFns");
        await adminSignup({
          data: {
            email: String(data.get("email") ?? ""),
            password: String(data.get("password") ?? ""),
          },
        });
      } else {
        await adminLogin({
          data: {
            email: String(data.get("email") ?? ""),
            password: String(data.get("password") ?? ""),
          },
        });
      }
      // Full document navigation: the SSR request carries the new session
      // cookie, so the console never renders its signed-out state first.
      navigate({ to: "/admin", reloadDocument: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary px-4 text-foreground">
      <main className="w-full max-w-md border border-foreground/20 bg-card p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <p className="smallcaps text-xs text-primary">Administration console</p>
        </div>
        <h1 className="mt-4 font-serif text-3xl font-semibold">
          {firstRun ? "Create the first admin" : "Administrator sign-in"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {firstRun
            ? "No administrator exists yet. The first account created here becomes the registry administrator."
            : "Restricted area. All actions are recorded in the registry activity log."}
        </p>
        <form onSubmit={submit} className="mt-8 grid gap-4" noValidate>
          <div className="grid gap-2">
            <Label htmlFor="admin-email">Email or username</Label>
            <Input
              id="admin-email"
              name="email"
              type="text"
              required
              autoComplete="username"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="admin-password">
              {firstRun ? "Choose a password (10+ characters)" : "Password"}
            </Label>
            <Input
              id="admin-password"
              name="password"
              type="password"
              required
              autoComplete={firstRun ? "new-password" : "current-password"}
            />
          </div>
          {error && (
            <p
              role="alert"
              className="border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          <Button type="submit" size="lg" disabled={busy}>
            {busy ? "Please wait…" : firstRun ? "Create admin account" : "Sign in"}
          </Button>
        </form>
        <p className="mt-6 text-xs text-muted-foreground">
          Not an administrator?{" "}
          <Link to="/login" className="text-primary underline">
            Use the public login
          </Link>
        </p>
      </main>
    </div>
  );
}
