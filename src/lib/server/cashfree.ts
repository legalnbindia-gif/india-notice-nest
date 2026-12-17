/**
 * Cashfree test-mode integration. When CASHFREE_APP_ID / CASHFREE_SECRET are absent,
 * payments fall back to a clearly-labelled local simulation so the flow still works.
 */
export type CreateOrderResult = {
  orderId: string;
  paymentSessionId: string | null;
  mode: "cashfree" | "simulated";
};

export function cashfreeConfigured(): boolean {
  return Boolean(process.env["CASHFREE_APP_ID"] && process.env["CASHFREE_SECRET"]);
}

export async function createCashfreeOrder(params: {
  orderId: string;
  amount: number;
  customerEmail: string;
  customerName: string;
  noticeReference: string;
}): Promise<CreateOrderResult> {
  if (!cashfreeConfigured()) {
    return { orderId: params.orderId, paymentSessionId: null, mode: "simulated" };
  }
  const res = await fetch("https://sandbox.cashfree.com/pg/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-version": "2023-08-01",
      "x-client-id": process.env["CASHFREE_APP_ID"]!,
      "x-client-secret": process.env["CASHFREE_SECRET"]!,
    },
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify({
      order_id: params.orderId,
      order_amount: params.amount,
      order_currency: "INR",
      customer_details: {
        customer_email: params.customerEmail,
        customer_name: params.customerName,
        customer_phone: "9999999999",
      },
      order_meta: { return_url: `${process.env["PUBLIC_BASE_URL"] ?? ""}/pay/{order_id}` },
      order_note: `Publication fee · ${params.noticeReference}`,
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Cashfree order failed (${res.status}): ${body.slice(0, 200)}`);
  }
  const json = (await res.json()) as { order_id?: string; payment_session_id?: string };
  if (!json.order_id) throw new Error("Cashfree did not return an order id.");
  return {
    orderId: json.order_id,
    paymentSessionId: json.payment_session_id ?? null,
    mode: "cashfree",
  };
}

export async function verifyCashfreeOrder(orderId: string): Promise<{ paid: boolean; transactionId: string | null }> {
  const res = await fetch(`https://sandbox.cashfree.com/pg/orders/${encodeURIComponent(orderId)}`, {
    headers: {
      "x-api-version": "2023-08-01",
      "x-client-id": process.env["CASHFREE_APP_ID"]!,
      "x-client-secret": process.env["CASHFREE_SECRET"]!,
    },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Cashfree verify failed (${res.status}).`);
  const json = (await res.json()) as {
    order_status?: string;
    order_meta?: { transaction_id?: string };
  };
  return {
    paid: json.order_status === "PAID",
    transactionId: json.order_meta?.transaction_id ?? null,
  };
}
