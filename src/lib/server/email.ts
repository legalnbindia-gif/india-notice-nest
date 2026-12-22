import type { NoticeDoc, PaymentDoc, UserDoc } from "./dbTypes";

/**
 * Transactional email. Prefers SMTP when Titan (TITAN_SMTP_HOST/TITAN_EMAIL/
 * TITAN_PASSWORD) or generic SMTP_HOST/SMTP_USER/SMTP_PASS values are set,
 * otherwise Resend's HTTP API when RESEND_API_KEY is set. EMAIL_FROM (or
 * TITAN_EMAIL) supplies the sender. With neither configured it logs and does
 * nothing, so local development and tests never need a mail account.
 *
 * Every send is best-effort: a mail failure must never fail the action that
 * triggered it (signup, payment, review decision).
 */

type Message = { to: string; subject: string; html: string; text: string };
export type RenderedEmail = { subject: string; html: string; text: string };

const BRAND = "Legal Notice Board";
const FOUNDATION = "Raghavy Foundation";
const CONTACT = "contact@raghavy.com";

// Print-shop palette: paper, ink, one stamp red, one seal blue.
const G = "Georgia,'Times New Roman',serif";
const A = "Arial,Helvetica,sans-serif";
const M = "'Courier New',Courier,monospace";
const P = {
  outer: "#edeade",
  sheet: "#fbfaf6",
  line: "#d9d3c1",
  rule: "#211d15",
  ink: "#211d15",
  body: "#3a352a",
  mut: "#7c7565",
  red: "#b23a1d",
  blue: "#28518f",
} as const;

// Dark-mode overrides carried by every message (client class-based + [data-ogsc]).
const DARK: Array<[string, string]> = [
  ["k-outer", "background:#17150f"],
  ["k-sheet", "background:#201d16;border-color:#3b372b"],
  ["k-h", "color:#ece7d9"],
  ["k-p", "color:#cfc9ba"],
  ["k-mut", "color:#98917e"],
  ["k-rule", "border-color:#3b372b"],
  ["k-label", "color:#98917e"],
  ["k-value", "color:#ece7d9"],
  ["k-link", "color:#9db8e8"],
  ["k-stamp-r", "color:#e2694a;border-color:#e2694a"],
  ["k-stamp-b", "color:#8fa8dc;border-color:#8fa8dc"],
  ["k-stamp-i", "color:#ece7d9;border-color:#ece7d9"],
  ["k-step-d", "border-color:#cfc9ba"],
  ["k-step-c", "border-color:#e2694a"],
  ["k-step-f", "border-color:#3b372b"],
  ["k-total", "border-color:#cfc9ba"],
  ["k-btn-ink", "background:#ece7d9"],
  ["k-btn-ink-a", "color:#17150f"],
  ["k-btn-red", "background:#d95a3a"],
];

function darkBlock(scope: string): string {
  return DARK.map(
    ([cls, props]) =>
      `${scope ? `${scope} ` : ""}.${cls}{${props
        .split(";")
        .map((decl) => `${decl.trim()} !important`)
        .join(";")}}`,
  ).join("\n");
}

function baseUrl(): string {
  return (process.env["PUBLIC_BASE_URL"] ?? "https://www.legalnoticeboard.com").replace(/\/$/, "");
}

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtDate(date: Date): string {
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
}

function gatewayLabel(gateway: PaymentDoc["gateway"]): string {
  return gateway === "cashfree_prod"
    ? "Cashfree (live)"
    : gateway === "cashfree_test"
      ? "Cashfree (test)"
      : "Simulated";
}

function noticeUrl(noticeId: string): string {
  return `${baseUrl()}/filings/${encodeURIComponent(noticeId)}`;
}

let smtpTransport: import("nodemailer").Transporter | null = null;

function smtpConfig(): { host: string; user: string; pass: string; port: number } | null {
  const host = process.env["TITAN_SMTP_HOST"] ?? process.env["SMTP_HOST"];
  const user = process.env["TITAN_EMAIL"] ?? process.env["SMTP_USER"];
  const pass = process.env["TITAN_PASSWORD"] ?? process.env["SMTP_PASS"];
  const port = Number(process.env["TITAN_SMTP_PORT"] ?? process.env["SMTP_PORT"] ?? 587);
  if (!host || !user || !pass) return null;
  return { host, user, pass, port };
}

async function smtpSender(): Promise<import("nodemailer").Transporter | null> {
  const config = smtpConfig();
  if (!config) return null;
  if (!smtpTransport) {
    const { default: nodemailer } = await import("nodemailer");
    smtpTransport = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.port === 465,
      auth: { user: config.user, pass: config.pass },
    });
  }
  return smtpTransport;
}

/** EMAIL_FROM wins; otherwise the Titan mailbox address is used with a display name. */
function fromAddress(): string | undefined {
  const titan = process.env["TITAN_EMAIL"];
  return process.env["EMAIL_FROM"] ?? (titan ? `${BRAND} <${titan}>` : undefined);
}

async function deliver(message: Message): Promise<void> {
  const from = fromAddress();
  if (!from) {
    console.info(`[email] EMAIL_FROM / TITAN_EMAIL not configured; skipped "${message.subject}" to ${message.to}`);
    return;
  }

  try {
    const transport = await smtpSender();
    if (transport) {
      await transport.sendMail({
        from,
        to: message.to,
        subject: message.subject,
        html: message.html,
        text: message.text,
      });
      return;
    }
  } catch (error) {
    console.error("[email] SMTP send error:", error);
    return;
  }

  const key = process.env["RESEND_API_KEY"];
  if (!key) {
    console.info(`[email] no SMTP or Resend credentials; skipped "${message.subject}" to ${message.to}`);
    return;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error(`[email] send failed (${res.status}): ${body.slice(0, 200)}`);
    }
  } catch (error) {
    console.error("[email] send error:", error);
  }
}

/* ------------------------------ design system ------------------------------ */

const h = (title: string) =>
  `<h1 class="k-h" style="margin:0 0 10px;font:700 21px/1.3 ${G};color:${P.ink};">${title}</h1>`;

const p = (html: string) =>
  `<p class="k-p" style="margin:0 0 12px;font:400 15px/1.7 ${G};color:${P.body};">${html}</p>`;

const small = (html: string) =>
  `<p class="k-mut" style="margin:14px 0 0;font:400 12px/1.65 ${A};color:${P.mut};">${html}</p>`;

function stamp(tone: "r" | "b" | "i", text: string): string {
  const color = tone === "r" ? P.red : tone === "b" ? P.blue : P.ink;
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px;"><tr>
    <td class="k-stamp-${tone}" style="border:3px double ${color};padding:7px 15px;font:700 11px ${A};letter-spacing:2.6px;text-transform:uppercase;color:${color};">${text}</td>
  </tr></table>`;
}

type LedgerRow = {
  k: string;
  v: string;
  mono?: boolean;
  accent?: string | undefined;
  total?: boolean;
};

function ledger(rows: LedgerRow[]): string {
  const trs = rows
    .map((row, i) => {
      const last = i === rows.length - 1;
      const border = row.total
        ? `border-top:3px double ${P.rule};`
        : last
          ? ""
          : `border-bottom:1px solid ${P.line};`;
      const cls = row.total ? "k-value k-total" : "k-value k-rule";
      const font = row.total ? `700 16px ${G}` : row.mono ? `400 13px ${M}` : `400 14px ${G}`;
      return `<tr>
      <td class="k-label k-rule" style="padding:9px 2px;${border}font:700 10px ${A};letter-spacing:1.5px;text-transform:uppercase;color:${P.mut};width:46%;vertical-align:top;">${row.k}</td>
      <td class="${cls}" align="right" style="padding:9px 2px;${border}font:${font};color:${row.accent ?? P.ink};vertical-align:top;">${row.v}</td>
    </tr>`;
    })
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="k-rule" style="border-top:1px solid ${P.rule};border-bottom:1px solid ${P.rule};margin:16px 0 4px;">${trs}</table>`;
}

function btn(label: string, href: string, tone: "ink" | "red"): string {
  const ink = tone === "ink";
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 6px;"><tr>
    <td class="${ink ? "k-btn-ink" : "k-btn-red"}" bgcolor="${ink ? P.ink : P.red}" style="mso-padding-alt:12px 26px;">
      <a class="${ink ? "k-btn-ink-a" : ""}" href="${href}" target="_blank" style="display:inline-block;padding:12px 26px;font:700 12.5px ${A};letter-spacing:1px;text-transform:uppercase;color:${P.sheet};text-decoration:none;">${label}</a>
    </td></tr></table>`;
}

const link = (label: string, href: string) =>
  `<p style="margin:12px 0 0;font:600 13px ${A};"><a class="k-link" href="${href}" target="_blank" style="color:${P.blue};text-decoration:underline;">${label} &rarr;</a></p>`;

const note = (html: string) =>
  `<p class="k-mut k-rule" style="margin:16px 0 2px;border-top:1px solid ${P.line};border-bottom:1px solid ${P.line};padding:11px 0;font:italic 400 13.5px/1.65 ${G};color:${P.mut};">${html}</p>`;

const quote = (text: string, by: string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0 2px;"><tr>
  <td class="k-rule" style="border-left:2px solid ${P.rule};padding:2px 0 2px 16px;">
    <span class="k-h" style="font:italic 400 15px/1.65 ${G};color:${P.ink};">&ldquo;${text}&rdquo;</span><br>
    <span class="k-mut" style="font:600 11px ${A};letter-spacing:.4px;color:${P.mut};">&mdash; ${by}</span>
  </td></tr></table>`;

function steps(current: number, failed = -1): string {
  const names = ["Received", "Payment", "Review", "Published"];
  const cells = names
    .map((stage, i) => {
      const state = i === failed ? "f" : i < current ? "d" : i === current ? "c" : "f";
      const bar = state === "d" ? "k-step-d" : state === "c" ? "k-step-c" : "k-step-f";
      const label = state === "d" ? "k-value" : state === "c" ? "k-stamp-r" : "k-mut";
      const word = i === failed ? "failed" : state === "d" ? "done" : state === "c" ? "now" : "&mdash;";
      const border = state === "d" ? P.rule : state === "c" ? P.red : P.line;
      const color = state === "d" ? P.ink : state === "c" ? P.red : P.mut;
      return `<td width="25%" class="${bar}" style="border-top:3px solid ${border};padding:9px 6px 0 0;vertical-align:top;">
      <div class="${label}" style="font:700 9.5px ${A};letter-spacing:1.5px;text-transform:uppercase;color:${color};">${stage}</div>
      <div class="${label}" style="font:italic 400 10.5px ${G};color:${color};padding-top:2px;">${word}</div>
    </td>`;
    })
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:26px 0 0;"><tr>${cells}</tr></table>`;
}

type Shell = {
  subject: string;
  preheader: string;
  reference: string;
  stampText: string;
  tone: "r" | "b" | "i";
  inner: string;
  step?: { current: number; failed?: number };
};

function renderShell(mail: Shell): string {
  const body = mail.inner + (mail.step ? steps(mail.step.current, mail.step.failed) : "");
  return `<!doctype html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<meta name="x-apple-disable-message-reformatting">
<title>${escapeHtml(mail.subject)}</title>
<style>
body{margin:0;padding:0;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
table{border-collapse:collapse}
:root{color-scheme:light dark;supported-color-schemes:light dark}
@media (prefers-color-scheme:dark){
${darkBlock("")}
${darkBlock("[data-ogsc]")}
}
${darkBlock("body.force-dark")}
</style>
<!--[if mso]><style>table{border-collapse:collapse;mso-table-lspace:0;mso-table-rspace:0}</style><![endif]-->
</head>
<body class="k-outer" style="margin:0;padding:0;background:${P.outer};">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${escapeHtml(mail.preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="k-outer" bgcolor="${P.outer}" style="background:${P.outer};">
<tr><td align="center" style="padding:30px 12px 34px;">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;">
  <tr><td class="k-sheet" bgcolor="${P.sheet}" style="background:${P.sheet};border:1px solid ${P.line};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td style="padding:28px 36px 0;">
        <div class="k-h" style="font:700 15px ${G};letter-spacing:3px;color:${P.ink};">LEGAL NOTICE BOARD</div>
        <div class="k-mut" style="font:italic 400 11.5px ${G};color:${P.mut};padding-top:3px;">Statutory &amp; public notices &middot; Notice desk</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="k-rule" style="border-top:1px solid ${P.rule};margin-top:14px;"><tr>
          <td class="k-mut" style="padding-top:8px;font:400 11px ${M};color:${P.mut};">Ref: ${escapeHtml(mail.reference)}</td>
          <td class="k-mut" align="right" style="padding-top:8px;font:400 11px ${M};color:${P.mut};">${fmtDate(new Date())} IST</td>
        </tr></table>
      </td></tr>
      <tr><td style="padding:20px 36px 32px;">
        ${stamp(mail.tone, mail.stampText)}
        ${body}
      </td></tr>
    </table>
  </td></tr>
  <tr><td style="padding:16px 8px 0;">
    <div class="k-rule" style="border-top:1px solid ${P.line};padding-top:14px;">
      <p class="k-mut" style="margin:0 0 5px;font:400 11px/1.6 ${A};color:${P.mut};">Need help? Write to <a class="k-link" href="mailto:${CONTACT}" style="color:${P.blue};text-decoration:underline;">${CONTACT}</a>.</p>
      <p class="k-mut" style="margin:0 0 8px;font:400 11px/1.6 ${A};color:${P.mut};">${BRAND} &middot; ${FOUNDATION} &middot; India</p>
      <p style="margin:0 0 8px;font:600 11px ${A};"><a class="k-link" href="${baseUrl()}/terms" target="_blank" style="color:${P.blue};text-decoration:underline;">Terms</a> &nbsp;&middot;&nbsp; <a class="k-link" href="${baseUrl()}/privacy" target="_blank" style="color:${P.blue};text-decoration:underline;">Privacy</a></p>
      <p class="k-mut" style="margin:0 0 5px;font:italic 400 10.5px/1.6 ${G};color:${P.mut};">You receive this transactional message because you have an account or an active notice with ${BRAND}. Publication on ${BRAND} does not constitute legal advice.</p>
      <p class="k-mut" style="margin:0;font:400 10.5px ${A};color:${P.mut};">&copy; ${new Date().getFullYear()} ${BRAND}</p>
    </div>
  </td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body>
</html>`;
}

function textOf(mail: Shell, lines: string[]): string {
  return [
    mail.subject,
    `${BRAND} · Notice desk`,
    "",
    ...lines,
    "",
    "—",
    `Need help? ${CONTACT}`,
    `${BRAND} · ${FOUNDATION} · India`,
    `Terms: ${baseUrl()}/terms · Privacy: ${baseUrl()}/privacy`,
    `You receive this because you have an account or notice with ${BRAND}. This is not legal advice.`,
  ].join("\n");
}

function rendered(mail: Shell, lines: string[]): RenderedEmail {
  return { subject: mail.subject, html: renderShell(mail), text: textOf(mail, lines) };
}

/* --------------------------------- templates -------------------------------- */

type NoticeLike = Pick<NoticeDoc, "_id" | "reference" | "title" | "amount">;
type PaymentLike = Pick<
  PaymentDoc,
  "orderId" | "amount" | "gateway" | "transactionId" | "createdAt"
> & { refundId?: string | null };

export function renderWelcomeEmail(user: Pick<UserDoc, "email" | "name">): RenderedEmail {
  return rendered(
    {
      subject: `Welcome to ${BRAND}`,
      preheader: "Your notice desk is ready — draft, pay and publish statutory notices.",
      reference: "ACCOUNT",
      stampText: "Account open",
      tone: "i",
      inner:
        h("Your notice desk is ready.") +
        p(
          `Welcome to ${BRAND}, ${escapeHtml(user.name || "there")}. Draft, pay for and publish statutory and public notices without visiting a newspaper office.`,
        ) +
        ledger([
          { k: "Step one", v: "Draft your notice" },
          { k: "Step two", v: "Pay &amp; pass review" },
          { k: "Step three", v: "Published, on the record" },
        ]) +
        btn("Draft your first notice", `${baseUrl()}/post-a-notice`, "ink") +
        small("Most notices are reviewed within one business day of payment."),
    },
    [
      `Welcome to ${BRAND}, ${user.name || "there"}.`,
      "Draft, pay for and publish statutory and public notices online.",
      "1. Draft  2. Pay & pass review  3. Published",
      `Draft a notice: ${baseUrl()}/post-a-notice`,
    ],
  );
}

export function renderNoticeReceivedEmail(
  notice: NoticeLike,
  needsPayment: boolean,
): RenderedEmail {
  return rendered(
    {
      subject: `Notice ${notice.reference} received${needsPayment ? " · payment due" : " · in review"}`,
      preheader: needsPayment
        ? "Complete the payment to send your notice into legal review."
        : "Payment confirmed; your notice is in legal review.",
      reference: notice.reference,
      stampText: needsPayment ? "Payment due" : "In review",
      tone: needsPayment ? "r" : "b",
      step: { current: needsPayment ? 1 : 2 },
      inner:
        h("We have received your notice.") +
        p(
          `Notice <b>${escapeHtml(notice.reference)}</b>${notice.title ? ` &mdash; ${escapeHtml(notice.title)}` : ""} is saved.`,
        ) +
        ledger([
          { k: "Notice ID", v: escapeHtml(notice.reference), mono: true },
          { k: "Status", v: needsPayment ? "Awaiting payment" : "In legal review" },
          { k: needsPayment ? "Amount due" : "Amount paid", v: `&#8377;${notice.amount}`, accent: needsPayment ? P.red : undefined },
        ]) +
        btn(
          needsPayment ? `Pay &#8377;${notice.amount}` : "Track this notice",
          `${baseUrl()}/profile`,
          needsPayment ? "red" : "ink",
        ) +
        small(
          needsPayment
            ? "UPI, cards and netbanking accepted. Your draft stays reserved while payment is pending."
            : "No action is needed right now. We will write when it is approved, published, or needs a revision.",
        ),
    },
    [
      `Notice ${notice.reference} is saved.`,
      needsPayment ? `Amount due: Rs ${notice.amount}.` : "Payment confirmed; it is in legal review.",
      needsPayment ? `Complete payment: ${baseUrl()}/profile` : `Track it: ${baseUrl()}/profile`,
    ],
  );
}

export function renderPaymentFailedEmail(
  notice: NoticeLike,
  payment: PaymentLike,
): RenderedEmail {
  return rendered(
    {
      subject: `Payment failed · ${notice.reference} — retry`,
      preheader: "Nothing was charged. If your bank shows a debit it auto-reverses.",
      reference: notice.reference,
      stampText: "Payment failed",
      tone: "r",
      step: { current: 1, failed: 1 },
      inner:
        h("The payment did not go through.") +
        p(
          `We could not confirm payment of <b>&#8377;${payment.amount}</b> for <b>${escapeHtml(notice.reference)}</b>. Nothing has been charged &mdash; if your bank shows a debit, it reverses automatically.`,
        ) +
        note(
          "Common causes: the UPI request expired &middot; the bank page was closed before confirmation &middot; a daily limit was reached.",
        ) +
        btn("Retry payment", `${baseUrl()}/profile`, "red") +
        small("Your draft is saved exactly as you left it."),
    },
    [
      `Payment of Rs ${payment.amount} could not be confirmed for ${notice.reference}.`,
      "Nothing was charged. Any bank debit auto-reverses.",
      `Retry: ${baseUrl()}/profile`,
    ],
  );
}

export function renderPaymentReminderEmail(
  notice: NoticeLike,
  payment: PaymentLike,
): RenderedEmail {
  return rendered(
    {
      subject: `Reminder: payment due for ${notice.reference}`,
      preheader: "Your notice is drafted and reserved, but still unpaid.",
      reference: notice.reference,
      stampText: "Payment pending",
      tone: "r",
      step: { current: 1 },
      inner:
        h("Your notice is waiting on payment.") +
        p(
          `<b>${escapeHtml(notice.reference)}</b> is drafted and reserved. Completing payment takes under a minute and sends it into review.`,
        ) +
        ledger([
          { k: "Notice ID", v: escapeHtml(notice.reference), mono: true },
          { k: "Amount", v: `&#8377;${payment.amount}`, accent: P.red },
          { k: "Created", v: fmtDate(payment.createdAt) },
        ]) +
        btn(`Pay &#8377;${payment.amount} now`, `${baseUrl()}/profile`, "red") +
        small("If you no longer wish to publish, ignore this email and nothing is charged."),
    },
    [
      `${notice.reference} is drafted but unpaid.`,
      `Amount: Rs ${payment.amount}.`,
      `Pay now: ${baseUrl()}/profile`,
    ],
  );
}

export function renderPaymentReceiptEmail(
  notice: Pick<NoticeDoc, "_id" | "reference" | "title"> | null,
  payment: PaymentLike,
): RenderedEmail {
  const reference = notice?.reference ?? "(notice removed)";
  return rendered(
    {
      subject: `Receipt for ${reference} · ₹${payment.amount}`,
      preheader: "Payment confirmed. Your notice is in the review queue.",
      reference,
      stampText: "Paid in full",
      tone: "b",
      inner:
        h(`Receipt for &#8377;${payment.amount}.`) +
        p(`Payment confirmed against <b>${escapeHtml(reference)}</b>.`) +
        ledger([
          { k: "Notice ID", v: escapeHtml(reference), mono: true },
          { k: "Paid on", v: fmtDate(payment.createdAt) },
          { k: "Gateway", v: gatewayLabel(payment.gateway) },
          { k: "Order", v: escapeHtml(payment.orderId), mono: true },
          ...(payment.transactionId
            ? [{ k: "Transaction", v: escapeHtml(payment.transactionId), mono: true }]
            : []),
          { k: "Total paid", v: `&#8377;${payment.amount}`, total: true },
        ]) +
        (notice ? btn("View notice", noticeUrl(notice._id), "ink") : "") +
        small("Keep this email as your receipt. Your notice is now in the review queue."),
    },
    [
      `Payment confirmed for ${reference}.`,
      `Amount: Rs ${payment.amount} · Gateway: ${gatewayLabel(payment.gateway)}`,
      `Order: ${payment.orderId}`,
      ...(payment.transactionId ? [`Transaction: ${payment.transactionId}`] : []),
      "Your notice is now in the review queue.",
    ],
  );
}

export type NoticeStatusEmail = "approved" | "published" | "revision_requested" | "rejected";

const STATUS_COPY: Record<
  NoticeStatusEmail,
  { heading: string; subject: string; stamp: string; tone: "r" | "b" | "i"; line: string }
> = {
  approved: {
    heading: "Approved &mdash; publication scheduled.",
    subject: "approved",
    stamp: "Approved",
    tone: "b",
    line: "It has been approved and will be added to the public registry shortly.",
  },
  published: {
    heading: "Your notice is published.",
    subject: "is now published",
    stamp: "Published",
    tone: "r",
    line: "It is now part of the public record. The published page is your proof of publication.",
  },
  revision_requested: {
    heading: "One fix before we can publish.",
    subject: "needs a revision",
    stamp: "Revision requested",
    tone: "r",
    line: "The registry team asked for changes before it can be approved.",
  },
  rejected: {
    heading: "We could not publish this notice.",
    subject: "was rejected",
    stamp: "Rejected",
    tone: "r",
    line: "The registry team could not approve it.",
  },
};

export function renderNoticeStatusEmail(
  notice: NoticeLike,
  status: NoticeStatusEmail,
  reason: string | null,
  refunded = false,
): RenderedEmail {
  const copy = STATUS_COPY[status];
  const published = status === "published" ? new Date() : null;
  return rendered(
    {
      subject: `Notice ${notice.reference} ${copy.subject}`,
      preheader: copy.line,
      reference: notice.reference,
      stampText: copy.stamp,
      tone: copy.tone,
      step: {
        current: status === "published" ? 4 : status === "approved" ? 3 : 2,
        ...(status === "rejected" ? { failed: 2 } : {}),
      },
      inner:
        h(copy.heading) +
        p(
          `Notice <b>${escapeHtml(notice.reference)}</b>${notice.title ? ` &mdash; ${escapeHtml(notice.title)}` : ""}`,
        ) +
        p(copy.line) +
        (reason ? quote(escapeHtml(reason), "Registry reviewer") : "") +
        (refunded ? p(`Your payment of <b>&#8377;${notice.amount}</b> has been refunded.`) : "") +
        ledger([
          { k: "Notice ID", v: escapeHtml(notice.reference), mono: true },
          { k: "Status", v: copy.stamp },
          ...(published ? [{ k: "Published", v: fmtDate(published) }] : []),
        ]) +
        btn(
          status === "revision_requested" ? "Edit &amp; resubmit" : "Open your profile",
          `${baseUrl()}/profile`,
          status === "published" || status === "approved" ? "ink" : "red",
        ) +
        (status === "published" ? link("View published notice", noticeUrl(notice._id)) : "") +
        (status === "revision_requested"
          ? small("Edit the notice from your profile and resubmit it. No new payment is needed.")
          : ""),
    },
    [
      `Notice ${notice.reference}: ${copy.stamp}.`,
      copy.line,
      ...(reason ? [`Reason: ${reason}`] : []),
      ...(refunded ? [`Refund: Rs ${notice.amount}.`] : []),
      `Open: ${baseUrl()}/profile`,
    ],
  );
}

export function renderRefundProcessedEmail(
  notice: NoticeLike,
  payment: PaymentLike,
): RenderedEmail {
  const refund = payment.refundId ?? "processed";
  return rendered(
    {
      subject: `Refund processed · ${notice.reference} · ₹${payment.amount}`,
      preheader: "The amount has been returned to your original payment method.",
      reference: notice.reference,
      stampText: "Refund processed",
      tone: "b",
      inner:
        h("Your refund has been processed.") +
        p(
          `We have returned <b>&#8377;${payment.amount}</b> for <b>${escapeHtml(notice.reference)}</b> to your original payment method. Banks typically post it within 5&ndash;7 business days.`,
        ) +
        ledger([
          { k: "Refund", v: `&#8377;${payment.amount}` },
          { k: "Reference", v: escapeHtml(refund), mono: true },
          { k: "Order", v: escapeHtml(payment.orderId), mono: true },
          { k: "Gateway", v: gatewayLabel(payment.gateway) },
        ]) +
        small("If it has not arrived within 7 business days, reply with the reference above."),
    },
    [
      `Rs ${payment.amount} refunded for ${notice.reference}.`,
      `Reference: ${refund} · Order: ${payment.orderId}`,
      "Banks post within 5-7 business days.",
    ],
  );
}

/* -------------------------------- send wrappers -------------------------------- */

async function send(renderedMail: RenderedEmail, to: string): Promise<void> {
  await deliver({ to, ...renderedMail });
}

export async function sendWelcomeEmail(user: Pick<UserDoc, "email" | "name">): Promise<void> {
  await send(renderWelcomeEmail(user), user.email);
}

export async function sendNoticeReceivedEmail(
  user: Pick<UserDoc, "email" | "name">,
  notice: NoticeLike,
  needsPayment: boolean,
): Promise<void> {
  await send(renderNoticeReceivedEmail(notice, needsPayment), user.email);
}

export async function sendPaymentFailedEmail(
  user: Pick<UserDoc, "email" | "name">,
  notice: NoticeLike,
  payment: PaymentLike,
): Promise<void> {
  await send(renderPaymentFailedEmail(notice, payment), user.email);
}

export async function sendPaymentReminderEmail(
  user: Pick<UserDoc, "email" | "name">,
  notice: NoticeLike,
  payment: PaymentLike,
): Promise<void> {
  await send(renderPaymentReminderEmail(notice, payment), user.email);
}

export async function sendPaymentReceiptEmail(
  user: Pick<UserDoc, "email" | "name">,
  notice: Pick<NoticeDoc, "_id" | "reference" | "title"> | null,
  payment: PaymentLike,
): Promise<void> {
  await send(renderPaymentReceiptEmail(notice, payment), user.email);
}

export async function sendNoticeStatusEmail(
  user: Pick<UserDoc, "email" | "name">,
  notice: NoticeLike,
  status: NoticeStatusEmail,
  reason: string | null,
  refunded = false,
): Promise<void> {
  await send(renderNoticeStatusEmail(notice, status, reason, refunded), user.email);
}

export async function sendRefundProcessedEmail(
  user: Pick<UserDoc, "email" | "name">,
  notice: NoticeLike,
  payment: PaymentLike,
): Promise<void> {
  await send(renderRefundProcessedEmail(notice, payment), user.email);
}
