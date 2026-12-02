import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export class ForbiddenError extends Error {}

/** Call at the top of every admin server action / page (constitution principle III). */
export async function requireAdmin() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new ForbiddenError("Admin only");
  return session;
}

export async function getUser() {
  const session = await auth();
  return session?.user ?? null;
}

/**
 * For admin pages: redirects instead of throwing. Call in every admin page, not only the layout,
 * because layouts are not re-rendered on client navigation.
 */
export async function requireAdminPage(locale: string, path = "/admin") {
  const user = await getUser();
  if (user?.role !== "ADMIN") redirect(`/${locale}/signin?callbackUrl=${encodeURIComponent(`/${locale}${path}`)}`);
  return user;
}
