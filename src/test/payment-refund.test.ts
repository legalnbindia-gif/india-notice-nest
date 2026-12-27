import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
    gateway: "cashfree_prod",
    orderId: "order_refund_test",
    transactionId: "cf_1",
    createdAt: new Date(),
    ...overrides,
  };
}

describe("payment refunds", () => {
  const previousAppId = process.env["CASHFREE_PROD_APP_ID"];
  const previousSecret = process.env["CASHFREE_PROD_SECRET_KEY"];
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    process.env["CASHFREE_PROD_APP_ID"] = "test-app-id";
    process.env["CASHFREE_PROD_SECRET_KEY"] = "test-secret";
    fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ refund_id: "refund_test", refund_status: "PENDING" }),
    }));
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    if (previousAppId === undefined) delete process.env["CASHFREE_PROD_APP_ID"];
    else process.env["CASHFREE_PROD_APP_ID"] = previousAppId;
    if (previousSecret === undefined) delete process.env["CASHFREE_PROD_SECRET_KEY"];
    else process.env["CASHFREE_PROD_SECRET_KEY"] = previousSecret;
  });

  it("refunds a successful Cashfree payment through the gateway", async () => {
    const store = await getStore();
    const doc = payment({});
    await store.payments.insertOne(doc);

    await refundPayment(doc, "Rejected notice TEST");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain(`/orders/${doc.orderId}/refunds`);
    expect(JSON.parse(String(init.body))).toMatchObject({ refund_amount: 100 });

    const updated = await store.payments.findOne({ _id: doc._id });
    expect(updated?.status).toBe("refunded");
    expect(updated?.refundId).toMatch(/^refund/);
    expect(updated?.refundedAt).toBeInstanceOf(Date);
  });

  it("leaves a payment that was never successful alone", async () => {
    const store = await getStore();
    const doc = payment({ _id: "pay_refund_pending", status: "pending" });
    await store.payments.insertOne(doc);

    await refundPayment(doc, "note");

    expect(fetchMock).not.toHaveBeenCalled();
    const updated = await store.payments.findOne({ _id: doc._id });
    expect(updated?.status).toBe("pending");
    expect(updated?.refundId).toBeUndefined();
  });
});
