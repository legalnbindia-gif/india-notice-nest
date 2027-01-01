import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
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
import { SearchFilter } from "@/components/site/RegistryFilters";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Price } from "@/components/site/Price";
import { NoticeTranslation } from "@/components/site/NoticeTranslation";
import { noticePreviewText, noticeTextTruncated } from "@/lib/notice-preview";
import type { PublicFilterFacets } from "@/lib/public-facets";
import {
  NOTICE_FEE,
  NOTICE_ORIGINAL_FEE,
  optimizedImageUrl,
  publisherSlug,
  readableTextColor,
} from "@/lib/util";
import {
  LANGUAGE_OPTIONS,
  type DemoNotice,
  type NoticeCopy,
  type RegistrySearch,
  SOURCE_DISCLAIMER,
  type TextLanguage,
  istDateKey,
  makeDemoNotice,
  matchesDemoNotice,
  noticeDisplay,
  publicationKey,
  type NoticeLanguage,
} from "@/lib/registry-demo";
import { useSessionUser } from "@/hooks/use-session";
import type { NoticePublic } from "@/lib/api/noticesFns";

const BATCH = 12;
const MAX_NOTICES = 1000;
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
const EXTRA_LABELS = {
  all: "All words",
  exact: "Exact phrase",
  any: "Any of",
  none: "None of",
  subcategory: "Sub-category",
  source: "Source",
  city: "City",
  id: "Notice ID",
} as const;
type ExtraKey = keyof typeof EXTRA_LABELS;
type RegistryItem = DemoNotice & {
  real?: boolean;
  imageUrl?: string | null;
  titleBackground?: string | null;
  previewTruncatedLanguages?: string[];
};

/** Turns a stored notice into the shape the registry layout already renders. */
function toRegistryItem(n: NoticePublic, today: string, position: number): RegistryItem {
  const originalLanguage = (
    n.sourceLanguage && n.sourceLanguage !== "original" && Object.hasOwn(LANGUAGE_OPTIONS, n.sourceLanguage)
      ? n.sourceLanguage
      : "en"
  ) as TextLanguage;
  const titleFor = (lang: string) => n.titleTranslations?.[lang] ?? n.title;
  const copy: Partial<Record<TextLanguage, NoticeCopy>> = {
    [originalLanguage]: { title: n.title, text: n.body },
  };
  for (const [lang, text] of Object.entries(n.translations)) {
    if (lang === originalLanguage || lang === "original") continue;
    if (!Object.hasOwn(LANGUAGE_OPTIONS, lang)) continue;
    copy[lang as TextLanguage] = { title: titleFor(lang), text };
  }
  const publishedKey = n.publishedAt ? istDateKey(new Date(n.publishedAt)) : today;
  const daysAgo =
    today && publishedKey
      ? Math.max(
          0,
          Math.round(
            (new Date(`${today}T12:00:00Z`).getTime() -
              new Date(`${publishedKey}T12:00:00Z`).getTime()) /
              86400000,
          ),
        )
      : 0;
  return {
    category: n.category,
    subcategory: n.subcategory,
    state: n.state,
    city: n.city,
    source: n.source,
    originalLanguage,
    copy,
    publisher: {
      id: n.ownerUserId,
      name: n.publisherName,
      role: "Publisher",
      email: n.contactEmail ?? "",
      city: n.city,
    },
    index: -1 - position,
    id: n.reference,
    daysAgo,
    real: true,
    imageUrl: n.imageUrl,
    titleBackground: n.titleBackground,
    ...(n.previewTruncatedLanguages
      ? { previewTruncatedLanguages: n.previewTruncatedLanguages }
      : {}),
  };
}

export type NoticeListFilters = {
  state?: string;
  category?: string;
  subcategory?: string;
  source?: string;
  from?: string;
  to?: string;
};

export type FetchNoticePage = (
  filters: NoticeListFilters,
  offset: number,
) => Promise<{ rows: NoticePublic[]; hasMore: boolean }>;

const filterKey = (filters: NoticeListFilters) =>
  [
    filters.state ?? "",
    filters.category ?? "",
    filters.subcategory ?? "",
    filters.source ?? "",
    filters.from ?? "",
    filters.to ?? "",
  ].join("\u0000");

export function RegistryHome({
  initial = {},
  realNotices = [],
  filterFacets,
  initialHasMore = true,
  includeDemo = true,
  fetchNotices,
}: {
  initial?: RegistrySearch;
  realNotices?: NoticePublic[];
  /** States, categories and sources that exist in published notices. */
  filterFacets: PublicFilterFacets;
  /** Whether the server has published notices after the initial rows. */
  initialHasMore?: boolean;
  /** When false, only real notices are shown (no fictional samples). */
  includeDemo?: boolean;
  /** Fetches matching real notices from the server for structured filters/load more. */
  fetchNotices?: FetchNoticePage;
}) {
  const [today, setToday] = useState("");
  const user = useSessionUser();
  const [realRows, setRealRows] = useState(realNotices);
  const [noMore, setNoMore] = useState(!initialHasMore);
  const [language, setLanguage] = useState<NoticeLanguage>("original");
  const [q, setQ] = useState(initial.q ?? "");
  const [state, setState] = useState(initial.state ?? "");
  const [category, setCategory] = useState(initial.category ?? "");
  const [period, setPeriod] = useState(initial.period ?? "");
  const [from, setFrom] = useState(initial.from ?? "");
  const [to, setTo] = useState(initial.to ?? "");
  const [extra, setExtra] = useState<Partial<Record<ExtraKey, string>>>(() =>
    Object.fromEntries(
      (Object.keys(EXTRA_LABELS) as ExtraKey[]).flatMap((k) =>
        initial[k] ? [[k, initial[k]]] : [],
      ),
    ),
  );
  const [count, setCount] = useState(BATCH * 2);
  const [loading, setLoading] = useState(false);
  const loadTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const loadedFilterKey = useRef<string | null>(null);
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
  const subcategory = extra.subcategory ?? "";
  const source = extra.source ?? "";
  const structuredFilters = useMemo<NoticeListFilters>(
    () => ({
      ...(state ? { state } : {}),
      ...(category ? { category } : {}),
      ...(subcategory ? { subcategory } : {}),
      ...(source ? { source } : {}),
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
    }),
    [state, category, subcategory, source, from, to],
  );
  const items = useMemo(() => {
    if (invalidRange) return [];
    const filters = { ...extra, query: q, state, category, period, from, to };
    const out: RegistryItem[] = [];
    for (const [position, notice] of realRows.entries()) {
      if (out.length >= count) break;
      const item = toRegistryItem(notice, today, position);
      if (matchesDemoNotice(item, filters, today)) out.push(item);
    }
    if (includeDemo) {
      for (let i = 0; out.length < count && i < Math.max(1000, count * 12); i++) {
        const item = makeDemoNotice(i);
        if (matchesDemoNotice(item, filters, today)) out.push(item);
      }
    }
    return out;
  }, [q, state, category, period, from, to, extra, today, count, invalidRange, realRows, includeDemo]);
  const exhausted = includeDemo
    ? items.length < count || count >= MAX_NOTICES
    : noMore && (count >= realRows.length || items.length < count || count >= MAX_NOTICES);
  useEffect(() => {
    setCount(BATCH * 2);
    setLoading(false);
    clearTimeout(loadTimer.current);
  }, [q, state, category, period, from, to, extra]);
  useEffect(() => {
    if (includeDemo || !fetchNotices) return;
    const key = filterKey(structuredFilters);
    if (loadedFilterKey.current === null) {
      loadedFilterKey.current = key;
      return;
    }
    if (loadedFilterKey.current === key) return;
    loadedFilterKey.current = key;
    let cancelled = false;
    setLoading(true);
    clearTimeout(loadTimer.current);
    fetchNotices(structuredFilters, 0)
      .then((page) => {
        if (cancelled) return;
        setRealRows(page.rows);
        setNoMore(!page.hasMore);
        setCount(BATCH * 2);
      })
      .catch(() => {
        if (cancelled) return;
        setRealRows([]);
        setNoMore(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [structuredFilters, includeDemo, fetchNotices]);
  useEffect(() => () => clearTimeout(loadTimer.current), []);
  async function loadMore() {
    if (loading) return;
    // Structured filters are applied by the server, so load the next matching
    // page whenever all loaded rows have already been scanned.
    if (!includeDemo && fetchNotices && !noMore) {
      const canRevealLoaded = count < realRows.length && items.length >= count;
      if (!canRevealLoaded) {
        setLoading(true);
        try {
          const page = await fetchNotices(structuredFilters, realRows.length);
          if (page.rows.length === 0) setNoMore(true);
          else {
            setRealRows((prev) => [...prev, ...page.rows]);
            setNoMore(!page.hasMore);
          }
          setCount((c) => Math.min(MAX_NOTICES, c + BATCH));
        } catch {
          setNoMore(true);
        } finally {
          setLoading(false);
        }
        return;
      }
    }
    setLoading(true);
    loadTimer.current = setTimeout(() => {
      setCount((c) => Math.min(MAX_NOTICES, c + BATCH));
      setLoading(false);
    }, 400);
  }
  const clear = () => {
    setQ("");
    setState("");
    setCategory("");
    setPeriod("");
    setFrom("");
    setTo("");
    setExtra({});
    window.history.replaceState(window.history.state, "", window.location.pathname);
  };
  const extraEntries = Object.entries(extra) as [ExtraKey, string][];
  const hasFilters = Boolean(q || state || category || period || from || to || extraEntries.length);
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
            <nav className="flex items-center gap-3 text-xs text-muted-foreground">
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
          </div>
          <h1 className="flex justify-center py-4">
            <Link to="/" aria-label="Legal Notice Board — home" className="inline-block">
              <img
                src="/brand/legal-notice-board-logo.png"
                alt="Legal Notice Board — Indian public notices"
                width={912}
                height={480}
                className="h-auto w-56 sm:w-72 lg:w-80"
              />
            </Link>
          </h1>
          <p className="pb-4 text-center text-xs text-muted-foreground">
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
            <SearchFilter
              label="State"
              value={state}
              options={filterFacets.states}
              onChange={setState}
            />
            <SearchFilter
              label="Category"
              value={category}
              options={filterFacets.categories}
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
            <Button asChild variant="outline" className="h-10">
              <Link to="/advanced-search">
                <SlidersHorizontal />
                Advanced search
              </Link>
            </Button>
            <Button asChild className="h-10">
              <Link to="/post-a-notice">
                Post a notice ·{" "}
                <Price
                  current={NOTICE_FEE}
                  original={NOTICE_ORIGINAL_FEE}
                  currentClassName="text-primary-foreground"
                  originalClassName="text-primary-foreground/70 decoration-primary-foreground/60"
                />
              </Link>
            </Button>
          </div>
        </div>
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
          {invalidRange && (
            <p role="alert" className="mb-4 text-sm text-destructive">
              The end date must be on or after the start date.
            </p>
          )}
          {extraEntries.length > 0 && (
            <p className="mb-4 flex flex-wrap gap-2 text-xs">
              {extraEntries.map(([k, v]) => (
                <span key={k} className="border border-border bg-card px-2 py-1">
                  {EXTRA_LABELS[k]}:{" "}
                  {k === "source"
                    ? v === "newspaper"
                      ? "Newspaper-sourced"
                      : "User submitted"
                    : v}
                </span>
              ))}
            </p>
          )}
          {(from || to) && (
            <p className="mb-4 text-xs text-muted-foreground">
              Published: {from ? dateLabel(from) : "Any start date"} —{" "}
              {to ? dateLabel(to) : "Any end date"}
            </p>
          )}
          <p className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span>
              {!includeDemo
                ? "Live notices from the public record."
                : realNotices.length > 0
                  ? "Live notices from the public record, followed by fictional reference samples."
                  : "Demo · Fictional reference notices, including simulated newspaper-sourced entries."}
            </span>
          </p>
          {hasFilters && !exhausted && (
            <p className="mt-2 text-xs text-muted-foreground">
              Filters apply to the notices loaded so far. Choose “Load more notices” to search
              further.
            </p>
          )}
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
                  {(display, translationControl) => {
                    const shownText = noticePreviewText(display.text);
                    const isTruncated =
                      noticeTextTruncated(display.text) ||
                      Boolean(
                        notice.previewTruncatedLanguages?.some((lang) =>
                          display.language === notice.originalLanguage
                            ? lang === "original"
                            : lang === display.language,
                        ),
                      );
                    return (
                    <article
                      key={notice.index}
                      data-notice-id={notice.id}
                      className="mb-6 break-inside-avoid border-b border-foreground/20 pb-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-1 text-[11px]">
                        <span className="font-semibold text-primary">{notice.category}</span>
                        {notice.real ? (
                          <Link
                            to="/$username/$noticeId"
                            params={{
                              username: publisherSlug(notice.publisher.name),
                              noticeId: notice.id,
                            }}
                            className="font-mono text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                          >
                            {notice.id}
                          </Link>
                        ) : (
                          <Link
                            to="/"
                            className="font-mono text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                          >
                            {notice.id}
                          </Link>
                        )}
                      </div>
                      {notice.imageUrl && (
                        <img
                          src={optimizedImageUrl(notice.imageUrl, 600) ?? notice.imageUrl}
                          alt=""
                          loading="lazy"
                          className="mt-3 aspect-[16/9] w-full border object-cover"
                        />
                      )}
                      <div lang={display.language} className="grid">
                        {[noticeDisplay(notice, "original"), noticeDisplay(notice, language)].map(
                          (copy, index) => (
                            <div
                              key={index}
                              aria-hidden="true"
                              className="invisible col-start-1 row-start-1 pointer-events-none select-none"
                            >
                              <h3 className="mt-2 break-words font-serif text-xl font-semibold leading-snug tracking-normal">
                                {copy.title}
                              </h3>
                              <p className="mt-1.5 break-words font-serif text-[15px] leading-relaxed text-foreground/85">
                                {noticePreviewText(copy.text)}
                              </p>
                            </div>
                          ),
                        )}
                        <div className="col-start-1 row-start-1">
                          <h3
                            className="mt-2 w-fit max-w-full break-words px-1 font-serif text-xl font-semibold leading-snug tracking-normal"
                            style={
                              notice.titleBackground
                                ? {
                                    backgroundColor: notice.titleBackground,
                                    color: readableTextColor(notice.titleBackground),
                                  }
                                : undefined
                            }
                          >
                            {notice.real ? (
                              <Link
                                to="/$username/$noticeId"
                                params={{
                                  username: publisherSlug(notice.publisher.name),
                                  noticeId: notice.id,
                                }}
                                className="underline-offset-2 hover:underline"
                              >
                                {display.title}
                              </Link>
                            ) : (
                              display.title
                            )}
                          </h3>
                          <p className="mt-1.5 break-words font-serif text-[15px] leading-relaxed text-foreground/85">
                            {shownText}
                          </p>
                          {notice.real && isTruncated && (
                            <Button
                              asChild
                              variant="outline"
                              size="sm"
                              className="mt-2 h-8 w-fit rounded-sm"
                            >
                              <Link
                                to="/$username/$noticeId"
                                params={{
                                  username: publisherSlug(notice.publisher.name),
                                  noticeId: notice.id,
                                }}
                                search={{ read: 1 }}
                              >
                                Read more
                              </Link>
                            </Button>
                          )}
                        </div>
                      </div>
                      {!notice.real && notice.source !== "user" && (
                        <p className="mt-2 text-xs text-muted-foreground">
                          Published by{" "}
                          <Link
                            to="/publishers/$publisherId"
                            params={{ publisherId: notice.publisher.id }}
                            className="font-medium text-foreground underline-offset-2 hover:underline"
                          >
                            {notice.publisher.name}
                          </Link>
                        </p>
                      )}
                      <p className="mt-1 font-mono text-[11px] text-muted-foreground">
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
                          <Link
                            to="/publishers/$publisherId"
                            params={{ publisherId: notice.publisher.id }}
                            className="text-[11px] font-medium text-foreground underline underline-offset-2"
                          >
                            Submitted by {notice.publisher.name}
                          </Link>
                        )}
                        {translationControl}
                      </div>
                    </article>
                    );
                  }}
                </NoticeTranslation>
              ))}
            </div>
          )}
          <div
            role="status"
            className="flex h-20 items-center justify-center text-sm text-muted-foreground"
          >
            {exhausted ? (
              items.length > 0 &&
              (count >= MAX_NOTICES && items.length >= MAX_NOTICES
                ? `Showing the first ${MAX_NOTICES.toLocaleString("en-IN")} matching notices`
                : "End of matching notices")
            ) : (
              <Button variant="outline" onClick={loadMore} disabled={loading}>
                {loading && <Loader2 className="animate-spin motion-reduce:animate-none" />}
                {loading ? "Loading older notices…" : "Load more notices"}
              </Button>
            )}
          </div>
        </main>
        <SiteFooter />
      </div>
    </TooltipProvider>
  );
}
