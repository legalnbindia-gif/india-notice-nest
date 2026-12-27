import { describe, expect, it } from "vitest";
import {
  NOTICE_PREVIEW_CHARS,
  noticePreviewText,
  noticeTextTruncated,
  previewNoticeTexts,
} from "@/lib/notice-preview";

describe("notice previews", () => {
  it("keeps short text untouched", () => {
    expect(noticePreviewText("A short notice.")).toBe("A short notice.");
    expect(noticeTextTruncated("A short notice.")).toBe(false);
  });

  it("limits long text to 400 characters including the ellipsis", () => {
    const preview = noticePreviewText("a".repeat(500));
    expect(preview).toHaveLength(NOTICE_PREVIEW_CHARS);
    expect(preview).toBe(`${"a".repeat(399)}…`);
    expect(noticeTextTruncated("a".repeat(500))).toBe(true);
  });

  it("truncates the body and translations and records which were cut", () => {
    const preview = previewNoticeTexts("b".repeat(450), {
      hi: "ह".repeat(450),
      en: "Short translation",
    });
    expect(preview.body).toHaveLength(NOTICE_PREVIEW_CHARS);
    expect(preview.translations["hi"]).toHaveLength(NOTICE_PREVIEW_CHARS);
    expect(preview.translations["en"]).toBe("Short translation");
    expect(preview.truncatedLanguages).toEqual(["original", "hi"]);
  });
});
