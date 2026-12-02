"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { previewMarkdown, savePost } from "@/app/actions/admin/posts";
import { ImageInput } from "./ImageInput";
import { FormMessage, useAdminForm } from "./ui";

export type PostFormValues = {
  id?: string;
  slug: string;
  titleEn: string;
  titleSw: string;
  excerptEn: string;
  excerptSw: string;
  bodyEn: string;
  bodySw: string;
  coverImage: string | null;
  published: boolean;
};

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

function BodyField({ name, label, initial }: { name: string; label: string; initial: string }) {
  const t = useTranslations("admin.posts");
  const [value, setValue] = useState(initial);
  const [html, setHtml] = useState<string | null>(null);
  const [loading, startLoading] = useTransition();
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label className="label !mb-0" htmlFor={name}>{label}</label>
        <button
          type="button"
          className="text-sm font-semibold text-amber hover:underline"
          onClick={() =>
            html !== null ? setHtml(null) : startLoading(async () => setHtml(await previewMarkdown(value)))
          }
        >
          {html !== null ? label : loading ? "…" : t("preview")}
        </button>
      </div>
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={16}
        className={`field font-mono text-sm ${html !== null ? "hidden" : ""}`}
      />
      {html !== null && (
        // html comes from renderMarkdown, which escapes raw HTML in the source
        <div className="prose-honey min-h-64 rounded-lg border border-line bg-wax p-4" dangerouslySetInnerHTML={{ __html: html }} />
      )}
    </div>
  );
}

export function PostForm({ values, uploadsEnabled, savedHint }: { values: PostFormValues; uploadsEnabled: boolean; savedHint?: boolean }) {
  const t = useTranslations("admin");
  const locale = useLocale();
  const [state, onSubmit, pending] = useAdminForm(savePost);
  const [slug, setSlug] = useState(values.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(values.id));

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <input type="hidden" name="locale" value={locale} />
      {values.id && <input type="hidden" name="id" value={values.id} />}

      <section className="grid gap-4 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="titleEn">{t("posts.titleEn")}</label>
          <input
            id="titleEn"
            name="titleEn"
            defaultValue={values.titleEn}
            required
            minLength={2}
            className="field"
            onChange={(e) => !slugTouched && setSlug(slugify(e.target.value))}
          />
        </div>
        <div>
          <label className="label" htmlFor="titleSw">{t("posts.titleSw")}</label>
          <input id="titleSw" name="titleSw" defaultValue={values.titleSw} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="excerptEn">{t("posts.excerptEn")}</label>
          <textarea id="excerptEn" name="excerptEn" defaultValue={values.excerptEn} rows={3} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="excerptSw">{t("posts.excerptSw")}</label>
          <textarea id="excerptSw" name="excerptSw" defaultValue={values.excerptSw} rows={3} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="slug">{t("posts.slug")}</label>
          <input
            id="slug"
            name="slug"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            required
            pattern="[a-z0-9-]+"
            className="field font-mono text-sm"
          />
        </div>
        <label className="inline-flex items-center gap-2 self-end pb-3 font-medium">
          <input type="checkbox" name="published" defaultChecked={values.published} className="h-4 w-4 accent-leaf" />
          {t("posts.published")}
        </label>
      </section>

      <section className="grid gap-6 rounded-2xl border border-line bg-white p-5 lg:grid-cols-2">
        <BodyField name="bodyEn" label={t("posts.bodyEn")} initial={values.bodyEn} />
        <BodyField name="bodySw" label={t("posts.bodySw")} initial={values.bodySw} />
      </section>

      <section className="rounded-2xl border border-line bg-white p-5">
        <ImageInput initial={values.coverImage ? [values.coverImage] : []} uploadsEnabled={uploadsEnabled} single label={t("posts.coverImage")} />
      </section>

      <div className="flex items-center gap-4">
        <button className="btn btn-primary" disabled={pending}>{pending ? "…" : t("common.save")}</button>
        <FormMessage state={state} savedHint={savedHint && !state} />
      </div>
    </form>
  );
}
