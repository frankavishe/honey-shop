"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guards";
import { renderMarkdown } from "@/lib/markdown";
import { postSchema } from "@/lib/validators";
import { uploadImages, UploadError } from "@/lib/uploads";
import { adminLocale, type AdminFormState } from "./shared";

export async function savePost(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "") || null;
  const locale = adminLocale(formData);

  let uploaded: string[];
  try {
    uploaded = await uploadImages(formData.getAll("upload"), "posts");
  } catch (e) {
    if (e instanceof UploadError) return { ok: false, error: e.message };
    throw e;
  }
  const pasted = String(formData.get("imageUrl") ?? "").trim();
  const kept = formData.getAll("images").map(String);
  const coverImage = uploaded[0] ?? (pasted || kept[0] || "");

  const parsed = postSchema.safeParse({
    slug: formData.get("slug"),
    titleEn: formData.get("titleEn"),
    titleSw: formData.get("titleSw") ?? "",
    excerptEn: formData.get("excerptEn") ?? "",
    excerptSw: formData.get("excerptSw") ?? "",
    bodyEn: formData.get("bodyEn") ?? "",
    bodySw: formData.get("bodySw") ?? "",
    coverImage,
    published: formData.get("published") === "on",
  });
  if (!parsed.success) {
    const host = parsed.error.issues.some((i) => i.message === "imageHost");
    return { ok: false, error: host ? "imageHost" : "invalid" };
  }
  const { published, ...rest } = parsed.data;
  const existing = id ? await db.post.findUnique({ where: { id }, select: { publishedAt: true } }) : null;
  const data = {
    ...rest,
    coverImage: rest.coverImage || null,
    // keep the original publish date when re-saving a published post
    publishedAt: published ? (existing?.publishedAt ?? new Date()) : null,
  };

  let postId: string;
  try {
    postId = id
      ? (await db.post.update({ where: { id }, data })).id
      : (await db.post.create({ data })).id;
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { ok: false, error: "slugTaken" };
    throw e;
  }

  revalidatePath("/", "layout");
  // redirect (also on update) so the form remounts with fresh server data
  redirect(`/${locale}/admin/posts/${postId}?saved=1`);
}

export async function deletePost(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const locale = adminLocale(formData);
  if (id) await db.post.delete({ where: { id } }).catch(() => null);
  revalidatePath("/", "layout");
  redirect(`/${locale}/admin/posts`);
}

/** Server-side preview so the editor shows exactly what the blog renders. */
export async function previewMarkdown(src: string): Promise<string> {
  await requireAdmin();
  return renderMarkdown(src.slice(0, 50_000));
}
