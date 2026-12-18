import { createServerFn } from "@tanstack/react-start";
import { createHash } from "node:crypto";

function cloudinaryConfig(): { cloudName: string; apiKey: string; apiSecret: string } | null {
  const cloudName = process.env["CLOUDINARY_CLOUD_NAME"];
  const apiKey = process.env["CLOUDINARY_API_KEY"];
  const apiSecret = process.env["CLOUDINARY_API_SECRET"];
  return cloudName && apiKey && apiSecret ? { cloudName, apiKey, apiSecret } : null;
}

export function cloudinaryConfigured(): boolean {
  return cloudinaryConfig() !== null;
}

/**
 * Cloudinary signature: SHA-1 of the alphabetically sorted upload parameters
 * joined as `k=v&k=v`, followed by the API secret. Runs only on the server.
 */
function signUploadParams(params: Record<string, string | number>, apiSecret: string): string {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1").update(toSign + apiSecret).digest("hex");
}

export const uploadImageUrl = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { dataUrl: string; fileName?: string })
  .handler(async ({ data }) => {
    const config = cloudinaryConfig();
    if (!config) {
      // No keys yet: acknowledge but store nothing so the notice still saves.
      return { url: null, configured: false };
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const signature = signUploadParams({ timestamp }, config.apiSecret);

    const form = new FormData();
    form.append("file", data.dataUrl);
    form.append("api_key", config.apiKey);
    form.append("timestamp", String(timestamp));
    form.append("signature", signature);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`,
      { method: "POST", body: form, signal: AbortSignal.timeout(20000) },
    );
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Image upload failed (${res.status}): ${body.slice(0, 200)}`);
    }
    const json = (await res.json()) as { secure_url?: string };
    if (!json.secure_url) throw new Error("Image upload did not return a URL.");
    return { url: json.secure_url, configured: true };
  });

export { cloudinaryConfigured as cloudinaryReady };
