import { TRANSLATION_LANGUAGES, type TranslationLanguage } from "../util";

/**
 * Free translation via MyMemory. Server-side, best-effort: failure never blocks saving.
 * The source text is English-style legal copy, so "en" is the source language.
 */
export async function translateText(
  text: string,
  target: TranslationLanguage,
): Promise<string> {
  const src = text.slice(0, 4500);
  const url = new URL("https://api.mymemory.translated.net/get");
  url.searchParams.set("q", src);
  url.searchParams.set("langpair", `en|${target}`);
  const res = await fetch(url, {
    signal: AbortSignal.timeout(8000),
    headers: { "User-Agent": "LegalNoticeBoard/1.0" },
  });
  if (!res.ok) throw new Error(`Translation service returned ${res.status}`);
  const json = (await res.json()) as {
    responseStatus?: number | string;
    responseDetails?: string;
    responseData?: { translatedText?: string };
  };
  const out = json.responseData?.translatedText;
  if (typeof out !== "string" || !out) throw new Error("Translation service returned no text.");
  return out;
}

export async function translateNoticeBody(text: string): Promise<{
  translations: Record<string, string>;
  error: string | null;
}> {
  const translations: Record<string, string> = {};
  let firstError: string | null = null;
  for (const lang of TRANSLATION_LANGUAGES) {
    if (lang === "en") continue;
    try {
      translations[lang] = await translateText(text, lang);
    } catch (e) {
      if (!firstError) firstError = e instanceof Error ? e.message : "Translation failed.";
    }
  }
  return { translations, error: firstError };
}
