import type { NoticeDoc, NoticeStatus } from "./dbTypes";

export function referenceGenerate(): string {
  return `LNB-2026-${String(Math.floor(100000 + Math.random() * 900000))}`;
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

export const NOTICE_FEE = 100;

export const TRANSLATION_LANGUAGES = ["en", "hi", "gu", "kn"] as const;
export type TranslationLanguage = (typeof TRANSLATION_LANGUAGES)[number];

export const LANGUAGE_LABELS: Record<TranslationLanguage, string> = {
  en: "English",
  hi: "Hindi",
  gu: "Gujarati",
  kn: "Kannada",
};

const STATUS_ORDER: NoticeStatus[] = [
  "pending_payment",
  "pending_review",
  "published",
  "revision_requested",
  "rejected",
];

export function statusRank(s: NoticeStatus): number {
  return STATUS_ORDER.indexOf(s);
}
