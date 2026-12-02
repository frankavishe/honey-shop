/**
 * Idempotent seed: categories, products + variants, shipping zones, blog posts and the bootstrap admin.
 * Run with `npm run db:seed` (or automatically by `prisma migrate reset`).
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { TZ_REGIONS } from "../src/lib/site";

try {
  process.loadEnvFile(".env");
} catch {
  // no .env file: rely on the real environment
}

const db = new PrismaClient();

const categories = [
  { slug: "raw-honey", nameEn: "Raw honey", nameSw: "Asali mbichi", sortOrder: 1 },
  { slug: "comb-honey", nameEn: "Comb honey", nameSw: "Asali ya masega", sortOrder: 2 },
  { slug: "hive-products", nameEn: "Hive products", nameSw: "Mazao ya mzinga", sortOrder: 3 },
];

type SeedProduct = {
  slug: string;
  category: string;
  nameEn: string;
  nameSw: string;
  descriptionEn: string;
  descriptionSw: string;
  origin: string;
  jarColor: string;
  featured: boolean;
  variants: { label: string; sku: string; priceTzs: number; stock: number }[];
};

const products: SeedProduct[] = [
  {
    slug: "miombo-wild-honey",
    category: "raw-honey",
    nameEn: "Miombo Wild Honey",
    nameSw: "Asali Pori ya Miombo",
    descriptionEn:
      "Dark, rich honey from log hives deep in the miombo woodlands of Tabora. Notes of caramel and smoke, never heated.",
    descriptionSw:
      "Asali nzito na tamu kutoka mizinga ya magogo ndani ya misitu ya miombo, Tabora. Ladha ya karameli na moshi, haijapashwa moto.",
    origin: "Tabora",
    jarColor: "#B8650B",
    featured: true,
    variants: [
      { label: "250g", sku: "MWH-250", priceTzs: 12000, stock: 40 },
      { label: "500g", sku: "MWH-500", priceTzs: 22000, stock: 35 },
      { label: "1kg", sku: "MWH-1000", priceTzs: 40000, stock: 20 },
    ],
  },
  {
    slug: "singida-acacia-honey",
    category: "raw-honey",
    nameEn: "Singida Acacia Honey",
    nameSw: "Asali ya Mgunga ya Singida",
    descriptionEn: "Light, floral honey from acacia blossom in the Singida highlands. Smooth and mild, ideal for tea.",
    descriptionSw: "Asali nyepesi yenye harufu ya maua ya mgunga kutoka nyanda za juu za Singida. Laini, nzuri kwa chai.",
    origin: "Singida",
    jarColor: "#F2B705",
    featured: true,
    variants: [
      { label: "250g", sku: "SAH-250", priceTzs: 11000, stock: 50 },
      { label: "500g", sku: "SAH-500", priceTzs: 20000, stock: 30 },
      { label: "1kg", sku: "SAH-1000", priceTzs: 37000, stock: 4 },
    ],
  },
  {
    slug: "kilimanjaro-coffee-blossom",
    category: "raw-honey",
    nameEn: "Kilimanjaro Coffee Blossom Honey",
    nameSw: "Asali ya Maua ya Kahawa ya Kilimanjaro",
    descriptionEn: "A rare seasonal honey from hives among coffee farms on Kilimanjaro's slopes. Bright with a gentle bitterness.",
    descriptionSw: "Asali adimu ya msimu kutoka mizinga katikati ya mashamba ya kahawa mlimani Kilimanjaro.",
    origin: "Kilimanjaro",
    jarColor: "#D99A00",
    featured: true,
    variants: [
      { label: "250g", sku: "KCB-250", priceTzs: 15000, stock: 25 },
      { label: "500g", sku: "KCB-500", priceTzs: 28000, stock: 12 },
    ],
  },
  {
    slug: "honeycomb-slab",
    category: "comb-honey",
    nameEn: "Honeycomb Slab",
    nameSw: "Kipande cha Sega la Asali",
    descriptionEn: "Whole cut comb straight from the frame. Eat it on bread, with cheese or straight from the box.",
    descriptionSw: "Sega zima lililokatwa moja kwa moja kutoka kwenye fremu. Kula na mkate, jibini au kama lilivyo.",
    origin: "Tabora",
    jarColor: "#E0A100",
    featured: false,
    variants: [
      { label: "300g", sku: "HCS-300", priceTzs: 18000, stock: 15 },
      { label: "600g", sku: "HCS-600", priceTzs: 34000, stock: 8 },
    ],
  },
  {
    slug: "pure-beeswax-block",
    category: "hive-products",
    nameEn: "Pure Beeswax Block",
    nameSw: "Kipande cha Nta Safi",
    descriptionEn: "Filtered natural beeswax for candles, balms and wood polish.",
    descriptionSw: "Nta asilia iliyochujwa kwa mishumaa, mafuta ya ngozi na kung'arisha mbao.",
    origin: "Singida",
    jarColor: "#F5D76E",
    featured: false,
    variants: [
      { label: "250g", sku: "BWX-250", priceTzs: 9000, stock: 30 },
      { label: "500g", sku: "BWX-500", priceTzs: 16000, stock: 18 },
    ],
  },
  {
    slug: "propolis-tincture",
    category: "hive-products",
    nameEn: "Propolis Tincture",
    nameSw: "Dawa ya Propolisi",
    descriptionEn: "Propolis from our miombo hives, extracted slowly. A few drops in warm water.",
    descriptionSw: "Propolisi kutoka mizinga yetu ya miombo, imetolewa taratibu. Matone machache kwenye maji ya uvuguvugu.",
    origin: "Tabora",
    jarColor: "#5B4330",
    featured: false,
    variants: [{ label: "30ml", sku: "PRP-30", priceTzs: 14000, stock: 22 }],
  },
];

const darRegions = ["Dar es Salaam"];
const northRegions = ["Arusha", "Kilimanjaro", "Manyara", "Tanga"];
const zones = [
  { name: "Dar es Salaam", regions: darRegions, feeTzs: 5000, isDefault: false },
  { name: "Northern zone", regions: northRegions, feeTzs: 10000, isDefault: false },
  {
    name: "Rest of Tanzania",
    regions: TZ_REGIONS.filter((r) => !darRegions.includes(r) && !northRegions.includes(r)),
    feeTzs: 15000,
    isDefault: true,
  },
];

const posts = [
  {
    slug: "how-log-hives-work",
    titleEn: "How traditional log hives work",
    titleSw: "Jinsi mizinga ya magogo inavyofanya kazi",
    excerptEn: "Hollowed logs hung high in miombo trees have kept Tanzanian bees for generations.",
    excerptSw: "Magogo yaliyochongwa na kutundikwa juu ya miti ya miombo yametunza nyuki kwa vizazi.",
    bodyEn:
      "## A hive from the forest\n\nBeekeepers in Tabora carve hives from fallen logs and hang them high in miombo trees.\n\n## Why it matters\n\nThe hives are far from farms, so the honey is free of pesticides, and only capped comb is harvested.",
    bodySw:
      "## Mzinga kutoka msituni\n\nWafugaji nyuki wa Tabora huchonga mizinga kutoka magogo yaliyoanguka na kuitundika juu ya miti ya miombo.\n\n## Kwa nini ni muhimu\n\nMizinga iko mbali na mashamba, hivyo asali haina viuatilifu, na masega yaliyofungwa tu ndiyo huvunwa.",
    publishedAt: new Date("2026-10-01T08:00:00Z"),
  },
  {
    slug: "raw-vs-processed-honey",
    titleEn: "Raw vs processed honey: what's the difference?",
    titleSw: "Asali mbichi dhidi ya iliyosindikwa: tofauti ni nini?",
    excerptEn: "Heating honey makes it pour easily but strips enzymes and aroma. Here's why we cold-strain.",
    excerptSw: "Kupasha asali moto huifanya imiminike kirahisi lakini huondoa vimeng'enya na harufu.",
    bodyEn:
      "Most supermarket honey is heated and fine-filtered.\n\n- **Raw** honey keeps pollen and enzymes\n- It may crystallise; that's natural\n\nWarm the jar gently in water to make it runny again.",
    bodySw:
      "Asali nyingi madukani hupashwa moto na kuchujwa sana.\n\n- Asali **mbichi** hubaki na chavua na vimeng'enya\n- Inaweza kuganda; hiyo ni kawaida\n\nPasha chupa taratibu ndani ya maji ili iwe nyepesi tena.",
    publishedAt: new Date("2026-11-10T08:00:00Z"),
  },
];

async function main() {
  for (const c of categories) {
    await db.category.upsert({ where: { slug: c.slug }, update: c, create: c });
  }
  const catIds = Object.fromEntries(
    (await db.category.findMany({ select: { id: true, slug: true } })).map((c) => [c.slug, c.id]),
  );

  for (const { variants, category, ...p } of products) {
    const data = { ...p, categoryId: catIds[category] ?? null };
    const product = await db.product.upsert({ where: { slug: p.slug }, update: data, create: data });
    for (const [i, v] of variants.entries()) {
      await db.productVariant.upsert({
        where: { sku: v.sku },
        update: { ...v, productId: product.id, sortOrder: i },
        create: { ...v, productId: product.id, sortOrder: i },
      });
    }
  }

  // zones have no natural unique key: replace by name
  for (const z of zones) {
    const existing = await db.shippingZone.findFirst({ where: { name: z.name } });
    if (existing) await db.shippingZone.update({ where: { id: existing.id }, data: z });
    else await db.shippingZone.create({ data: z });
  }

  for (const post of posts) {
    await db.post.upsert({ where: { slug: post.slug }, update: post, create: post });
  }

  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await db.user.upsert({
      where: { email: adminEmail },
      update: { role: "ADMIN", passwordHash },
      create: { email: adminEmail, name: "Admin", role: "ADMIN", passwordHash, emailVerified: new Date() },
    });
    console.info(`Admin user ready: ${adminEmail}`);
  } else {
    console.warn("ADMIN_EMAIL / ADMIN_PASSWORD not set: skipped admin user");
  }

  console.info(`Seeded ${categories.length} categories, ${products.length} products, ${zones.length} zones, ${posts.length} posts.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
