import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { localized } from "@/lib/localized";
import type { Post } from "@prisma/client";

export function PostCard({ post, locale }: { post: Post; locale: string }) {
  const title = localized(post, "title", locale);
  return (
    <article>
      <Link href={`/blog/${post.slug}`} className="group block">
        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-comb">
          {post.coverImage ? (
            <Image src={post.coverImage} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,#f2b705,transparent_60%)]" />
          )}
        </div>
        {post.publishedAt && (
          <time dateTime={post.publishedAt.toISOString()} className="mt-4 block text-sm text-bark">
            {post.publishedAt.toLocaleDateString(locale === "sw" ? "sw-TZ" : "en-GB", { dateStyle: "long" })}
          </time>
        )}
        <h3 className="mt-1 text-xl leading-snug group-hover:text-amber">{title}</h3>
        <p className="mt-2 line-clamp-3 text-bark">{localized(post, "excerpt", locale)}</p>
      </Link>
    </article>
  );
}
