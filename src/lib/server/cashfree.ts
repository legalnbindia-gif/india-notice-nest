/**
 * Cashfree payment gateway (API v6, 2026-01-01).
 *
 * Two environments share this code:
 *   - test       → https://sandbox.cashfree.com/pg   (CASHFREE_TEST_APP_ID / CASHFREE_TEST_SECRET_KEY)
 *   - production → https://api.cashfree.com/pg       (CASHFREE_PROD_APP_ID / CASHFREE_PROD_SECRET_KEY)
 *
 * When the keys for an environment are absent the order falls back to a
 * clearly-labelled local simulation so the flow still works.
 */
export type CashfreeMode = "test" | "production";

const BASE_URLS: Record<CashfreeMode, string> = {
  test: "https://sandbox.cashfree.com/pg",
  production: "https://api.cashfree.com/pg",
};

const API_VERSION = "2026-01-01";

function credentials(mode: CashfreeMode): { id: string; secret: string } | null {
  if (mode === "production") {
    const id = process.env["CASHFREE_PROD_APP_ID"];
    const secret = process.env["CASHFREE_PROD_SECRET_KEY"];
    return id && secret ? { id, secret } : null;
  }
  const id = process.env["CASHFREE_TEST_APP_ID"] || process.env["CASHFREE_APP_ID"];
  const secret = process.env["CASHFREE_TEST_SECRET_KEY"] || process.env["CASHFREE_SECRET"];
  return id && secret ? { id, secret } : null;
}

export function cashfreeConfigured(mode: CashfreeMode): boolean {
  return credentials(mode) !== null;
}

/** The client secret for an environment, used to verify webhook signatures. */
export function cashfreeSecret(mode: CashfreeMode): string | null {
  return credentials(mode)?.secret ?? null;
}

/** Maps a stored payment gateway to the Cashfree environment it used. */
export function cashfreeModeForGateway(gateway: string): CashfreeMode | null {
  if (gateway === "cashfree_prod") return "production";
  if (gateway === "cashfree_test") return "test";
  return null;
}

export type CreateOrderResult = {
  orderId: string;
  paymentSessionId: string | null;
  mode: "cashfree" | "simulated";
};

function authHeaders(mode: CashfreeMode): Record<string, string> {
  const creds = credentials(mode);
  if (!creds) throw new Error(`Cashfree ${mode} credentials are not configured.`);
  return {
    "Content-Type": "application/json",
    "x-api-version": API_VERSION,
    "x-client-id": creds.id,
    "x-client-secret": creds.secret,
  };
}

/**
 * Public origin for the post-payment redirect. Cashfree rejects localhost,
 * so the return_url is omitted unless this is a real public URL.
 */
function publicBaseUrl(): string | null {
  const raw = process.env["PUBLIC_BASE_URL"]?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (!/^https?:$/.test(url.protocol)) return null;
    if (["localhost", "127.0.0.1", "0.0.0.0"].includes(url.hostname)) return null;
    return raw.replace(/\/+$/, "");
  } catch {
    return null;
  }
}

export async function createCashfreeOrder(params: {
  orderId: string;
  amount: number;
  customerEmail: string;
  customerName: string;
  customerPhone?: string;
  noticeReference: string;
  mode: CashfreeMode;
}): Promise<CreateOrderResult> {
  if (!cashfreeConfigured(params.mode)) {
    return { orderId: params.orderId, paymentSessionId: null, mode: "simulated" };
  }

  const phone = (params.customerPhone ?? "").replace(/\D/g, "").slice(-10) || "9999999999";
  const baseUrl = publicBaseUrl();

  const res = await fetch(`${BASE_URLS[params.mode]}/orders`, {
    method: "POST",
    headers: authHeaders(params.mode),
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify({
      order_id: params.orderId,
      order_amount: params.amount,
      order_currency: "INR",
      customer_details: {
        customer_id: params.noticeReference,
        customer_email: params.customerEmail,
        customer_name: params.customerName,
        customer_phone: phone,
      },
      order_meta: baseUrl
        ? {
            return_url: `${baseUrl}/profile?verify=${encodeURIComponent(params.orderId)}`,
            notify_url: `${baseUrl}/api/cashfree/webhook`,
          }
        : undefined,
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

export async function verifyCashfreeOrder(
  orderId: string,
  mode: CashfreeMode,
): Promise<{ paid: boolean; transactionId: string | null; found: boolean }> {
  const res = await fetch(
    `${BASE_URLS[mode]}/orders/${encodeURIComponent(orderId)}`,
    {
      headers: authHeaders(mode),
      signal: AbortSignal.timeout(10000),
    },
  );
  // 404 means Cashfree does not know this order (nothing was paid, or the
  // order belongs to another environment).
  if (res.status === 404) return { paid: false, transactionId: null, found: false };
  if (!res.ok) throw new Error(`Cashfree verify failed (${res.status}).`);
  const json = await res.json() as {
    order_status?: string;
    order_meta?: { transaction_id?: string };
  };
  return {
    paid: json.order_status === "PAID",
    transactionId: json.order_meta?.transaction_id ?? null,
    found: true,
  };
}

/** Refunds a paid order. Returns the refund id and Cashfree's refund status. */
export async function createCashfreeRefund(params: {
  orderId: string;
  amount: number;
  refundId: string;
  note: string;
  mode: CashfreeMode;
}): Promise<{ refundId: string; status: string | null }> {
  const res = await fetch(
    `${BASE_URLS[params.mode]}/orders/${encodeURIComponent(params.orderId)}/refunds`,
    {
      method: "POST",
      headers: authHeaders(params.mode),
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        refund_amount: params.amount,
        refund_id: params.refundId,
        refund_note: params.note.slice(0, 100),
      }),
    },
  );
  // 409: this refund_id was already created (safe retry).
  if (res.status === 409) return { refundId: params.refundId, status: "ALREADY_EXISTS" };
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Cashfree refund failed (${res.status}): ${body.slice(0, 200)}`);
  }
  const json = (await res.json()) as { refund_id?: string; refund_status?: string };
  return { refundId: json.refund_id ?? params.refundId, status: json.refund_status ?? null };
}
