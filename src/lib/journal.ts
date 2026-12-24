import { BLOG_POSTS, type BlogBlock, type BlogPost } from "./blog";
import {
  JOURNAL_CATEGORIES,
  JOURNAL_META,
  type JournalCategoryKey,
  type JournalMeta,
} from "./journal-meta";

export { JOURNAL_CATEGORIES, JOURNAL_META };
export type { JournalCategoryKey, JournalMeta };

export type JournalEntry = {
  post: BlogPost;
  meta: JournalMeta;
  blocks: BlogBlock[];
  faq: { question: string; answer: string }[];
  words: number;
  readMinutes: number;
  /** True for the 20 canonical Notice Journal guides; false for legacy short posts. */
  inJournal: boolean;
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** "2026-12-18" -> "18 Dec 2026" (same format as the standalone journal). */
export function formatJournalDate(date: string): string {
  const [year, month, day] = date.split("-");
  if (!year || !month || !day) return date;
  const monthIndex = Number(month) - 1;
  return `${Number(day)} ${MONTHS[monthIndex] ?? month} ${year}`;
}

export function journalBlocks(post: BlogPost): BlogBlock[] {
  if (post.blocks && post.blocks.length > 0) return post.blocks;
  return (post.paragraphs ?? []).map((text) => ({ type: "p" as const, text }));
}

/** Word count mirrors the standalone journal: dek + body text + headings + FAQ. */
export function journalWordCount(post: BlogPost): number {
  let words = post.description.split(/\s+/).filter(Boolean).length;
  const count = (value: string) => {
    words += value.split(/\s+/).filter(Boolean).length;
  };
  for (const block of journalBlocks(post)) {
    switch (block.type) {
      case "p":
      case "h":
      case "note":
        count(block.text);
        break;
      case "ul":
      case "ol":
        block.items.forEach(count);
        break;
      case "table":
        block.rows.forEach((row) => row.forEach(count));
        break;
    }
  }
  for (const entry of post.faq ?? []) {
    count(entry.question);
    count(entry.answer);
  }
  return words;
}

export function journalReadMinutes(words: number): number {
  return Math.max(3, Math.round(words / 200));
}

function toEntry(post: BlogPost): JournalEntry {
  const meta = JOURNAL_META[post.slug];
  const words = journalWordCount(post);
  return {
    post,
    meta: meta ?? {
      number: 0,
      category: "registry",
      keywords: "",
      illustrationAlt: post.title,
    },
    blocks: journalBlocks(post),
    faq: post.faq ?? [],
    words,
    readMinutes: journalReadMinutes(words),
    inJournal: Boolean(meta),
  };
}

/** The 20 canonical guides, in their numbered order (n=1..20). */
export const JOURNAL_ENTRIES: JournalEntry[] = BLOG_POSTS.filter(
  (post) => JOURNAL_META[post.slug] !== undefined,
)
  .map(toEntry)
  .sort((a, b) => a.meta.number - b.meta.number);

export const JOURNAL_TOTAL_WORDS = JOURNAL_ENTRIES.reduce((total, entry) => total + entry.words, 0);

export function getJournalEntry(slug: string): JournalEntry | undefined {
  const post = BLOG_POSTS.find((item) => item.slug === slug);
  return post ? toEntry(post) : undefined;
}

export function getJournalCategory(entry: JournalEntry) {
  return JOURNAL_CATEGORIES[entry.meta.category] ?? JOURNAL_CATEGORIES.registry;
}

export function getJournalCategoryCount(category: JournalCategoryKey): number {
  return JOURNAL_ENTRIES.filter((entry) => entry.meta.category === category).length;
}

/** Same selection rule as the standalone journal: same section first, then others, first 3. */
export function getRelatedEntries(entry: JournalEntry, limit = 3): JournalEntry[] {
  if (!entry.inJournal) return [];
  const category = entry.meta.category;
  return [
    ...JOURNAL_ENTRIES.filter(
      (item) => item.meta.category === category && item.post.slug !== entry.post.slug,
    ),
    ...JOURNAL_ENTRIES.filter(
      (item) => item.meta.category !== category && item.post.slug !== entry.post.slug,
    ),
  ].slice(0, limit);
}

export function getPrevNextEntries(entry: JournalEntry): {
  prev?: JournalEntry;
  next?: JournalEntry;
} {
  if (!entry.inJournal) return {};
  const index = JOURNAL_ENTRIES.findIndex((item) => item.post.slug === entry.post.slug);
  if (index < 0) return {};
  const prev = index > 0 ? JOURNAL_ENTRIES[index - 1] : undefined;
  const next = index < JOURNAL_ENTRIES.length - 1 ? JOURNAL_ENTRIES[index + 1] : undefined;
  return { ...(prev ? { prev } : {}), ...(next ? { next } : {}) };
}

export function journalEntryHaystack(entry: JournalEntry): string {
  const category = getJournalCategory(entry);
  return `${entry.post.title} ${entry.post.description} ${entry.meta.keywords} ${category.name}`.toLowerCase();
}

export const JOURNAL_SORTS = ["new", "old", "az", "short"] as const;
export type JournalSort = (typeof JOURNAL_SORTS)[number];

export function filterJournalEntries(
  entries: readonly JournalEntry[],
  filters: { q?: string; cat?: JournalCategoryKey | "all" },
): JournalEntry[] {
  const query = (filters.q ?? "").trim().toLowerCase();
  const category = filters.cat ?? "all";
  return entries.filter((entry) => {
    if (category !== "all" && entry.meta.category !== category) return false;
    if (query && !journalEntryHaystack(entry).includes(query)) return false;
    return true;
  });
}

/** Same ordering choices as the standalone journal: newest, oldest, A–Z, shortest read. */
export function sortJournalEntries(
  entries: readonly JournalEntry[],
  sort: JournalSort = "new",
): JournalEntry[] {
  const copy = [...entries];
  switch (sort) {
    case "old":
      copy.sort((a, b) => a.post.date.localeCompare(b.post.date));
      break;
    case "az":
      copy.sort((a, b) => a.post.title.localeCompare(b.post.title));
      break;
    case "short":
      copy.sort((a, b) => a.readMinutes - b.readMinutes);
      break;
    case "new":
    default:
      copy.sort((a, b) => b.post.date.localeCompare(a.post.date));
      break;
  }
  return copy;
}
