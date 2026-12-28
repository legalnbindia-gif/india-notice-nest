import { describe, expect, it } from "vitest";
import {
  MAX_NOTICE_IMAGES,
  normalizeStoredNoticeImages,
  orderedNoticeImages,
  validateNoticeImageSelection,
} from "@/lib/notice-images";

const url = (name: string) => `https://res.cloudinary.com/demo/image/upload/${name}.jpg`;

describe("notice image selection", () => {
  it("allows a notice without images", () => {
    expect(validateNoticeImageSelection([], null)).toEqual({
      images: [],
      primaryImageUrl: null,
    });
    expect(validateNoticeImageSelection(undefined, undefined)).toEqual({
      images: [],
      primaryImageUrl: null,
    });
  });

  it("accepts up to four images with a chosen primary", () => {
    const images = ["one", "two", "three", "four"].map(url);
    expect(validateNoticeImageSelection(images, images[2])).toEqual({
      images,
      primaryImageUrl: images[2],
    });
  });

  it("rejects more than four images", () => {
    const images = Array.from({ length: MAX_NOTICE_IMAGES + 1 }, (_, i) => url(`img-${i}`));
    expect(() => validateNoticeImageSelection(images, images[0])).toThrow("at most 4 images");
  });

  it("rejects images without a primary image", () => {
    const images = [url("one"), url("two")];
    expect(() => validateNoticeImageSelection(images, null)).toThrow("Choose a primary image");
    expect(() => validateNoticeImageSelection(images, "")).toThrow("Choose a primary image");
  });

  it("rejects a primary image that is not one of the uploaded images", () => {
    const images = [url("one"), url("two")];
    expect(() => validateNoticeImageSelection(images, url("other"))).toThrow(
      "Primary image must be one of the uploaded images",
    );
  });

  it("rejects invalid or duplicate image URLs", () => {
    expect(() => validateNoticeImageSelection(["not-a-url"], "not-a-url")).toThrow("valid URL");
    expect(() => validateNoticeImageSelection([url("one"), url("one")], url("one"))).toThrow(
      "different",
    );
  });

  it("falls back to the legacy single imageUrl for stored notices", () => {
    expect(normalizeStoredNoticeImages(undefined, url("legacy"))).toEqual({
      images: [url("legacy")],
      primaryImageUrl: url("legacy"),
    });
  });

  it("orders the primary image first for the notice page", () => {
    const images = [url("one"), url("two"), url("three")];
    expect(orderedNoticeImages(images, images[1])).toEqual([url("two"), url("one"), url("three")]);
  });
});
