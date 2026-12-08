import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SiteFooter, SiteMasthead } from "@/components/site/SiteFooter";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const signup = mode === "signup";
  const [error, setError] = useState("");
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const password = String(data.get("password") ?? "");
    if (signup && password.length < 8) return setError("Use at least 8 characters for your password.");
    if (signup && password !== String(data.get("confirm") ?? "")) return setError("The passwords don’t match.");
    setError("");
    toast.info("Accounts are coming soon — this is a preview, nothing was saved.");
  }
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteMasthead />
      <main className="mx-auto max-w-md px-4 py-14">
        <h1 className="font-serif text-3xl font-semibold">{signup ? "Create your account" : "Log in"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {signup ? "Publish and manage your public notices in one place." : "Welcome back to Legal Notice Board."}
        </p>
        <form onSubmit={submit} className="mt-8 grid gap-4">
          {signup && (
            <div className="grid gap-2"><Label htmlFor="name">Full name</Label><Input id="name" name="name" required autoComplete="name" /></div>
          )}
          <div className="grid gap-2"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required autoComplete="email" /></div>
          <div className="grid gap-2"><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" required autoComplete={signup ? "new-password" : "current-password"} /></div>
          {signup && (
            <div className="grid gap-2"><Label htmlFor="confirm">Confirm password</Label><Input id="confirm" name="confirm" type="password" required autoComplete="new-password" /></div>
          )}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" size="lg">{signup ? "Sign up" : "Log in"}</Button>
        </form>
        <p className="mt-6 text-sm text-muted-foreground">
          {signup ? "Already have an account? " : "New here? "}
          <Link to={signup ? "/login" : "/signup"} className="font-medium text-primary hover:underline">
            {signup ? "Log in" : "Create an account"}
          </Link>
        </p>
        <p className="mt-4 text-xs text-muted-foreground">
          By continuing you agree to our <Link to="/terms" className="underline">Terms</Link> and{" "}
          <Link to="/privacy" className="underline">Privacy Policy</Link>.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
