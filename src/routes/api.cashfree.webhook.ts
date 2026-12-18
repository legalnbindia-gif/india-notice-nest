import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cashfreeModeForGateway, cashfreeSecret } from "@/lib/server/cashfree";
import { failPayment, markPaymentPaid } from "@/lib/server/payments";
import { getStore } from "@/lib/server/store";

type CashfreeWebhook = {
  type?: string;
  data?: {
    order?: { order_id?: string };
    order_id?: string;
    payment?: { payment_status?: string; cf_payment_id?: number | string };
  };
};

export const Route = createFileRoute("/api/cashfree/webhook")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const raw = await request.text();
        const signature = request.headers.get("x-webhook-signature");
        const timestamp = request.headers.get("x-webhook-timestamp");
        if (!signature || !timestamp) {
          return Response.json({ error: "missing signature" }, { status: 400 });
        }

        let payload: CashfreeWebhook;
        try {
          payload = JSON.parse(raw) as CashfreeWebhook;
        } catch {
          return Response.json({ error: "invalid payload" }, { status: 400 });
        }

        const orderId = payload.data?.order?.order_id ?? payload.data?.order_id;
        if (!orderId) return Response.json({ ok: true, ignored: "no order id" });

        const store = await getStore();
        const payment = await store.payments.findOne({ orderId });
        if (!payment) return Response.json({ ok: true, ignored: "unknown order" });

        const mode = cashfreeModeForGateway(payment.gateway);
        const secret = mode ? cashfreeSecret(mode) : null;
        if (!secret) {
          return Response.json({ error: "gateway not configured" }, { status: 500 });
        }

        // Cashfree signs `timestamp + rawBody` with HMAC-SHA256, base64 encoded.
        const expected = createHmac("sha256", secret).update(timestamp + raw).digest("base64");
        const given = Buffer.from(signature);
        const computed = Buffer.from(expected);
        if (given.length !== computed.length || !timingSafeEqual(given, computed)) {
          return Response.json({ error: "invalid signature" }, { status: 401 });
        }

        const paymentStatus = payload.data?.payment?.payment_status;
        const cfPaymentId = payload.data?.payment?.cf_payment_id;

        if (payload.type === "PAYMENT_SUCCESS_WEBHOOK" || paymentStatus === "SUCCESS") {
          await markPaymentPaid(
            payment,
            cfPaymentId != null ? String(cfPaymentId) : null,
            "cashfree-webhook",
          );
        } else if (payload.type === "PAYMENT_FAILED_WEBHOOK" || paymentStatus === "FAILED") {
          await failPayment(payment);
        }

        return Response.json({ ok: true });
      },
    },
  },
});
