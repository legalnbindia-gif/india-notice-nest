/** Maximum characters shown before the "Read more" control. */
export const NOTICE_PREVIEW_CHARS = 400;

/** Returns a preview of at most `maxChars` characters, ending in an ellipsis when cut. */
export function noticePreviewText(text: string, maxChars = NOTICE_PREVIEW_CHARS): string {
  if (maxChars <= 0) return "";
  const chars = Array.from(text);
  if (chars.length <= maxChars) return text;
  if (maxChars === 1) return "…";
  return `${chars.slice(0, maxChars - 1).join("").trimEnd()}…`;
}

/** True when the text is longer than the preview limit. */
export function noticeTextTruncated(text: string, maxChars = NOTICE_PREVIEW_CHARS): boolean {
  return Array.from(text).length > maxChars;
}

/** Truncates a notice body and every stored translation for list/cache responses. */
export function previewNoticeTexts(
  body: string,
  translations: Record<string, string> = {},
  maxChars = NOTICE_PREVIEW_CHARS,
): {
  body: string;
  translations: Record<string, string>;
  truncatedLanguages: string[];
} {
  const truncatedLanguages: string[] = [];
  const previewBody = noticePreviewText(body, maxChars);
  if (previewBody !== body) truncatedLanguages.push("original");

  const previewTranslations: Record<string, string> = {};
  for (const [lang, text] of Object.entries(translations)) {
    const preview = noticePreviewText(text, maxChars);
    if (preview !== text) truncatedLanguages.push(lang);
    previewTranslations[lang] = preview;
  }

  return { body: previewBody, translations: previewTranslations, truncatedLanguages };
}
