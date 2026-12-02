import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getProducts, getPublishedPosts } from "@/lib/catalog";
import { ProductCard } from "@/components/shop/ProductCard";
import { HoneyJar } from "@/components/shop/HoneyJar";
import { PostCard } from "@/components/site/PostCard";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const [featured, posts] = await Promise.all([
    getProducts({ featured: true, take: 4 }),
    getPublishedPosts(3),
  ]);

  const steps = [1, 2, 3, 4] as const;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-honey">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-16 pt-12 md:grid-cols-[1.2fr_1fr] md:pb-24 md:pt-20">
          <div>
            <h1 className="text-[2.6rem] leading-[1.05] sm:text-6xl md:text-7xl">{t("heroTitle")}</h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-propolis/85">{t("heroBody")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-primary">{t("heroCta")}</Link>
              <a href="#process" className="btn btn-outline">{t("heroSecondary")}</a>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-sm" aria-hidden="true">
            <div className="hex aspect-[1.15] w-full bg-honey-deep" />
            <div className="hex absolute -left-10 top-1/2 aspect-[1.15] w-1/3 bg-propolis/90" />
            <div className="hex absolute -right-4 -top-6 aspect-[1.15] w-1/4 bg-comb" />
            <HoneyJar color="#c97f00" label="Tabora" className="absolute inset-0 m-auto h-[82%] drop-shadow-xl" />
          </div>
        </div>
        <svg viewBox="0 0 1440 60" className="block w-full text-wax" preserveAspectRatio="none" aria-hidden="true">
          <path fill="currentColor" d="M0 60V30c120 0 120-30 240-30s120 30 240 30 120-30 240-30 120 30 240 30 120-30 240-30 120 30 240 30v30Z" />
        </svg>
      </section>

      {/* Featured */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-3xl sm:text-4xl">{t("featured")}</h2>
            <Link href="/shop" className="font-semibold text-amber underline-offset-4 hover:underline">{t("viewAll")}</Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* Process — a real sequence, so numbered */}
      <section id="process" className="scroll-mt-20 bg-comb">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl sm:text-4xl">{t("processTitle")}</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((n) => (
              <li key={n} className="relative">
                <span className="hex flex h-14 w-16 items-center justify-center bg-propolis font-display text-xl text-honey">{n}</span>
                <h3 className="mt-4 text-xl">{t(`process${n}Title`)}</h3>
                <p className="mt-2 leading-relaxed text-bark">{t(`process${n}Body`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Payment & delivery */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2">
        <div>
          <h2 className="text-2xl sm:text-3xl">{t("payTitle")}</h2>
          <p className="mt-3 max-w-prose leading-relaxed text-bark">{t("payBody")}</p>
          <ul className="mt-5 flex flex-wrap gap-2 text-sm font-semibold" aria-label="Mobile networks">
            {["M-Pesa", "Mixx by Yas", "Airtel Money", "HaloPesa", "AzamPesa"].map((n) => (
              <li key={n} className="rounded-full border-2 border-propolis px-3 py-1">{n}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-2xl sm:text-3xl">{t("deliveryTitle")}</h2>
          <p className="mt-3 max-w-prose leading-relaxed text-bark">{t("deliveryBody")}</p>
        </div>
      </section>

      {/* Stories */}
      {posts.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-10">
          <h2 className="text-3xl sm:text-4xl">{t("storiesTitle")}</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {posts.map((p) => <PostCard key={p.id} post={p} locale={locale} />)}
          </div>
        </section>
      )}

      {/* Wholesale */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="flex flex-col items-start gap-5 rounded-[2rem] bg-leaf p-8 text-wax sm:p-12 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl">{t("wholesaleTitle")}</h2>
            <p className="mt-2 max-w-xl text-wax/85">{t("wholesaleBody")}</p>
          </div>
          <Link href="/wholesale" className="btn shrink-0 bg-honey text-propolis hover:bg-comb">{t("wholesaleCta")}</Link>
        </div>
      </section>
    </>
  );
}
