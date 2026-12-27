import { describe, it, expect } from "vitest";
import {
  initialManagementState,
  createLinkedNotice,
  moderateNotice,
  recordDemoPayment,
  dashboardMetrics,
  objectionCutoff,
  DEMO_OWNER,
} from "@/lib/management-demo";
import { declarationSchema } from "@/lib/post-notice";
import { NOTICE_FEE } from "@/lib/util";
describe("publication integrity in management preview", () => {
  it("creates a correction with an explicit previous ID without changing the published original", () => {
    const state = initialManagementState();
    const original = state.notices[0]!;
    const next = createLinkedNotice(
      state,
      original.id,
      "Correction",
      "Corrected legal notice wording supplied by its publisher.",
      DEMO_OWNER,
      "2026-12-17",
    );
    expect(next.notices[0]?.previousId).toBe(original.id);
    expect(next.notices[0]?.id).not.toBe(original.id);
    expect(next.notices.find((n) => n.id === original.id)).toEqual(original);
  });
  it("a retraction is a separate notice, not deletion", () => {
    const state = initialManagementState();
    const original = state.notices[0]!;
    const next = createLinkedNotice(
      state,
      original.id,
      "Retraction",
      "The publisher retracts this notice because it was issued in error.",
      DEMO_OWNER,
      "2026-12-17",
    );
    expect(next.notices[0]?.kind).toBe("Retraction");
    expect(next.notices.find((n) => n.id === original.id)?.status).toBe("Published");
  });
  it("only the original publisher may create a linked notice", () => {
    expect(() =>
      createLinkedNotice(
        initialManagementState(),
        "LNB-2026-004800",
        "Correction",
        "This is a valid length correction.",
        "other-user",
        "2026-12-17",
      ),
    ).toThrow("Only your published");
  });
  it("cannot modify a published record through moderation", () => {
    expect(() =>
      moderateNotice(
        initialManagementState(),
        "LNB-2026-004800",
        "Rejected",
        "Some reason",
        "2026-12-17",
      ),
    ).toThrow("not awaiting review");
  });
  it("requires payment before approval", () => {
    expect(() =>
      moderateNotice(initialManagementState(), "LNB-2026-004803", "Published", "", "2026-12-17"),
    ).toThrow("Payment is pending");
  });
  it("requires feedback for revision or rejection", () => {
    expect(() =>
      moderateNotice(
        initialManagementState(),
        "LNB-2026-004802",
        "Revision requested",
        "",
        "2026-12-17",
      ),
    ).toThrow("Enter a reason");
  });
  it("approval updates the dashboard and publication date", () => {
    const state = initialManagementState();
    const next = moderateNotice(state, "LNB-2026-004802", "Published", "", "2026-12-17");
    expect(dashboardMetrics(next).published).toBe(dashboardMetrics(state).published + 1);
    expect(next.notices.find((n) => n.id === "LNB-2026-004802")?.date).toBe("2026-12-17");
  });
  it("demo payment records the current fee only for the owner and unlocks linked notice approval", () => {
    const state = createLinkedNotice(
      initialManagementState(),
      "LNB-2026-004800",
      "Correction",
      "Corrected legal notice wording supplied by its publisher.",
      DEMO_OWNER,
      "2026-12-17",
    );
    const id = state.notices[0]!.id;
    expect(() => recordDemoPayment(state, id, "other-user")).toThrow();
    const paid = recordDemoPayment(state, id, DEMO_OWNER);
    expect(dashboardMetrics(paid).revenue).toBe(dashboardMetrics(state).revenue + NOTICE_FEE);
    const approved = moderateNotice(paid, id, "Published", "", "2026-12-17");
    expect(approved.notices[0]?.previousId).toBe("LNB-2026-004800");
  });
  it("requires explicit acknowledgement that publication cannot be edited", () => {
    expect(
      declarationSchema.safeParse({ declaration: true, immutableAcknowledged: false }).success,
    ).toBe(false);
    expect(
      declarationSchema.safeParse({ declaration: true, immutableAcknowledged: true }).success,
    ).toBe(true);
  });
  it("calculates objection cutoff using publication date plus days", () => {
    expect(objectionCutoff("2026-12-25", 14)).toBe("2027-01-08");
    expect(objectionCutoff("2026-12-25", 0)).toBeNull();
  });
});
