import { createServerFn } from "@tanstack/react-start";
import { createHash } from "node:crypto";
import { requireUserId } from "../server/guards";
import { enforceRateLimit } from "../server/ratelimit";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Only reasonably sized PNG/JPEG/WebP/GIF data URLs are accepted. */
function validateImageDataUrl(dataUrl: string): void {
  const match = /^data:(image\/(?:png|jpe?g|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) throw new Error("Only PNG, JPEG, WebP or GIF images are supported.");
  const bytes = Math.floor(((match[2] ?? "").length * 3) / 4);
  if (bytes > MAX_IMAGE_BYTES) throw new Error("The image must be under 5 MB.");
}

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
    const userId = await requireUserId();
    await enforceRateLimit("image-upload", userId, 10, 60);
    validateImageDataUrl(data.dataUrl);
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
