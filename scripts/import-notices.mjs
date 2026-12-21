/**
 * Imports real newspaper notices into MongoDB and fills in their
 * translations for the languages the site offers.
 *
 * Usage:
 *   node scripts/import-notices.mjs                     # import everything, translate missing languages
 *   node scripts/import-notices.mjs --limit 5           # try a handful first
 *   node scripts/import-notices.mjs --no-translate      # import text only
 *   node scripts/import-notices.mjs --force             # re-translate even when translations exist
 *   node scripts/import-notices.mjs --dry-run           # print what would happen, write nothing
 *
 * Requires MONGODB_URI in .env (or the environment). Translations are
 * checkpointed per notice, so re-running resumes where it stopped.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_FILE = path.join(ROOT, "real_data", "ht_delhi_legal_notices.json");
const LANGUAGES = ["en", "hi", "mr", "ur", "te", "gu", "bn", "kn", "pa", "ta"];
const CHUNK_LIMIT = 1400;
const REQUEST_GAP_MS = 300;

function loadEnv() {
  const envPath = path.join(ROOT, ".env");
  if (!fs.existsSync(envPath)) return {};
  const env = {};
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    env[match[1]] = value;
  }
  return env;
}

const args = process.argv.slice(2);
const limitArg = args.indexOf("--limit");
const LIMIT = limitArg >= 0 ? Number(args[limitArg + 1]) || 0 : 0;
const TRANSLATE = !args.includes("--no-translate");
const FORCE = args.includes("--force");
const DRY_RUN = args.includes("--dry-run");
const DEDUPE = args.includes("--dedupe");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Loose identity for a notice text, so the same notice printed twice is stored once. */
function normalizeText(text) {
  return (text ?? "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[^\p{L}\p{N} ]/gu, "")
    .trim();
}

function chunkText(text, limit = CHUNK_LIMIT) {
  const chunks = [];
  let rest = text.trim();
  while (rest.length > limit) {
    let cut = rest.lastIndexOf(" ", limit);
    if (cut < limit / 2) cut = limit;
    chunks.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) chunks.push(rest);
  return chunks;
}

/** Same public Google endpoint the free-translate package scrapes, without the browser. */
async function translateChunk(text, from, to) {
  const url =
    "https://translate.googleapis.com/translate_a/single" +
    `?client=gtx&sl=${encodeURIComponent(from)}&tl=${encodeURIComponent(to)}&dt=t` +
    `&q=${encodeURIComponent(text)}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "LegalNoticeBoard-Import/1.0" },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`translation service returned ${res.status}`);
  const json = await res.json();
  const out = (json[0] ?? []).map((part) => part?.[0] ?? "").join("");
  if (!out.trim()) throw new Error("translation service returned no text");
  return out;
}

async function translateText(text, from, to) {
  const pieces = [];
  for (const chunk of chunkText(text)) {
    let lastError;
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        pieces.push(await translateChunk(chunk, from, to));
        lastError = undefined;
        break;
      } catch (error) {
        lastError = error;
        await sleep(1000 * attempt);
      }
    }
    if (lastError) throw lastError;
    await sleep(REQUEST_GAP_MS);
  }
  return pieces.join(" ");
}

function publicationCity(publication) {
  const match = /\(([^)]+)\)/.exec(publication ?? "");
  return match?.[1]?.trim() || "New Delhi";
}

function toDoc(item) {
  const publishedAt = new Date(`${item.date}T00:00:00+05:30`);
  return {
    _id: item.id,
    reference: item.id,
    ownerUserId: "",
    category: item.category,
    subcategory: item.subcategory ?? "",
    title: item.title?.trim() || item.subcategory?.trim() || item.category || "(Untitled notice)",
    city: publicationCity(item.publication),
    state: "Delhi",
    body: item.full_text ?? "",
    objectionDays: 0,
    publisherName: item.publication || "Hindustan Times",
    publisherType: "company",
    registration: "",
    contactEmail: "",
    phone: "",
    publicAddress: "",
    imageUrl: item.image ? `/real_data/${item.image.replace(/\\/g, "/")}` : null,
    source: "newspaper",
    sourceLanguage: item.language === "hi" ? "hi" : "en",
    kind: "Original",
    previousNoticeId: null,
    submittedAt: publishedAt,
    publishedAt,
  };
}

async function main() {
  const env = { ...loadEnv(), ...process.env };
  if (!env.MONGODB_URI) {
    console.error("MONGODB_URI is not set (add it to .env). Nothing to import into.");
    process.exit(1);
  }

  const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  const items = (data.notices ?? []).slice(0, LIMIT > 0 ? LIMIT : undefined);
  console.log(`Importing ${items.length} notices from ${path.basename(DATA_FILE)}${DRY_RUN ? " (dry run)" : ""}`);

  const { MongoClient } = await import("mongodb");
  const client = new MongoClient(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
  });
  await client.connect();
  const collection = client.db().collection("notices");

  if (DEDUPE) {
    const all = await collection.find({ _id: /^HT-DEL-/ }).sort({ _id: 1 }).toArray();
    const seen = new Set();
    const repeated = [];
    for (const doc of all) {
      const key = normalizeText(doc.body);
      if (!key) continue;
      if (seen.has(key)) repeated.push(doc._id);
      else seen.add(key);
    }
    if (repeated.length > 0 && !DRY_RUN) {
      await collection.deleteMany({ _id: { $in: repeated } });
    }
    console.log(
      `Deduplicated: ${repeated.length} repeated notice(s) ${DRY_RUN ? "would be" : ""} removed${repeated.length ? `: ${repeated.join(", ")}` : ""}.`,
    );
    await client.close();
    return;
  }

  const seenTexts = new Set();

  let inserted = 0;
  let updated = 0;
  let skipped = 0;
  let translated = 0;
  let failed = 0;

  try {
    for (const [index, item] of items.entries()) {
      const textKey = normalizeText(item.full_text);
      if (textKey && seenTexts.has(textKey)) {
        console.log(`  skip repeated notice ${item.id}`);
        continue;
      }
      if (textKey) seenTexts.add(textKey);
      const doc = toDoc(item);
      const existing = await collection.findOne({ _id: doc._id });
      const sourceLanguage = item.language === "hi" ? "hi" : "en";
      const targets = LANGUAGES.filter((lang) => lang !== sourceLanguage);
      const alreadyTranslated =
        existing &&
        targets.every((lang) => existing.translations?.[lang]) &&
        !existing.translationsError;

      if (DRY_RUN) {
        console.log(
          `  ${existing ? "update" : "insert"} ${doc._id}${TRANSLATE && (FORCE || !alreadyTranslated) ? ` (translate: ${targets.join(",")})` : " (translations cached)"}`,
        );
        continue;
      }

      let translations = null;
      let translationsError = null;
      const shouldTranslate = TRANSLATE && (FORCE || !alreadyTranslated);
      if (shouldTranslate) {
        // Keep what is already stored and fill only the missing languages.
        translations = { ...(existing?.translations ?? {}) };
        if (sourceLanguage !== "en") translations[sourceLanguage] = doc.body;
        for (const lang of targets) {
          if (translations[lang] && !FORCE) continue;
          try {
            translations[lang] = await translateText(doc.body, sourceLanguage, lang);
          } catch (error) {
            translationsError =
              error instanceof Error ? error.message : "translation failed";
            console.warn(`  ! ${doc._id}: ${lang} translation failed (${translationsError})`);
          }
        }
        translated += 1;
      }

      // Non-English titles need translating too, or English readers see Hindi.
      let titleTranslations = null;
      if (TRANSLATE && sourceLanguage !== "en") {
        for (const lang of targets) {
          if (!FORCE && existing?.titleTranslations?.[lang]) continue;
          try {
            titleTranslations ??= { ...(existing?.titleTranslations ?? {}) };
            titleTranslations[lang] = await translateText(doc.title, sourceLanguage, lang);
          } catch (error) {
            console.warn(`  ! ${doc._id}: ${lang} title translation failed`);
          }
        }
      }

      const set = { ...doc };
      const setOnInsert = {
        status: "published",
        reason: null,
        objectionEndDate: null,
      };
      if (translations) {
        set.translations = translations;
        set.translationsError = translationsError;
        set.updatedAt = new Date();
      } else if (!existing) {
        setOnInsert.translations = {};
        setOnInsert.translationsError = null;
        setOnInsert.updatedAt = new Date();
      }
      if (titleTranslations) set.titleTranslations = titleTranslations;
      else if (!existing) setOnInsert.titleTranslations = {};

      await collection.updateOne(
        { _id: doc._id },
        { $set: set, $setOnInsert: setOnInsert },
        { upsert: true },
      );

      if (existing) updated += 1;
      else inserted += 1;
      if (!shouldTranslate) skipped += 1;
      if (translationsError) failed += 1;

      if ((index + 1) % 5 === 0 || index === items.length - 1) {
        console.log(`  ${index + 1}/${items.length} · inserted ${inserted}, updated ${updated}, translated ${translated}`);
      }
    }
  } finally {
    await client.close();
  }

  console.log(
    `Done. inserted ${inserted}, updated ${updated}, skipped (already translated) ${skipped}, translated ${translated}, with translation errors ${failed}.`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
