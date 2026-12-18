import type { PaymentDoc } from "./dbTypes";
import { findNotice, logActivity, updateNotice, updatePayment } from "./store";
import { translateNoticeBody } from "./translate";
import { cashfreeModeForGateway, verifyCashfreeOrder } from "./cashfree";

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
  await updateNotice(payment.noticeId, { status: "pending_review" });

  // Best-effort translation after payment; never blocks the flow.
  const notice = await findNotice(payment.noticeId);
  if (notice) {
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

  await logActivity(actor, "payment_success", `${payment.orderId} · ₹${payment.amount}`);
}

export async function failPayment(payment: PaymentDoc): Promise<void> {
  if (payment.status !== "pending") return;
  await updatePayment(payment._id, { status: "failed" });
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
        ? "Cashfree has not received a payment for this notice. If money was deducted, it is usually reversed automatically. If you believe you paid, email hello@legalnoticeboard.com with your notice reference."
        : "Cashfree has no record of this payment yet. If you just paid, wait a minute and try again. If money was deducted and it still doesn't show, email hello@legalnoticeboard.com with your notice reference.",
    );
  }
  await markPaymentPaid(payment, result.transactionId, payment.userId);
  return { ok: true };
}
