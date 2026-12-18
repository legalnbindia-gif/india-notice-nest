import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cashfreeModeForGateway, cashfreeSecret } from "@/lib/server/cashfree";
import { failPayment, markPaymentPaid } from "@/lib/server/payments";
import { clientIp, enforceRateLimit } from "@/lib/server/ratelimit";
import { getStore } from "@/lib/server/store";

type CashfreeWebhook = {
  type?: string;
  data?: {
    order?: { order_id?: string; order_amount?: number };
    order_id?: string;
    payment?: {
      payment_status?: string;
      cf_payment_id?: number | string;
      payment_amount?: number;
    };
  };
};

const MAX_WEBHOOK_BYTES = 1_000_000;

export const Route = createFileRoute("/api/cashfree/webhook")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          await enforceRateLimit("webhook", clientIp(request), 120, 60);
        } catch {
          return new Response("Too many requests", { status: 429 });
        }

        const raw = await request.text();
        if (raw.length > MAX_WEBHOOK_BYTES) {
          return new Response("Payload too large", { status: 413 });
        }
        const signature = request.headers.get("x-webhook-signature");
        const timestamp = request.headers.get("x-webhook-timestamp");
        if (!signature || !timestamp) {
          return Response.json({ error: "missing signature" }, { status: 400 });
        }

        let payload: CashfreeWebhook | null;
        try {
          payload = JSON.parse(raw) as CashfreeWebhook | null;
        } catch {
          return Response.json({ error: "invalid payload" }, { status: 400 });
        }
        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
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

        // Never trust an event whose amount doesn't match what we recorded.
        const paidAmount = Number(
          payload.data?.payment?.payment_amount ?? payload.data?.order?.order_amount,
        );
        if (Number.isFinite(paidAmount) && Math.abs(paidAmount - payment.amount) > 0.01) {
          console.warn(
            `Cashfree webhook amount mismatch for ${orderId}: got ${paidAmount}, expected ${payment.amount}`,
          );
          return Response.json({ ok: true, ignored: "amount mismatch" });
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
