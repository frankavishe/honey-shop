import "server-only";
import { db } from "./db";

const variantOrder = { orderBy: [{ sortOrder: "asc" as const }, { priceTzs: "asc" as const }] };

export async function getCategories() {
  return db.category.findMany({ orderBy: { sortOrder: "asc" } });
}

export async function getProducts(opts: { categorySlug?: string; featured?: boolean; take?: number } = {}) {
  return db.product.findMany({
    where: {
      isActive: true,
      ...(opts.featured ? { featured: true } : {}),
      ...(opts.categorySlug ? { category: { slug: opts.categorySlug } } : {}),
    },
    include: { variants: variantOrder, category: true },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: opts.take,
  });
}

export async function getProduct(slug: string) {
  return db.product.findFirst({
    where: { slug, isActive: true },
    include: { variants: variantOrder, category: true },
  });
}

export type ProductWithVariants = NonNullable<Awaited<ReturnType<typeof getProduct>>>;

export async function getPublishedPosts(take?: number) {
  return db.post.findMany({
    where: { publishedAt: { not: null, lte: new Date() } },
    orderBy: { publishedAt: "desc" },
    take,
  });
}

export async function getPost(slug: string) {
  return db.post.findFirst({ where: { slug, publishedAt: { not: null, lte: new Date() } } });
}
