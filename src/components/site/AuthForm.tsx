import { Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Eye, EyeOff, FileClock, Info, Layers, ShieldCheck } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Seal, Wordmark } from "@/components/site/Seal";

type Mode = "login" | "signup";

const BENEFITS = [
  { icon: Layers, text: "Manage every notice and its publication history" },
  { icon: FileClock, text: "Track approvals and past transactions as they happen" },
  { icon: ShieldCheck, text: "Originals are preserved, with corrections linked" },
];

export function AuthForm({ mode }: { mode: Mode }) {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <AuthAside />
      <main className="flex flex-1 flex-col">
        <AuthTopBar />
        <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
          <AuthPanel mode={mode} />
        </div>
      </main>
    </div>
  );
}

function AuthTopBar() {
  return (
    <div className="flex items-center justify-between gap-4 px-4 pt-5 sm:px-8">
      <Link to="/" className="lg:invisible" aria-label="Legal Notice Board home">
        <Wordmark />
      </Link>
      <Link
        to="/"
        className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to notices
      </Link>
    </div>
  );
}

function AuthAside() {
  return (
    <aside className="relative hidden w-[46%] max-w-2xl flex-col justify-between overflow-hidden bg-ink px-12 py-10 text-primary-foreground lg:flex">
      <Link to="/" className="flex items-center gap-3" aria-label="Legal Notice Board home">
        <Seal className="h-10 w-10 text-brass" />
        <span className="flex flex-col leading-none">
          <span className="font-serif text-xl font-semibold tracking-tight">Legal Notice Board</span>
          <span className="smallcaps mt-1 text-xs text-primary-foreground/60">
            India · Public record
          </span>
        </span>
      </Link>

      <div className="flex flex-col gap-10 py-12">
        <div className="flex flex-col gap-5">
          <p className="smallcaps text-sm text-brass">A permanent public record</p>
          <h2 className="font-serif text-5xl leading-[1.05] text-balance xl:text-6xl">
            Your notices. <span className="italic text-primary-foreground/70">One trusted place.</span>
          </h2>
          <p className="max-w-md leading-relaxed text-primary-foreground/70">
            Publish with clarity, follow every review, and keep a complete record of your filings.
          </p>
        </div>

        <ul className="flex flex-col gap-4">
          {BENEFITS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm text-primary-foreground/85">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary-foreground/20">
                <Icon className="h-4 w-4 text-brass" aria-hidden="true" />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>

      <figure
        aria-label="Example of a published notice"
        className="relative -mb-24 max-w-md rotate-[-2deg] rounded-sm bg-card p-6 text-card-foreground shadow-2xl"
      >
        <div className="flex items-center justify-between border-b-4 border-double border-foreground pb-2">
          <span className="smallcaps text-xs font-semibold">Public Notice</span>
          <span className="font-mono text-xs text-muted-foreground">LNB-2026-04817</span>
        </div>
        <p className="mt-3 font-serif text-sm leading-relaxed">
          Notice is hereby given that my client intends to purchase the property described in the
          schedule below. Any person having a claim may write within 14 days of this notice.
        </p>
        <figcaption className="mt-4 flex items-center gap-2 pb-20 text-xs text-muted-foreground">
          <Check className="h-3.5 w-3.5 text-seal" aria-hidden="true" />
          Verified and published · Mumbai, Maharashtra
        </figcaption>
      </figure>
    </aside>
  );
}

function AuthPanel({ mode }: { mode: Mode }) {
  const signup = mode === "signup";
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const hintId = useId();
  const errorId = useId();
  const longEnough = password.length >= 8;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (signup && !longEnough) return setError("Use at least 8 characters for your password.");
    if (signup && password !== String(data.get("confirm") ?? ""))
      return setError("The passwords don’t match.");
    setError("");
    toast.info("Accounts are coming soon — this is a preview, nothing was saved.");
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-8">
      <ModeSwitch mode={mode} />

      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-4xl font-semibold text-balance">
          {signup ? "Create your account" : "Welcome back"}
        </h1>
        <p className="leading-relaxed text-muted-foreground">
          {signup
            ? "Publish and manage your public notices in one place."
            : "Log in to manage your notices and filings."}
        </p>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-5">
        {signup && (
          <Field label="Full name" id="name">
            <Input
              id="name"
              name="name"
              required
              autoComplete="name"
              placeholder="Priya Sharma"
              className="h-11 bg-card"
            />
          </Field>
        )}
        <Field label="Email" id="email">
          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="h-11 bg-card"
          />
        </Field>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            {!signup && (
              <button
                type="button"
                className="text-xs text-primary hover:underline"
                onClick={() => toast.info("Password reset is coming soon in this preview.")}
              >
                Forgot password?
              </button>
            )}
          </div>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={signup ? "new-password" : "current-password"}
              aria-describedby={cn(signup && hintId, error && errorId) || undefined}
              aria-invalid={Boolean(error) || undefined}
              className="h-11 bg-card pr-11"
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {signup && (
            <p
              id={hintId}
              className={cn(
                "flex items-center gap-1.5 text-xs transition-colors",
                longEnough ? "text-seal" : "text-muted-foreground",
              )}
            >
              <Check
                className={cn("h-3.5 w-3.5", !longEnough && "opacity-40")}
                aria-hidden="true"
              />
              At least 8 characters
            </p>
          )}
        </div>

        {signup && (
          <Field label="Confirm password" id="confirm">
            <Input
              id="confirm"
              name="confirm"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              className="h-11 bg-card"
            />
          </Field>
        )}

        {error && (
          <p
            id={errorId}
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        )}

        <Button type="submit" size="lg" className="h-11 w-full text-base">
          {signup ? "Create account" : "Log in"}
        </Button>
      </form>

      <div className="flex flex-col gap-4 text-sm">
        <p className="text-muted-foreground">
          {signup ? "Already have an account? " : "New to Legal Notice Board? "}
          <Link
            to={signup ? "/login" : "/signup"}
            className="font-medium text-primary hover:underline"
          >
            {signup ? "Log in" : "Create an account"}
          </Link>
        </p>
        {signup && (
          <p className="text-xs leading-relaxed text-muted-foreground">
            By creating an account you agree to our{" "}
            <Link to="/terms" className="underline hover:text-foreground">
              Terms
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="underline hover:text-foreground">
              Privacy Policy
            </Link>
            .
          </p>
        )}
      </div>

      <p className="flex gap-2.5 rounded-md bg-secondary px-3.5 py-3 text-xs leading-relaxed text-secondary-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span>
          Accounts aren&apos;t enabled in this preview, so nothing you enter is saved.{" "}
          <Link to="/profile" className="font-medium text-primary underline-offset-2 hover:underline">
            Explore a sample profile
          </Link>
        </span>
      </p>
    </div>
  );
}

function ModeSwitch({ mode }: { mode: Mode }) {
  const tabs: { to: "/login" | "/signup"; label: string; active: boolean }[] = [
    { to: "/login", label: "Log in", active: mode === "login" },
    { to: "/signup", label: "Sign up", active: mode === "signup" },
  ];
  return (
    <nav aria-label="Account" className="grid grid-cols-2 rounded-md bg-secondary p-1 text-sm">
      {tabs.map((tab) => (
        <Link
          key={tab.to}
          to={tab.to}
          aria-current={tab.active ? "page" : undefined}
          className={cn(
            "rounded-sm py-2 text-center font-medium transition-colors",
            tab.active
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}
