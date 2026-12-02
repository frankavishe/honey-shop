import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/guards";
import { localized } from "@/lib/localized";
import { uploadsEnabled } from "@/lib/uploads";
import { deletePost } from "@/app/actions/admin/posts";
import { PageTitle } from "@/components/admin/parts";
import { PostForm } from "@/components/admin/PostForm";
import { ConfirmDelete } from "@/components/admin/ui";

type P = { params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ saved?: string }> };

export default async function EditPost({ params, searchParams }: P) {
  const { locale, id } = await params;
  const { saved } = await searchParams;
  setRequestLocale(locale);
  await requireAdminPage(locale, `/admin/posts/${id}`);
  const post = await db.post.findUnique({ where: { id } });
  if (!post) notFound();
  const t = await getTranslations("admin");
  const live = post.publishedAt && post.publishedAt <= new Date();

  return (
    <div>
      <Link href="/admin/posts" className="text-sm font-semibold text-amber hover:underline">‹ {t("posts.title")}</Link>
      <PageTitle
        action={
          <div className="flex items-center gap-4">
            {live && <Link href={`/blog/${post.slug}`} className="text-sm font-semibold hover:underline">{t("nav.viewSite")} ↗</Link>}
            <ConfirmDelete action={deletePost} id={post.id} locale={locale} />
          </div>
        }
      >
        {localized(post, "title", locale)}
      </PageTitle>
      <PostForm
        key={post.updatedAt.toISOString()}
        savedHint={saved === "1"}
        uploadsEnabled={uploadsEnabled()}
        values={{
          id: post.id,
          slug: post.slug,
          titleEn: post.titleEn,
          titleSw: post.titleSw,
          excerptEn: post.excerptEn,
          excerptSw: post.excerptSw,
          bodyEn: post.bodyEn,
          bodySw: post.bodySw,
          coverImage: post.coverImage,
          published: Boolean(post.publishedAt),
        }}
      />
    </div>
  );
}
