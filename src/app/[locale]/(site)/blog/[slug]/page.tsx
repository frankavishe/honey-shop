import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getPost } from "@/lib/catalog";
import { localized } from "@/lib/localized";
import { renderMarkdown } from "@/lib/markdown";

type P = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return {
    title: localized(post, "title", locale),
    description: localized(post, "excerpt", locale),
    openGraph: { type: "article", images: post.coverImage ? [post.coverImage] : undefined },
    alternates: { languages: { en: `/en/blog/${slug}`, sw: `/sw/blog/${slug}` } },
  };
}

export default async function PostPage({ params }: P) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const post = await getPost(slug);
  if (!post) notFound();
  const t = await getTranslations("blog");
  const html = renderMarkdown(localized(post, "body", locale));
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/blog" className="text-sm font-semibold text-amber hover:underline">‹ {t("back")}</Link>
      <h1 className="mt-4 text-4xl leading-tight sm:text-5xl">{localized(post, "title", locale)}</h1>
      {post.publishedAt && (
        <time dateTime={post.publishedAt.toISOString()} className="mt-3 block text-bark">
          {post.publishedAt.toLocaleDateString(locale === "sw" ? "sw-TZ" : "en-GB", { dateStyle: "long" })}
        </time>
      )}
      {post.coverImage && (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-3xl bg-comb">
          <Image src={post.coverImage} alt="" fill priority sizes="(max-width: 768px) 100vw, 768px" className="object-cover" />
        </div>
      )}
      <div className="prose-honey mt-8 text-[18px]" dangerouslySetInnerHTML={{ __html: html }} />
    </article>
  );
}
