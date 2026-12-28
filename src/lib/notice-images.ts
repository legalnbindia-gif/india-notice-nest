export const MAX_NOTICE_IMAGES = 4;

const MAX_IMAGE_URL_LENGTH = 2048;

export type NoticeImageSelection = {
  images: string[];
  primaryImageUrl: string | null;
};

/**
 * Validates an image selection sent by the posting form.
 * Up to four uploaded image URLs are allowed; when images are present, one
 * must be explicitly chosen as the primary image.
 */
export function validateNoticeImageSelection(
  images: unknown,
  primaryImageUrl: unknown,
): NoticeImageSelection {
  const rawImages = images ?? [];
  if (!Array.isArray(rawImages)) throw new Error("Images must be a list.");
  if (rawImages.length > MAX_NOTICE_IMAGES) {
    throw new Error(`A notice can have at most ${MAX_NOTICE_IMAGES} images.`);
  }

  const normalized: string[] = [];
  for (const value of rawImages) {
    if (typeof value !== "string") throw new Error("Each image must be a URL.");
    const url = value.trim();
    if (!url || url.length > MAX_IMAGE_URL_LENGTH || !/^https?:\/\//i.test(url)) {
      throw new Error("Each image must be a valid URL.");
    }
    if (normalized.includes(url)) throw new Error("Each image must be different.");
    normalized.push(url);
  }

  if (primaryImageUrl != null && typeof primaryImageUrl !== "string") {
    throw new Error("Primary image must be one of the uploaded images.");
  }
  const primary = typeof primaryImageUrl === "string" ? primaryImageUrl.trim() : "";

  if (normalized.length === 0) {
    if (primary) throw new Error("Primary image must be one of the uploaded images.");
    return { images: [], primaryImageUrl: null };
  }
  if (!primary) throw new Error("Choose a primary image when uploading images.");
  if (!normalized.includes(primary)) {
    throw new Error("Primary image must be one of the uploaded images.");
  }
  return { images: normalized, primaryImageUrl: primary };
}

/**
 * Normalizes the images stored on a notice. Legacy notices only have
 * `imageUrl`; newer notices also carry the full `images` array.
 */
export function normalizeStoredNoticeImages(
  images: string[] | null | undefined,
  primaryImageUrl: string | null | undefined,
): NoticeImageSelection {
  const stored = Array.isArray(images)
    ? images
        .filter((url): url is string => typeof url === "string" && url.trim().length > 0)
        .map((url) => url.trim())
    : [];
  const primary = typeof primaryImageUrl === "string" ? primaryImageUrl.trim() : "";

  if (stored.length === 0) {
    return {
      images: primary ? [primary] : [],
      primaryImageUrl: primary || null,
    };
  }

  let unique = Array.from(new Set(stored)).slice(0, MAX_NOTICE_IMAGES);
  if (primary && !unique.includes(primary)) {
    unique = [primary, ...unique].slice(0, MAX_NOTICE_IMAGES);
  }
  const chosen = primary && unique.includes(primary) ? primary : (unique[0] ?? null);
  return { images: unique, primaryImageUrl: chosen };
}

/** All notice images in display order: primary first, then the rest. */
export function orderedNoticeImages(
  images: string[] | null | undefined,
  primaryImageUrl: string | null | undefined,
): string[] {
  const normalized = normalizeStoredNoticeImages(images, primaryImageUrl);
  const primary = normalized.primaryImageUrl;
  return primary
    ? [primary, ...normalized.images.filter((url) => url !== primary)]
    : normalized.images;
}
