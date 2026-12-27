import type { NoticeDoc, NoticeStatus } from "./server/dbTypes";

/** URL-safe lowercase token for city and publisher names in references. */
export function slugifySegment(value: string, fallback: string): string {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || fallback;
}

export function publisherSlug(name: string): string {
  return slugifySegment(name, "publisher");
}

export type ReferenceParts = {
  city: string;
  date: Date;
  username: string;
  phone: string;
};

/**
 * Human-readable notice reference:
 * LNB-{city}-{yyyymmdd}-{username}-{last 6 digits of phone}.
 */
export function referenceGenerate(parts: ReferenceParts): string {
  const city = slugifySegment(parts.city, "india");
  const username = slugifySegment(parts.username, "user");
  const ymd = istDateKey(parts.date).replace(/-/g, "");
  const digits = parts.phone.replace(/\D/g, "");
  const suffix = digits.slice(-6).padStart(6, "0");
  return `LNB-${city}-${ymd}-${username}-${suffix}`;
}

export function newId(prefix: string): string {
  const rnd = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}${rnd}`;
}

/** YYYY-MM-DD in India time (UTC+5:30). */
export function istDateKey(d: Date): string {
  const ist = new Date(d.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
}

export function addDays(d: Date, days: number): Date {
  const out = new Date(d);
  out.setDate(out.getDate() + days);
  return out;
}

export function objectionEndDate(publishedAt: Date, days: number): Date | null {
  if (!days) return null;
  return addDays(publishedAt, days);
}

/** "14 January 2027" style display from a Date. */
export function formatIstLong(d: Date): string {
  return d.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatIstDateTime(d: Date): string {
  return d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
}

/** Current publication fee for a notice (discounted from NOTICE_ORIGINAL_FEE). */
export const NOTICE_FEE = 499;
/** Original undiscounted publication fee, shown struck through in the UI. */
export const NOTICE_ORIGINAL_FEE = 999;
/** Current add-on fee when a supporting image is attached. */
export const NOTICE_IMAGE_FEE = 99;
/** Original undiscounted image add-on fee, shown struck through in the UI. */
export const NOTICE_ORIGINAL_IMAGE_FEE = 300;
/** Current total fee for a notice with a supporting image. */
export const NOTICE_WITH_IMAGE_FEE = NOTICE_FEE + NOTICE_IMAGE_FEE;
/** Original total fee for a notice with a supporting image. */
export const NOTICE_ORIGINAL_WITH_IMAGE_FEE = NOTICE_ORIGINAL_FEE + NOTICE_ORIGINAL_IMAGE_FEE;

/** Validates an optional #rrggbb colour, returning null when absent or invalid. */
export function normalizeHexColor(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed.toLowerCase() : null;
}

/** Black or white text, whichever reads better on the given background. */
export function readableTextColor(background: string): string | undefined {
  const hex = normalizeHexColor(background);
  if (!hex) return undefined;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? "#111111" : "#ffffff";
}

/** Trims each line of a free-text address and drops empty lines. */
export function normalizeAddress(value: string): string {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join("\n");
}

/** Cloudinary delivery URL with auto format/quality and a width cap. */
export function optimizedImageUrl(url: string | null | undefined, width = 900): string | null {
  if (!url) return null;
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  // Leave URLs that already carry a transformation alone.
  if (/\/upload\/[a-z]+_/.test(url)) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
}

/** Short relative time, e.g. "just now", "12 minutes ago", "3 days ago". */export function timeAgo(value: string | Date | null | undefined, now = Date.now()): string {
  if (!value) return "never";
  const then = typeof value === "string" ? new Date(value).getTime() : value.getTime();
  if (!Number.isFinite(then)) return "never";
  const seconds = Math.max(0, Math.round((now - then) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export const TRANSLATION_LANGUAGES = [
  "en",
  "hi",
  "mr",
  "ur",
  "te",
  "gu",
  "bn",
  "kn",
  "pa",
  "ta",
] as const;
export type TranslationLanguage = (typeof TRANSLATION_LANGUAGES)[number];

export const LANGUAGE_LABELS: Record<TranslationLanguage, string> = {
  en: "English",
  hi: "Hindi",
  mr: "Marathi",
  ur: "Urdu",
  te: "Telugu",
  gu: "Gujarati",
  bn: "Bengali",
  kn: "Kannada",
  pa: "Punjabi",
  ta: "Tamil",
};

const STATUS_ORDER: NoticeStatus[] = [
  "draft",
  "pending_payment",
  "pending_review",
  "approved",
  "published",
  "revision_requested",
  "rejected",
];

export function statusRank(s: NoticeStatus): number {
  return STATUS_ORDER.indexOf(s);
}
