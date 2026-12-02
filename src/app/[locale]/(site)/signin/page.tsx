import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { getUser } from "@/lib/guards";

export const metadata: Metadata = { robots: { index: false } };

type P = { params: Promise<{ locale: string }>; searchParams: Promise<{ sent?: string; error?: string; callbackUrl?: string }> };

export default async function SignInPage({ params, searchParams }: P) {
  const { locale } = await params;
  const { sent, error, callbackUrl } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("signin");
  const user = await getUser();
  if (user) redirect(user.role === "ADMIN" ? `/${locale}/admin` : `/${locale}/account`);
  const emailEnabled = Boolean(process.env.RESEND_API_KEY);
  const safeCallback = callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : null;

  async function emailSignIn(formData: FormData) {
    "use server";
    await signIn("resend", { email: String(formData.get("email") ?? ""), redirectTo: safeCallback ?? `/${locale}/account` });
  }

  async function passwordSignIn(formData: FormData) {
    "use server";
    try {
      await signIn("password", {
        email: formData.get("email"),
        password: formData.get("password"),
        redirectTo: safeCallback ?? `/${locale}/admin`,
      });
    } catch (e) {
      if (e instanceof AuthError) redirect(`/${locale}/signin?error=1`);
      throw e;
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="text-4xl">{t("title")}</h1>
      {sent ? (
        <p role="status" className="mt-6 rounded-2xl bg-comb p-5 font-semibold">{t("sent")}</p>
      ) : emailEnabled ? (
        <form action={emailSignIn} className="mt-6 space-y-4">
          <p className="text-bark">{t("body")}</p>
          <div>
            <label className="label" htmlFor="email">{t("email")}</label>
            <input id="email" name="email" type="email" required autoComplete="email" className="field" />
          </div>
          <button className="btn btn-primary w-full">{t("send")}</button>
        </form>
      ) : (
        <p className="mt-6 text-bark">{t("emailUnavailable")}</p>
      )}

      <details className="mt-12 border-t border-line pt-6" open={!emailEnabled || Boolean(error)}>
        <summary className="cursor-pointer font-display text-xl">{t("passwordTitle")}</summary>
        <form action={passwordSignIn} className="mt-4 space-y-4">
          <div>
            <label className="label" htmlFor="pw-email">{t("email")}</label>
            <input id="pw-email" name="email" type="email" required autoComplete="username" className="field" />
          </div>
          <div>
            <label className="label" htmlFor="password">{t("password")}</label>
            <input id="password" name="password" type="password" required autoComplete="current-password" className="field" />
          </div>
          {error && <p role="alert" className="text-sm text-red-700">{t("error")}</p>}
          <button className="btn btn-outline w-full">{t("signIn")}</button>
        </form>
      </details>
    </div>
  );
}
