import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { getSiteSettings, maintenancePage } from "./lib/server/settings";
import { recordVisit } from "./lib/server/visits";

  // Takes the public site down while the admin console stays reachable.
const maintenanceMiddleware = createMiddleware().server(async ({ next, request }) => {
  if (request.method !== "GET") return next();
  const url = new URL(request.url);
  const isConsole = url.pathname.startsWith("/admin");
  const isAsset = url.pathname.startsWith("/assets") || url.pathname.includes(".");
  if (isConsole || isAsset) return next();

  const settings = await getSiteSettings().catch(() => ({ maintenance: false, message: "" }));
  if (!settings.maintenance) return next();
  return new Response(maintenancePage(settings.message), {
    status: 503,
    headers: { "content-type": "text/html; charset=utf-8", "retry-after": "3600" },
  });
});

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// Start installs this automatically when src/start.ts is absent; defining the
// file opts out, so re-add it explicitly to keep server functions protected
// from cross-site requests.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

// Counts anonymous page visits (hashed visitor id, no raw IPs stored).
// Deliberately not awaited: tracking must never add latency or break a request.
const visitMiddleware = createMiddleware().server(async ({ next, request }) => {
  const response = await next();
  void recordVisit(request).catch(() => undefined);
  return response;
});

// Baseline security headers on every response. The CSP is production-only so
// Vite's dev tooling (HMR, inline preamble) keeps working locally.
const securityHeadersMiddleware = createMiddleware().server(async ({ next }) => {
  const result = await next();
  const response = result instanceof Response ? result : result.response;
  if (!(response instanceof Response)) return result;
  const headers = new Headers(response.headers);
  headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (process.env["NODE_ENV"] === "production") {
    headers.set(
      "Content-Security-Policy",
      [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' https://sdk.cashfree.com",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob: https:",
        "font-src 'self' data:",
        "connect-src 'self' https:",
        "frame-src https:",
        "form-action 'self' https:",
        "object-src 'none'",
        "base-uri 'self'",
        "frame-ancestors 'none'",
      ].join("; "),
    );
  }
  const secured = new Response(response.body, { status: response.status, headers });
  return result instanceof Response ? secured : { ...result, response: secured };
});

// Lets the CDN (Vercel) cache public pages for signed-out visitors.
// Responses that carry a session cookie are never marked cacheable.
const cacheHeadersMiddleware = createMiddleware().server(async ({ next, request }) => {
  const result = await next();
  const response = result instanceof Response ? result : result.response;
  if (!(response instanceof Response)) return result;
  if (request.method !== "GET" || response.status !== 200) return result;

  const url = new URL(request.url);
  const publicPage =
    url.pathname === "/" ||
    url.pathname === "/filings" ||
    url.pathname === "/filings/" ||
    /^\/filings\/[^/]+$/.test(url.pathname) ||
    url.pathname.startsWith("/blog");
  const hasSession = (request.headers.get("cookie") ?? "").includes("lnb_");
  if (!publicPage || hasSession || response.headers.has("cache-control")) return result;

  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
  const cached = new Response(response.body, { status: response.status, headers });
  return result instanceof Response ? cached : { ...result, response: cached };
});

// requestMiddleware runs on every request; functionMiddleware only on server functions, where
// client sendContext is unvalidated input. Append to these arrays, never replace them.
// Enabling Lovable Cloud adds functionMiddleware: [attachSupabaseAuth], the bearer token that
// requireSupabaseAuth server functions need. Add it by hand only if Lovable Cloud or a
// user-managed Supabase project is connected, no middleware here sets Authorization, and the
// project did not intentionally replace it.
export const startInstance = createStart(() => ({
  requestMiddleware: [
    securityHeadersMiddleware,
    maintenanceMiddleware,
    errorMiddleware,
    csrfMiddleware,
    cacheHeadersMiddleware,
    visitMiddleware,
  ],
}));
