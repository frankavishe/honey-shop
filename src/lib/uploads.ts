import "server-only";
import { put } from "@vercel/blob";

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // Vercel function payload limit is 4.5 MB
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

export function uploadsEnabled() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export class UploadError extends Error {}

/** Uploads admin images to Vercel Blob and returns their public URLs. Empty file inputs are skipped. */
export async function uploadImages(files: FormDataEntryValue[], folder: "products" | "posts"): Promise<string[]> {
  const real = files.filter((f): f is File => f instanceof File && f.size > 0);
  if (real.length === 0) return [];
  if (!uploadsEnabled()) throw new UploadError("uploadsDisabled");
  for (const f of real) {
    if (!IMAGE_TYPES.has(f.type)) throw new UploadError("imageType");
    if (f.size > MAX_UPLOAD_BYTES) throw new UploadError("imageSize");
  }
  const results = await Promise.all(
    real.map((f) => {
      const safeName = f.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").slice(-60);
      return put(`${folder}/${safeName}`, f, { access: "public", addRandomSuffix: true, contentType: f.type });
    }),
  );
  return results.map((r) => r.url);
}
