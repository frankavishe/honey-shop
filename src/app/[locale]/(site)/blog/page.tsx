import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/site/PageHeader";
import { PostCard } from "@/components/site/PostCard";
import { getPublishedPosts } from "@/lib/catalog";
import { pageMeta } from "@/lib/page-meta";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = async ({ params }: P) => pageMeta((await params).locale, "blog", "/blog");

export default async function BlogPage({ params }: P) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("blog");
  const posts = await getPublishedPosts();
  return (
    <>
      <PageHeader title={t("title")} lead={t("intro")} />
      <div className="mx-auto max-w-6xl px-4 py-14">
        {posts.length === 0 ? (
          <p className="text-bark">{t("empty")}</p>
        ) : (
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => <PostCard key={p.id} post={p} locale={locale} />)}
          </div>
        )}
      </div>
    </>
  );
}
