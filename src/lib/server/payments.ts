import type { PaymentDoc } from "./dbTypes";
import { findNotice, getStore, logActivity, updateNotice, updatePayment } from "./store";
import {
  sendPaymentFailedEmail,
  sendPaymentReceiptEmail,
  sendRefundProcessedEmail,
} from "./email";
import { translateNoticeBody } from "./translate";
import {
  cashfreeModeForGateway,
  createCashfreeRefund,
  verifyCashfreeOrder,
} from "./cashfree";
import { randomUUID } from "node:crypto";

/**
 * Marks a payment successful and moves its notice into review.
 * Idempotent: safe to call from the browser return and the webhook at once.
 */
export async function markPaymentPaid(
  payment: PaymentDoc,
  transactionId: string | null,
  actor: string,
): Promise<void> {
  if (payment.status === "success") return;
  await updatePayment(payment._id, { status: "success", transactionId });

  const notice = await findNotice(payment.noticeId);
  // Only a notice still awaiting payment moves into review. A late or repeated
  // webhook must never resurrect a rejected, approved or published notice.
  if (notice && notice.status === "pending_payment") {
    await updateNotice(notice._id, { status: "pending_review" });

    // Best-effort translation after payment; never blocks the flow.
    try {
      const t = await translateNoticeBody(notice.body);
      await updateNotice(notice._id, {
        translations: t.translations,
        translationsError: t.error,
      });
    } catch {
      /* Translation is best-effort. */
    }
  }

  await logActivity(
    actor,
    "payment_success",
    `${payment.orderId} · ₹${payment.amount}${notice ? "" : " (notice no longer exists)"}`,
  );

  const user = await (await getStore()).users.findOne({ _id: payment.userId });
  if (user) await sendPaymentReceiptEmail(user, notice, payment);
}

export async function failPayment(payment: PaymentDoc): Promise<void> {
  if (payment.status !== "pending") return;
  await updatePayment(payment._id, { status: "failed" });
  const [notice, user] = await Promise.all([
    findNotice(payment.noticeId),
    (await getStore()).users.findOne({ _id: payment.userId }),
  ]);
  if (notice && user) await sendPaymentFailedEmail(user, notice, payment);
}

/**
 * Refunds a successful payment. Cashfree-backed payments are refunded through
 * the gateway; simulated ones are just marked refunded. Throws if Cashfree
 * rejects the refund so a notice is never rejected without its money returned.
 */
export async function refundPayment(payment: PaymentDoc, note: string): Promise<void> {
  if (payment.status === "refunded") return;
  if (payment.status !== "success" && payment.status !== "refund_pending") return;

  const mode = cashfreeModeForGateway(payment.gateway);
  // Persist the refund id BEFORE calling the gateway. If the process dies after
  // Cashfree accepted the refund, a retry reuses the same refund_id (which
  // Cashfree treats idempotently) instead of issuing a second refund.
  const refundId =
    payment.refundId ??
    (mode
      ? `refund${randomUUID().replace(/-/g, "").slice(0, 24)}`
      : `simrefund${randomUUID().replace(/-/g, "").slice(0, 20)}`);
  if (payment.status !== "refund_pending" || payment.refundId !== refundId) {
    await updatePayment(payment._id, { status: "refund_pending", refundId });
  }

  if (mode) {
    await createCashfreeRefund({
      orderId: payment.orderId,
      amount: payment.amount,
      refundId,
      note,
      mode,
    });
  }

  await updatePayment(payment._id, { status: "refunded", refundId, refundedAt: new Date() });
  await logActivity("system", "payment_refunded", `${payment.orderId} · ₹${payment.amount}`);

  const [notice, user] = await Promise.all([
    findNotice(payment.noticeId),
    (await getStore()).users.findOne({ _id: payment.userId }),
  ]);
  if (notice && user) {
    await sendRefundProcessedEmail(user, notice, { ...payment, refundId });
  }
}

/**
 * Asks Cashfree for the order status and applies it to the payment/notice.
 * Throws a user-facing message when the order is not paid.
 */
export async function verifyCashfreePayment(payment: PaymentDoc): Promise<{ ok: true }> {
  if (payment.status === "success") return { ok: true };
  const mode = cashfreeModeForGateway(payment.gateway);
  if (!mode) throw new Error("This payment does not use Cashfree.");

  let result: Awaited<ReturnType<typeof verifyCashfreeOrder>>;
  try {
    result = await verifyCashfreeOrder(payment.orderId, mode);
  } catch {
    throw new Error(
      "We couldn't reach Cashfree to check this payment. Please try again in a moment.",
    );
  }

  if (!result.paid) {
    if (result.found) await failPayment(payment);
    throw new Error(
      result.found
        ? "Cashfree has not received a payment for this notice. If money was deducted, it is usually reversed automatically. If you believe you paid, email contact@raghavy.com with your notice reference."
        : "Cashfree has no record of this payment yet. If you just paid, wait a minute and try again. If money was deducted and it still doesn't show, email contact@raghavy.com with your notice reference.",
    );
  }
  await markPaymentPaid(payment, result.transactionId, payment.userId);
  return { ok: true };
}
