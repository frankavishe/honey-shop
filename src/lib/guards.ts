import "server-only";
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
