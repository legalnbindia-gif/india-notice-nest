import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CalendarFilter, SearchFilter } from "@/components/site/RegistryFilters";
import { SiteFooter, SiteMasthead } from "@/components/site/SiteFooter";
import { publicFilterFacets } from "@/lib/api/noticesFns";
import type { RegistrySearch } from "@/lib/registry-demo";

const TITLE = "Advanced notice search — Legal Notice Board";
const DESCRIPTION =
  "Search Indian public notices by words, exact phrases, state, city, category, sub-category, source and publication date.";

const SOURCE_LABELS: Record<string, string> = {
  user: "User submitted",
  newspaper: "Newspaper-sourced",
};

export const Route = createFileRoute("/advanced-search")({
  staticData: { sitemap: true },
  loader: async () => publicFilterFacets(),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdvancedSearch,
});

function Row({ label, hint, children }: { label: string; hint: string; children: ReactNode }) {
  return (
    <div className="grid gap-2 border-b border-border py-4 md:grid-cols-[14rem_minmax(0,1fr)_16rem] md:items-center md:gap-6">
      <div className="text-sm font-medium">{label}</div>
      <div className="min-w-0">{children}</div>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function AdvancedSearch() {
  const navigate = useNavigate();
  const facets = Route.useLoaderData();
  const [f, setF] = useState<Required<RegistrySearch>>({
    q: "", state: "", category: "", period: "", from: "", to: "",
    all: "", exact: "", any: "", none: "", subcategory: "", source: "", city: "", id: "",
  });
  const set = (k: keyof RegistrySearch) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  const text = (k: keyof RegistrySearch, label: string) => (
    <Input id={k} aria-label={label} value={f[k]} onChange={(e) => set(k)(e.target.value)} className="bg-card" />
  );
  const subs = facets.subcategories[f.category] ?? [];
  const invalid = Boolean(f.from && f.to && f.from > f.to);
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (invalid) return;
    const search: RegistrySearch = Object.fromEntries(
      Object.entries(f).filter(([, v]) => v.trim()),
    );
    void navigate({ to: "/", search });
  }
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteMasthead showAdvancedSearch={false} />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="font-serif text-3xl font-semibold">Advanced notice search</h1>
        <form onSubmit={submit} className="mt-6">
          <h2 className="border-b border-foreground pb-2 font-serif text-lg font-semibold">Find notices with…</h2>
          <Row label="all these words:" hint="Type the important words: sale deed Varthur">{text("all", "All these words")}</Row>
          <Row label="this exact word or phrase:" hint="Put exact words in quotes: “share certificate”">{text("exact", "Exact phrase")}</Row>
          <Row label="any of these words:" hint="Type OR between words: mortgage OR lease">{text("any", "Any of these words")}</Row>
          <Row label="none of these words:" hint="Leave out notices with words like: auction">{text("none", "None of these words")}</Row>
          <Row label="notice ID:" hint="The reference number, e.g. LNB-2026-004812">{text("id", "Notice ID")}</Row>
          <h2 className="mt-8 border-b border-foreground pb-2 font-serif text-lg font-semibold">Then narrow your results by…</h2>
          <Row label="state:" hint="Notices published for a particular state.">
            <SearchFilter
              label="State"
              value={f.state}
              options={facets.states}
              onChange={set("state")}
            />
          </Row>
          <Row label="city:" hint="Town or city named in the notice.">{text("city", "City")}</Row>
          <Row label="category:" hint="The broad type of notice.">
            <SearchFilter
              label="Category"
              value={f.category}
              options={facets.categories}
              onChange={(v) => setF((p) => ({ ...p, category: v, subcategory: "" }))}
            />
          </Row>
          <Row label="sub-category:" hint="Choose a category first to see its sub-categories.">
            <Select value={f.subcategory || "any"} onValueChange={(v) => set("subcategory")(v === "any" ? "" : v)} disabled={!subs.length}>
              <SelectTrigger aria-label="Sub-category" className="h-10 w-full bg-card"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any sub-category</SelectItem>
                {subs.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </Row>
          <Row label="source:" hint="Filed with us directly, or reproduced from a newspaper.">
            <Select value={f.source || "any"} onValueChange={(v) => set("source")(v === "any" ? "" : v)}>
              <SelectTrigger aria-label="Source" className="h-10 w-full bg-card"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any source</SelectItem>
                {facets.sources.map((source) => (
                  <SelectItem key={source} value={source}>
                    {SOURCE_LABELS[source] ?? source}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Row>
          <Row label="published between:" hint="Publication dates, both days included (IST).">
            <div className="grid gap-3 sm:grid-cols-2">
              <CalendarFilter label="From date" value={f.from} onChange={set("from")} />
              <CalendarFilter label="To date" value={f.to} onChange={set("to")} />
            </div>
            {invalid && <p role="alert" className="mt-2 text-sm text-destructive">The end date must be on or after the start date.</p>}
          </Row>
          <div className="flex justify-end pt-6">
            <Label className="sr-only" htmlFor="submit-search">Search</Label>
            <Button id="submit-search" type="submit" size="lg">Search legal notices</Button>
          </div>
        </form>
      </main>
      <SiteFooter />
    </div>
  );
}
