import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SiteMasthead } from "@/components/site/SiteFooter";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const signup = mode === "signup";
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const password = String(data.get("password") ?? "");
    if (signup && password.length < 8)
      return setError("Use at least 8 characters for your password.");
    if (signup && password !== String(data.get("confirm") ?? ""))
      return setError("The passwords don’t match.");
    setError("");
    toast.info("Accounts are coming soon — this is a preview, nothing was saved.");
  }
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteMasthead />
      <main className="mx-auto grid max-w-5xl gap-10 px-4 py-12 lg:grid-cols-2 lg:py-20">
        <section className="hidden border-r border-border pr-12 lg:block">
          <p className="smallcaps text-xs text-primary">A permanent public record</p>
          <h2 className="mt-5 font-serif text-5xl leading-tight">
            Your notices.
            <br />
            One trusted place.
          </h2>
          <p className="mt-6 text-muted-foreground">
            Publish with clarity, follow every review, and keep a complete record of your filings.
          </p>
          <ul className="mt-8 space-y-5 text-sm">
            <li>01 · Manage notices and publication history</li>
            <li>02 · Track approvals and previous transactions</li>
            <li>03 · Preserve originals with linked corrections</li>
          </ul>
          <p className="mt-10 text-xs text-muted-foreground">
            Preview only — no account is created and no personal information is saved.
          </p>
        </section>
        <section className="border border-border bg-card p-6 sm:p-9">
          <h1 className="font-serif text-3xl font-semibold">
            {signup ? "Create your account" : "Log in"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {signup
              ? "Publish and manage your public notices in one place."
              : "Welcome back to Legal Notice Board."}
          </p>
          <form onSubmit={submit} className="mt-8 grid gap-4">
            {signup && (
              <div className="grid gap-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" name="name" required autoComplete="name" />
              </div>
            )}
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required autoComplete="email" />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <button
                  type="button"
                  aria-pressed={showPassword}
                  className="text-xs text-primary underline"
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? "Hide password" : "Show password"}
                </button>
              </div>
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete={signup ? "new-password" : "current-password"}
              />
            </div>
            {signup && (
              <div className="grid gap-2">
                <Label htmlFor="confirm">Confirm password</Label>
                <Input
                  id="confirm"
                  name="confirm"
                  type="password"
                  required
                  autoComplete="new-password"
                />
              </div>
            )}
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" size="lg">
              {signup ? "Sign up" : "Log in"}
            </Button>
          </form>
          <p className="mt-6 text-sm text-muted-foreground">
            {signup ? "Already have an account? " : "New here? "}
            <Link
              to={signup ? "/login" : "/signup"}
              className="font-medium text-primary hover:underline"
            >
              {signup ? "Log in" : "Create an account"}
            </Link>
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            By continuing you agree to our{" "}
            <Link to="/terms" className="underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="underline">
              Privacy Policy
            </Link>
            .
          </p>
          <p className="mt-6 border-t border-border pt-4 text-xs text-muted-foreground">
            Accounts are not enabled in this preview.{" "}
            <Link to="/profile" className="text-primary underline">
              Explore the fictional profile
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
