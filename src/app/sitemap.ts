import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

const staticPaths = ["", "/shop", "/about", "/blog", "/wholesale", "/contact", "/faq"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, posts] = await Promise.all([
    db.product.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    db.post.findMany({ where: { publishedAt: { not: null, lte: new Date() } }, select: { slug: true, updatedAt: true } }),
  ]);
  const entry = (path: string, lastModified?: Date) => ({
    url: `${site.url}/en${path}`,
    lastModified,
    alternates: { languages: { en: `${site.url}/en${path}`, sw: `${site.url}/sw${path}` } },
  });
  return [
    ...staticPaths.map((p) => entry(p)),
    ...products.map((p) => entry(`/shop/${p.slug}`, p.updatedAt)),
    ...posts.map((p) => entry(`/blog/${p.slug}`, p.updatedAt)),
  ];
}
