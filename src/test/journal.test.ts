import { describe, expect, it } from "vitest";

import {
  JOURNAL_ENTRIES,
  formatJournalDate,
  getJournalCategory,
  getJournalEntry,
  getPrevNextEntries,
  getRelatedEntries,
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

  it("orders the newest posts first for the blog listing", () => {
    const newest = [...JOURNAL_ENTRIES].sort((a, b) => b.post.date.localeCompare(a.post.date));
    expect(newest[0]?.post.slug).toBe("newspaper-notice-vs-digital-public-notice");
    expect(newest.every((entry, index) => index === 0 || newest[index - 1]!.post.date >= entry.post.date)).toBe(true);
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
