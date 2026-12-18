import { describe, expect, it } from "vitest";
import {
  istDateKey,
  makeDemoNotice,
  matchesDemoNotice,
  noticeDisplay,
  publicationKey,
  getDemoNotice,
  type DemoFilters,
} from "@/lib/registry-demo";

const filters: DemoFilters = { query: "", state: "", category: "", period: "", from: "", to: "" };
describe("Registry notice rules", () => {
  it("changes the displayed day at midnight IST, not UTC midnight", () => {
    expect(istDateKey(new Date("2026-12-05T18:29:59Z"))).toBe("2026-12-05");
    expect(istDateKey(new Date("2026-12-05T18:30:00Z"))).toBe("2026-12-06");
  });
  it("anchors publication dates to the current Indian day", () => {
    expect(publicationKey("2026-12-06", 1)).toBe("2026-12-05");
    expect(publicationKey("2027-01-01", 1)).toBe("2026-12-31");
  });
  it("includes both boundaries of a custom publication date range", () => {
    const range = { ...filters, from: "2026-12-03", to: "2026-12-05" };
    expect(matchesDemoNotice(makeDemoNotice(0), range, "2026-12-05")).toBe(true);
    expect(matchesDemoNotice(makeDemoNotice(6), range, "2026-12-05")).toBe(true);
    expect(matchesDemoNotice(makeDemoNotice(9), range, "2026-12-05")).toBe(false);
    expect(matchesDemoNotice(makeDemoNotice(0), { ...range, to: "2026-12-04" }, "2026-12-05")).toBe(
      false,
    );
  });
  it("only returns the selected state", () => {
    expect(
      matchesDemoNotice(makeDemoNotice(0), { ...filters, state: "Karnataka" }, "2026-12-05"),
    ).toBe(true);
    expect(
      matchesDemoNotice(makeDemoNotice(1), { ...filters, state: "Karnataka" }, "2026-12-05"),
    ).toBe(false);
  });
  it("only returns the selected category", () => {
    const selected = { ...filters, category: "Lost, Misplaced & Duplicate Documents" };
    expect(matchesDemoNotice(makeDemoNotice(3), selected, "2026-12-05")).toBe(true);
    expect(matchesDemoNotice(makeDemoNotice(2), selected, "2026-12-05")).toBe(false);
  });
  it("preserves the submitted language in Original mode", () => {
    const notice = makeDemoNotice(0);
    const original = structuredClone(notice.copy.kn);
    expect(noticeDisplay(notice, "original")).toEqual({
      ...notice.copy.kn,
      language: "kn",
      translated: false,
    });
    expect(noticeDisplay(notice, "en").translated).toBe(true);
    expect(noticeDisplay(notice, "hi").language).toBe("hi");
    expect(noticeDisplay(notice, "kn").translated).toBe(false);
    expect(notice.copy.kn).toEqual(original);
  });
  it("supports both user-submitted and newspaper-sourced demo notices", () => {
    expect(makeDemoNotice(0).source).toBe("user");
    expect(makeDemoNotice(1).source).toBe("newspaper");
  });
  it("keeps reference titles within 5–30 and bodies within 50–300 characters", () => {
    for (let i = 0; i < 100; i++) {
      for (const copy of Object.values(makeDemoNotice(i).copy)) {
        expect(copy.title.length).toBeGreaterThanOrEqual(5);
        expect(copy.title.length).toBeLessThanOrEqual(30);
        expect(copy.text.length).toBeGreaterThanOrEqual(50);
        expect(copy.text.length).toBeLessThanOrEqual(300);
      }
    }
  });
  it("applies Google-style word rules", () => {
    const n = makeDemoNotice(0);
    expect(matchesDemoNotice(n, { ...filters, all: "proposes client" }, "2026-12-05")).toBe(true);
    expect(matchesDemoNotice(n, { ...filters, none: "client" }, "2026-12-05")).toBe(false);
    expect(matchesDemoNotice(n, { ...filters, any: "zzz client" }, "2026-12-05")).toBe(true);
    expect(matchesDemoNotice(n, { ...filters, exact: "proposes client" }, "2026-12-05")).toBe(false);
  });
  it("opens a notice by its shareable ID", () => {
    expect(getDemoNotice(makeDemoNotice(7).id)?.index).toBe(7);
    expect(getDemoNotice("LNB-2026-000001")).toBeUndefined();
  });
  it("falls back to original text for languages without a translation", () => {
    const n = makeDemoNotice(0);
    expect(noticeDisplay(n, "mr")).toMatchObject({ language: n.originalLanguage, translated: false });
  });
});
