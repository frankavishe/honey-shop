import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { locale as rootLocale } from "next/root-params";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  let requested: string | undefined;
  try {
    // `setRequestLocale` is deprecated and doesn't reach every component on Next 16 —
    // read the [locale] root param instead
    requested = await rootLocale();
  } catch {
    // root params aren't available outside Server Components (e.g. server actions)
  }
  requested ??= await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
