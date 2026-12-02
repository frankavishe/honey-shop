"use client";

/* eslint-disable @next/next/no-img-element -- admin previews of arbitrary uploaded URLs */
import { useState } from "react";
import { useTranslations } from "next-intl";

/**
 * Keeps already-saved image URLs as hidden `images` inputs, plus a file input (`upload`)
 * and a paste-a-URL field (`imageUrl`). The server action merges all three.
 */
export function ImageInput({
  initial,
  uploadsEnabled,
  single = false,
  label,
}: {
  initial: string[];
  uploadsEnabled: boolean;
  single?: boolean;
  label: string;
}) {
  const t = useTranslations("admin.products");
  const [images, setImages] = useState(initial);

  return (
    <fieldset className="space-y-3">
      <legend className="label">{label}</legend>
      {images.length > 0 && (
        <ul className="flex flex-wrap gap-3">
          {images.map((src) => (
            <li key={src} className="relative">
              <input type="hidden" name="images" value={src} />
              <img src={src} alt="" className="h-24 w-24 rounded-lg border border-line object-cover" />
              <button
                type="button"
                onClick={() => setImages((list) => list.filter((s) => s !== src))}
                aria-label={t("removeImage")}
                className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-propolis text-sm text-wax"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      {uploadsEnabled ? (
        <div>
          <label className="text-sm font-medium" htmlFor="upload">{t("uploadImages")}</label>
          <input
            id="upload"
            name="upload"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple={!single}
            className="mt-1 block text-sm file:mr-3 file:rounded-full file:border-0 file:bg-comb file:px-4 file:py-2 file:font-semibold"
          />
        </div>
      ) : (
        <p className="text-xs text-bark">{t("uploadDisabled")}</p>
      )}
      <div>
        <label className="text-sm font-medium" htmlFor="imageUrl">{t("imageUrl")}</label>
        <input id="imageUrl" name="imageUrl" type="url" placeholder="https://…" className="field mt-1" />
      </div>
    </fieldset>
  );
}
