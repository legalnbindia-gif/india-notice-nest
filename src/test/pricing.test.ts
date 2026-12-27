import { describe, expect, it } from "vitest";
import { NOTICE_FEE, NOTICE_IMAGE_FEE } from "@/lib/util";

describe("notice pricing", () => {
  it("charges the full published fee: ₹100, or ₹300 with an image", () => {
    expect(NOTICE_FEE).toBe(100);
    expect(NOTICE_IMAGE_FEE).toBe(200);
    expect(NOTICE_FEE + NOTICE_IMAGE_FEE).toBe(300);
  });
});
