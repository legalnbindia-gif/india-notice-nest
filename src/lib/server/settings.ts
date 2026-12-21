import { getStore } from "./store";

/** Site-wide settings, cached in memory for a few seconds to keep requests cheap. */
const SETTINGS_ID = "site";
const CACHE_MS = 3000;

export type SiteSettings = { maintenance: boolean; message: string };

let cached: { value: SiteSettings; at: number } | undefined;

export function clearSettingsCache(): void {
  cached = undefined;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.value;
  const store = await getStore();
  const doc = await store.settings.findOne({ _id: SETTINGS_ID });
  const value: SiteSettings = {
    maintenance: Boolean(doc?.maintenance),
    message: doc?.maintenanceMessage ?? "",
  };
  cached = { value, at: Date.now() };
  return value;
}

export async function setMaintenance(
  enabled: boolean,
  updatedBy: string,
  message = "",
): Promise<void> {
  const store = await getStore();
  await store.settings.updateOne(
    { _id: SETTINGS_ID },
    {
      $set: {
        maintenance: enabled,
        maintenanceMessage: message,
        updatedAt: new Date(),
        updatedBy,
      },
    },
    { upsert: true },
  );
  clearSettingsCache();
}

/** Standalone page shown to visitors while the site is taken down. */
export function maintenancePage(message: string): string {
  const note = message
    ? `<p style="margin-top:12px">${message.replace(/[<>&]/g, "")}</p>`
    : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Legal Notice Board</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f6f1e7; color: #2a2317; font-family: Georgia, "Times New Roman", serif; }
  main { max-width: 32rem; padding: 2rem; text-align: center; }
  h1 { font-size: 2rem; letter-spacing: 0.08em; text-transform: uppercase; margin: 0; }
  .rule { border-top: 4px double #2a2317; margin: 1.25rem auto; max-width: 20rem; }
  p { color: #6b6152; line-height: 1.6; }
</style>
</head>
<body>
<main>
  <h1>Legal Notice Board</h1>
  <div class="rule"></div>
  <p>We'll be with you soon.</p>
  ${note}
</main>
</body>
</html>`;
}
