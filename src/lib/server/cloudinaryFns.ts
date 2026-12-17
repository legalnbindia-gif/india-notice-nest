import { createServerFn } from "@tanstack/react-start";

export function cloudinaryConfigured(): boolean {
  return Boolean(
    process.env["CLOUDINARY_CLOUD_NAME"] &&
      process.env["CLOUDINARY_UPLOAD_PRESET"],
  );
}

export const uploadImageUrl = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { dataUrl: string; fileName?: string })
  .handler(async ({ data }) => {
    if (!cloudinaryConfigured()) {
      // No keys yet: acknowledge but store nothing so the notice still saves.
      return { url: null, configured: false };
    }
    const form = new FormData();
    form.append("file", data.dataUrl);
    form.append("upload_preset", process.env["CLOUDINARY_UPLOAD_PRESET"]!);
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env["CLOUDINARY_CLOUD_NAME"]!}/image/upload`,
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
