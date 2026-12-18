import { describe, expect, it } from "vitest";
import { getStore } from "@/lib/server/store";
import { refundPayment } from "@/lib/server/payments";
import type { PaymentDoc } from "@/lib/server/dbTypes";

function payment(overrides: Partial<PaymentDoc>): PaymentDoc {
  return {
    _id: "pay_refund_test",
    noticeId: "ntc_refund_test",
    userId: "usr_refund_test",
    amount: 100,
    status: "success",
    gateway: "simulated",
    orderId: "order_refund_test",
    transactionId: "sim_1",
    createdAt: new Date(),
    ...overrides,
  };
}

describe("payment refunds", () => {
  it("marks a simulated successful payment as refunded", async () => {
    const store = await getStore();
    const doc = payment({});
    await store.payments.insertOne(doc);

    await refundPayment(doc, "Rejected notice TEST");

    const updated = await store.payments.findOne({ _id: doc._id });
    expect(updated?.status).toBe("refunded");
    expect(updated?.refundId).toMatch(/^simrefund/);
    expect(updated?.refundedAt).toBeInstanceOf(Date);
  });

  it("leaves a payment that was never successful alone", async () => {
    const store = await getStore();
    const doc = payment({ _id: "pay_refund_pending", status: "pending" });
    await store.payments.insertOne(doc);

    await refundPayment(doc, "note");

    const updated = await store.payments.findOne({ _id: doc._id });
    expect(updated?.status).toBe("pending");
    expect(updated?.refundId).toBeUndefined();
  });
});
