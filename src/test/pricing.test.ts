import { describe, expect, it } from "vitest";
import {
  NOTICE_FEE,
  NOTICE_IMAGE_FEE,
  NOTICE_ORIGINAL_FEE,
  NOTICE_ORIGINAL_IMAGE_FEE,
  NOTICE_ORIGINAL_WITH_IMAGE_FEE,
  NOTICE_WITH_IMAGE_FEE,
} from "@/lib/util";

describe("notice pricing", () => {
  it("charges the discounted fee and keeps the original prices for display", () => {
    expect(NOTICE_FEE).toBe(499);
    expect(NOTICE_IMAGE_FEE).toBe(99);
    expect(NOTICE_WITH_IMAGE_FEE).toBe(598);
    expect(NOTICE_FEE + NOTICE_IMAGE_FEE).toBe(598);

    expect(NOTICE_ORIGINAL_FEE).toBe(999);
    expect(NOTICE_ORIGINAL_IMAGE_FEE).toBe(300);
    expect(NOTICE_ORIGINAL_WITH_IMAGE_FEE).toBe(1299);
    expect(NOTICE_FEE).toBeLessThan(NOTICE_ORIGINAL_FEE);
    expect(NOTICE_IMAGE_FEE).toBeLessThan(NOTICE_ORIGINAL_IMAGE_FEE);
  });
});
