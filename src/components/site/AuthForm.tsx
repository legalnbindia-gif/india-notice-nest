import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { CircleCheckBig, FileSearch, Landmark, ScrollText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginUser, signupUser, type SessionUser } from "@/lib/server/authFns";

export function AuthForm({
  mode,
  redirectTo = "/profile",
}: {
  mode: "login" | "signup";
  redirectTo?: string;
}) {
  const signup = mode === "signup";
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "");
    const password = String(data.get("password") ?? "");
    if (signup && password.length < 8)
      return setError("Use at least 8 characters for your password.");
    if (signup && password !== String(data.get("confirm") ?? ""))
      return setError("The passwords don't match.");
    setError("");
    setBusy(true);
    try {
      const user: SessionUser = signup
        ? await signupUser({
            data: {
              email,
              password,
              name: String(data.get("name") ?? ""),
            },
          })
        : await loginUser({ data: { email, password } });
      navigate({ to: redirectTo });
      void user;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteTopBar />
      <main className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-12 px-4 py-12 lg:grid-cols-[1.1fr_1fr]">
        <section className="hidden lg:block">
          <p className="smallcaps text-xs text-primary">A permanent public record</p>
          <h2 className="mt-5 font-serif text-5xl leading-tight">
            Your notices.
            <br />
            One trusted place.
          </h2>
          <p className="mt-6 max-w-md leading-relaxed text-muted-foreground">
            Publish with clarity, follow every review, and keep a complete record of your filings —
            verified before they join the permanent record.
          </p>
          <ul className="mt-10 space-y-5 text-sm">
            <AuthPoint
              icon={<FileSearch className="h-4 w-4" />}
              title="Track every submission"
              text="Follow your notice from payment to publication."
            />
            <AuthPoint
              icon={<ScrollText className="h-4 w-4" />}
              title="Immutability you can rely on"
              text="Published originals are never altered — corrections are linked notices."
            />
            <AuthPoint
              icon={<Landmark className="h-4 w-4" />}
              title="A registry-grade record"
              text="Multilingual, searchable, and permanently citable."
            />
          </ul>
        </section>

        <section className="border border-foreground/20 bg-card p-6 shadow-sm sm:p-9">
          <div className="flex items-center gap-3">
            <CircleCheckBig className="h-5 w-5 text-seal" />
            <p className="smallcaps text-xs text-primary">
              {signup ? "Create your account" : "Account login"}
            </p>
          </div>
          <h1 className="mt-4 font-serif text-3xl font-semibold">
            {signup ? "Join the notice board" : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {signup
              ? "Publish and manage your public notices in one place."
              : "Log in to manage your notices and payments."}
          </p>

          <form onSubmit={submit} className="mt-8 grid gap-4" noValidate>
            {signup && (
              <div className="grid gap-2">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  name="name"
                  required
                  autoComplete="name"
                  placeholder="e.g. Adv. Priya Sundaram"
                />
              </div>
            )}
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
              />
              {signup && (
                <p className="text-xs text-muted-foreground">
                  This email becomes the public contact on notices you publish.
                </p>
              )}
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
                <Input id="confirm" name="confirm" type="password" required autoComplete="new-password" />
              </div>
            )}
            {error && (
              <p role="alert" className="border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" size="lg" disabled={busy} className="mt-2">
              {busy ? "Please wait…" : signup ? "Create account" : "Log in"}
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
          <p className="mt-4 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
            By continuing you agree to our{" "}
            <Link to="/terms" className="underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="underline">
              Privacy Policy
            </Link>
            . Notices you publish display your login email as the public contact.
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            Registry staff?{" "}
            <Link to="/admin/login" className="text-primary underline">
              Sign in to the administration console
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}

function SiteTopBar() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-border px-4 sm:px-8">
      <Link to="/" className="font-serif text-lg font-semibold">
        Legal Notice Board
      </Link>
      <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
        Back to the registry
      </Link>
    </header>
  );
}

function AuthPoint({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <li className="flex items-start gap-4">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border border-border bg-secondary text-primary">
        {icon}
      </span>
      <div>
        <p className="font-medium">{title}</p>
        <p className="mt-1 text-muted-foreground">{text}</p>
      </div>
    </li>
  );
}
