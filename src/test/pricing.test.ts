import { describe, expect, it } from "vitest";
import {
  LIVE_IMAGE_FEE,
  LIVE_NOTICE_FEE,
  NOTICE_FEE,
  NOTICE_IMAGE_FEE,
  liveNoticeAmount,
} from "@/lib/util";

describe("notice pricing", () => {
  it("keeps the standard fee for test/stub payments", () => {
    expect(NOTICE_FEE).toBe(100);
    expect(NOTICE_IMAGE_FEE).toBe(200);
  });

  it("charges the small live amount: ₹10, or ₹30 with an image", () => {
    expect(LIVE_NOTICE_FEE).toBe(10);
    expect(LIVE_IMAGE_FEE).toBe(20);
    expect(liveNoticeAmount(false)).toBe(10);
    expect(liveNoticeAmount(true)).toBe(30);
  });
});
