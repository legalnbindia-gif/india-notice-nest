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
// Analytics must never break a request, so failures are swallowed.
const visitMiddleware = createMiddleware().server(async ({ next, request }) => {
  const response = await next();
  try {
    await recordVisit(request);
  } catch {
    /* ignore analytics failures */
  }
  return response;
});

// requestMiddleware runs on every request; functionMiddleware only on server functions, where
// client sendContext is unvalidated input. Append to these arrays, never replace them.
// Enabling Lovable Cloud adds functionMiddleware: [attachSupabaseAuth], the bearer token that
// requireSupabaseAuth server functions need. Add it by hand only if Lovable Cloud or a
// user-managed Supabase project is connected, no middleware here sets Authorization, and the
// project did not intentionally replace it.
export const startInstance = createStart(() => ({
  requestMiddleware: [maintenanceMiddleware, errorMiddleware, csrfMiddleware, visitMiddleware],
}));
