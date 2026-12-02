import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { requireAdminPage } from "@/lib/guards";
import { uploadsEnabled } from "@/lib/uploads";
import { PageTitle } from "@/components/admin/parts";
import { PostForm } from "@/components/admin/PostForm";

export default async function NewPost({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale, "/admin/posts/new");
  const t = await getTranslations("admin");
  return (
    <div>
      <Link href="/admin/posts" className="text-sm font-semibold text-amber hover:underline">‹ {t("posts.title")}</Link>
      <PageTitle>{t("posts.new")}</PageTitle>
      <PostForm
        uploadsEnabled={uploadsEnabled()}
        values={{ slug: "", titleEn: "", titleSw: "", excerptEn: "", excerptSw: "", bodyEn: "", bodySw: "", coverImage: null, published: false }}
      />
    </div>
  );
}
