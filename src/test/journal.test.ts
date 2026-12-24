import { describe, expect, it } from "vitest";

import {
  JOURNAL_ENTRIES,
  filterJournalEntries,
  formatJournalDate,
  getJournalCategory,
  getJournalEntry,
  getPrevNextEntries,
  getRelatedEntries,
  sortJournalEntries,
} from "@/lib/journal";
import { journalArt } from "@/lib/journal-art";

describe("The Notice Journal", () => {
  it("indexes the 20 canonical guides in numbered order", () => {
    expect(JOURNAL_ENTRIES).toHaveLength(20);
    expect(JOURNAL_ENTRIES.map((entry) => entry.meta.number)).toEqual(
      Array.from({ length: 20 }, (_, index) => index + 1),
    );
    JOURNAL_ENTRIES.forEach((entry) => {
      expect(entry.inJournal).toBe(true);
      expect(entry.blocks.length).toBeGreaterThan(3);
      expect(entry.faq.length).toBeGreaterThan(0);
      expect(entry.meta.illustrationAlt.length).toBeGreaterThan(10);
      expect(entry.words).toBeGreaterThan(400);
      expect(entry.readMinutes).toBeGreaterThanOrEqual(3);
      expect(getJournalCategory(entry).name.length).toBeGreaterThan(0);
    });
  });

  it("formats dates like the standalone journal", () => {
    expect(formatJournalDate("2026-12-18")).toBe("18 Dec 2026");
    expect(formatJournalDate("2026-01-02")).toBe("2 Jan 2026");
  });

  it("filters by category and multi-word query", () => {
    expect(filterJournalEntries(JOURNAL_ENTRIES, { cat: "identity" })).toHaveLength(5);
    const passport = filterJournalEntries(JOURNAL_ENTRIES, { q: "  lost passport " });
    expect(passport.map((entry) => entry.post.slug)).toContain("lost-passport-india-reissue");
    const combined = filterJournalEntries(JOURNAL_ENTRIES, {
      cat: "business",
      q: "share certificate",
    });
    expect(combined.map((entry) => entry.post.slug)).toEqual(["lost-share-certificates-duplicate"]);
    expect(filterJournalEntries(JOURNAL_ENTRIES, { q: "no-such-guide-xyz" })).toHaveLength(0);
  });

  it("sorts newest, oldest, A–Z and shortest read", () => {
    const newest = sortJournalEntries(JOURNAL_ENTRIES, "new");
    expect(newest[0]?.post.slug).toBe("newspaper-notice-vs-digital-public-notice");
    const oldest = sortJournalEntries(JOURNAL_ENTRIES, "old");
    expect(oldest[0]!.post.date.localeCompare(newest[0]!.post.date)).toBeLessThanOrEqual(0);
    const az = sortJournalEntries(JOURNAL_ENTRIES, "az");
    expect(az[0]?.post.title.localeCompare(az[1]!.post.title)).toBeLessThanOrEqual(0);
    const shortest = sortJournalEntries(JOURNAL_ENTRIES, "short");
    expect(shortest[0]!.readMinutes).toBeLessThanOrEqual(
      shortest[shortest.length - 1]!.readMinutes,
    );
  });

  it("selects related, previous and next guides", () => {
    const first = JOURNAL_ENTRIES[0]!;
    const related = getRelatedEntries(first);
    expect(related).toHaveLength(3);
    expect(related[0]?.meta.category).toBe("identity");
    expect(related.every((entry) => entry.post.slug !== first.post.slug)).toBe(true);

    const { prev, next } = getPrevNextEntries(first);
    expect(prev).toBeUndefined();
    expect(next?.meta.number).toBe(2);

    const last = JOURNAL_ENTRIES[JOURNAL_ENTRIES.length - 1]!;
    expect(getPrevNextEntries(last).next).toBeUndefined();
    expect(getPrevNextEntries(last).prev?.meta.number).toBe(19);
  });

  it("keeps legacy short posts routable in the journal shell", () => {
    const legacy = getJournalEntry("what-is-a-legal-public-notice");
    expect(legacy).toBeDefined();
    expect(legacy?.inJournal).toBe(false);
    expect(legacy?.blocks.length).toBeGreaterThan(0);
    expect(getRelatedEntries(legacy!)).toHaveLength(0);
    expect(getPrevNextEntries(legacy!)).toEqual({});
  });

  it("renders an SVG illustration for the hero and every guide", () => {
    for (let scene = 0; scene <= 20; scene++) {
      const svg = journalArt(scene, `Scene ${scene}`);
      expect(svg).toContain("<svg viewBox=\"0 0 800 500\"");
      expect(svg).toContain(`aria-label="Scene ${scene}"`);
      expect(svg).not.toContain("undefined");
    }
  });
});
