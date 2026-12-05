import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  FileText,
  Languages,
  Loader2,
  Newspaper,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { CalendarFilter, SearchFilter } from "@/components/site/RegistryFilters";
import { NoticeTranslation } from "@/components/site/NoticeTranslation";
import { CATEGORIES, INDIAN_STATES } from "@/lib/notices";
import {
  LANGUAGE_OPTIONS,
  SOURCE_DISCLAIMER,
  istDateKey,
  makeDemoNotice,
  matchesDemoNotice,
  noticeDisplay,
  publicationKey,
  type NoticeLanguage,
} from "@/lib/registry-demo";

const BATCH = 12;
const STORAGE_KEY = "lnb-notice-language";
function InfoTip({
  label,
  children,
  icon,
}: {
  label: string;
  children: ReactNode;
  icon: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          aria-label={label}
          onClick={() => setOpen((v) => !v)}
          className="h-7 px-1.5 text-xs text-muted-foreground"
        >
          {icon}
        </Button>
      </TooltipTrigger>
      <TooltipContent
        className="max-h-80 w-80 max-w-[calc(100vw-2rem)] overflow-y-auto border border-border bg-popover p-4 text-popover-foreground shadow-md"
        side="top"
      >
        {children}
      </TooltipContent>
    </Tooltip>
  );
}
function dateLabel(key: string) {
  return new Date(`${key}T12:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}
export function RegistryHome() {
  const [today, setToday] = useState("");
  const [language, setLanguage] = useState<NoticeLanguage>("original");
  const [q, setQ] = useState("");
  const [state, setState] = useState("");
  const [category, setCategory] = useState("");
  const [period, setPeriod] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [advanced, setAdvanced] = useState(false);
  const [count, setCount] = useState(BATCH * 2);
  const [loading, setLoading] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function update() {
      const now = new Date();
      const key = istDateKey(now);
      setToday(key);
      // Next midnight in India, independent of the viewer's device timezone.
      const nextMidnight = new Date(`${key}T00:00:00+05:30`).getTime() + 86400000;
      timer = setTimeout(update, Math.max(100, nextMidnight - now.getTime() + 50));
    }
    const refresh = () => {
      clearTimeout(timer);
      update();
    };
    update();
    document.addEventListener("visibilitychange", refresh);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && Object.hasOwn(LANGUAGE_OPTIONS, saved)) setLanguage(saved as NoticeLanguage);
    } catch {
      /* Storage can be unavailable in private browsing. */
    }
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  function chooseLanguage(value: string) {
    if (!Object.hasOwn(LANGUAGE_OPTIONS, value)) return;
    setLanguage(value as NoticeLanguage);
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* Keep selection for this visit. */
    }
  }
  const invalidRange = Boolean(from && to && from > to);
  const items = useMemo(() => {
    if (invalidRange) return [];
    const out = [];
    for (let i = 0; out.length < count && i < Math.max(1000, count * 12); i++) {
      const item = makeDemoNotice(i);
      if (matchesDemoNotice(item, { query: q, state, category, period, from, to }, today))
        out.push(item);
    }
    return out;
  }, [q, state, category, period, from, to, today, count, invalidRange]);
  const exhausted = items.length < count;
  useEffect(() => {
    setCount(BATCH * 2);
    setLoading(false);
  }, [q, state, category, period, from, to]);
  useEffect(() => {
    const el = sentinel.current;
    if (!el || exhausted) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !timer) {
          setLoading(true);
          timer = setTimeout(() => {
            setCount((c) => c + BATCH);
            setLoading(false);
            timer = undefined;
          }, 400);
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [exhausted, items.length]);
  const clear = () => {
    setQ("");
    setState("");
    setCategory("");
    setPeriod("");
    setFrom("");
    setTo("");
  };
  const hasFilters = Boolean(q || state || category || period || from || to);
  return (
    <TooltipProvider delayDuration={180}>
      <div className="min-h-screen bg-background text-foreground">
        <header className="mx-auto max-w-7xl px-4 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-foreground/20 pb-2">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Select value={language} onValueChange={chooseLanguage}>
                <SelectTrigger
                  aria-label="Notice language"
                  className="h-8 w-36 bg-transparent text-xs"
                >
                  <Languages className="mr-1 h-3.5 w-3.5 shrink-0" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(LANGUAGE_OPTIONS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="min-h-4 font-mono text-[11px] text-muted-foreground">
                {today
                  ? new Date(`${today}T12:00:00Z`).toLocaleDateString("en-IN", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      timeZone: "Asia/Kolkata",
                    }) + " · IST"
                  : "IST"}
              </span>
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">All-India</span>
          </div>
          <h1 className="py-5 text-center font-serif text-3xl font-bold uppercase leading-tight tracking-normal sm:text-5xl lg:text-6xl">
            The Legal Notice Board
          </h1>
          <p className="-mt-2 pb-4 text-center text-xs text-muted-foreground">
            India’s permanent, searchable public notice record
          </p>
          <div className="border-y-4 border-double border-foreground" />
        </header>
        <div className="sticky top-0 z-20 border-b border-foreground/20 bg-background/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3">
            <div className="relative min-w-0 basis-full sm:min-w-52 sm:flex-1 sm:basis-auto">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search notice ID, property, city…"
                aria-label="Search notices"
                className="h-10 bg-card pl-9"
              />
            </div>
            <SearchFilter label="State" value={state} options={INDIAN_STATES} onChange={setState} />
            <SearchFilter
              label="Category"
              value={category}
              options={CATEGORIES.map((c) => c.name)}
              onChange={setCategory}
            />
            <Select
              value={period || "any"}
              onValueChange={(v) => {
                setPeriod(v === "any" ? "" : v);
                setFrom("");
                setTo("");
              }}
            >
              <SelectTrigger className="h-10 w-36" aria-label="Publication period">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any date</SelectItem>
                <SelectItem value="0">Today</SelectItem>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant={advanced ? "secondary" : "outline"}
              className="h-10"
              onClick={() => setAdvanced((v) => !v)}
              aria-expanded={advanced}
              aria-controls="advanced-search"
            >
              <SlidersHorizontal />
              Advanced search
            </Button>
            <Button asChild className="h-10">
              <Link to="/post-a-notice">Post a notice</Link>
            </Button>
          </div>
        </div>
        {advanced && (
          <section
            id="advanced-search"
            aria-label="Advanced search"
            className="border-b border-border bg-secondary/40"
          >
            <div className="mx-auto max-w-7xl px-4 py-5">
              <h2 className="mb-4 font-serif text-xl font-semibold">Publication date range</h2>
              <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
                <CalendarFilter
                  label="From date"
                  value={from}
                  onChange={(v) => {
                    setFrom(v);
                    setPeriod("");
                  }}
                />
                <CalendarFilter
                  label="To date"
                  value={to}
                  onChange={(v) => {
                    setTo(v);
                    setPeriod("");
                  }}
                />
              </div>
              {invalidRange && (
                <p role="alert" className="mt-3 text-sm text-destructive">
                  The end date must be on or after the start date.
                </p>
              )}
            </div>
          </section>
        )}
        <main className="mx-auto max-w-7xl px-4 py-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-foreground pb-2">
            <h2 className="font-serif text-xl font-semibold">Recently posted notices</h2>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={clear}>
                <X />
                Clear filters
              </Button>
            )}
          </div>
          {(from || to) && (
            <p className="mb-4 text-xs text-muted-foreground">
              Published: {from ? dateLabel(from) : "Any start date"} —{" "}
              {to ? dateLabel(to) : "Any end date"}
            </p>
          )}
          <p className="mb-5 text-xs text-muted-foreground">
            Demo · Fictional reference notices, including simulated newspaper-sourced entries.
          </p>
          {items.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-serif text-xl text-muted-foreground">
                {invalidRange
                  ? "Please correct the date range."
                  : "No notices match these filters."}
              </p>
              <Button variant="link" onClick={clear}>
                Clear filters
              </Button>
            </div>
          ) : (
            <div className="columns-1 gap-6 sm:columns-2 lg:columns-3 [column-rule:1px_solid_var(--border)]">
              {items.map((notice) => (
                <NoticeTranslation
                  key={`${notice.index}-${language}`}
                  notice={notice}
                  language={language}
                >
                  {(display, translationControl) => (
                    <article
                      key={notice.index}
                      data-notice-id={notice.id}
                      className="mb-6 break-inside-avoid border-b border-foreground/20 pb-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-1 text-[11px]">
                        <span className="font-semibold text-primary">{notice.category}</span>
                        <span className="font-mono text-muted-foreground">{notice.id}</span>
                      </div>
                      {notice.index % 3 === 0 && (
                        <div className="mt-3 flex aspect-[16/9] items-center justify-center border border-dashed border-foreground/30 bg-secondary/50 text-muted-foreground">
                          <FileText className="h-8 w-8" aria-hidden="true" />
                          <span className="sr-only">Image placeholder</span>
                        </div>
                      )}
                      <div lang={display.language} className="grid">
                        {[
                          notice.copy[notice.originalLanguage],
                          noticeDisplay(notice, language),
                        ].map((copy, index) => (
                          <div
                            key={index}
                            aria-hidden="true"
                            className="invisible col-start-1 row-start-1 pointer-events-none select-none"
                          >
                            <h3 className="mt-2 break-words font-serif text-xl font-semibold leading-snug tracking-normal">
                              {copy.title}
                            </h3>
                            <p className="mt-1.5 break-words font-serif text-[15px] leading-relaxed text-foreground/85">
                              {copy.text}
                            </p>
                          </div>
                        ))}
                        <div className="col-start-1 row-start-1">
                          <h3 className="mt-2 break-words font-serif text-xl font-semibold leading-snug tracking-normal">
                            {display.title}
                          </h3>
                          <p className="mt-1.5 break-words font-serif text-[15px] leading-relaxed text-foreground/85">
                            {display.text}
                          </p>
                        </div>
                      </div>
                      <p className="mt-2 font-mono text-[11px] text-muted-foreground">
                        {notice.city}, {notice.state}
                        {today && ` · ${dateLabel(publicationKey(today, notice.daysAgo))}`}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
                        {notice.source === "newspaper" ? (
                          <InfoTip
                            label="Newspaper-sourced notice"
                            icon={<Newspaper className="h-4 w-4" />}
                          >
                            <p className="text-xs leading-relaxed">{SOURCE_DISCLAIMER}</p>
                          </InfoTip>
                        ) : (
                          <span className="text-[11px] text-muted-foreground">User submitted</span>
                        )}
                        {translationControl}
                      </div>
                    </article>
                  )}
                </NoticeTranslation>
              ))}
            </div>
          )}
          <div
            ref={sentinel}
            role="status"
            className="flex h-16 items-center justify-center text-sm text-muted-foreground"
          >
            {loading && (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin motion-reduce:animate-none" />
                Loading older notices…
              </>
            )}
            {exhausted && items.length > 0 && "End of matching notices"}
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}
