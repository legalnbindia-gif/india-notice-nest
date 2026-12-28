import { describe, expect, it } from "vitest";
import { NOTICE_FEE, NOTICE_ORIGINAL_FEE } from "@/lib/util";

describe("notice pricing", () => {
  it("charges one flat discounted fee and keeps the original price for display", () => {
    expect(NOTICE_FEE).toBe(499);
    expect(NOTICE_ORIGINAL_FEE).toBe(999);
    expect(NOTICE_FEE).toBeLessThan(NOTICE_ORIGINAL_FEE);
  });
});
