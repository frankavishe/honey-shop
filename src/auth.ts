import NextAuth, { type DefaultSession } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import Resend from "next-auth/providers/resend";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

declare module "next-auth" {
  interface Session {
    user: { id: string; role: "CUSTOMER" | "ADMIN" } & DefaultSession["user"];
  }
}

const providers = [];
if (process.env.RESEND_API_KEY) {
  providers.push(
    Resend({ apiKey: process.env.RESEND_API_KEY, from: process.env.EMAIL_FROM || "Asali Honey <onboarding@resend.dev>" }),
  );
}
providers.push(
  Credentials({
    id: "password",
    name: "Password",
    credentials: { email: {}, password: {} },
    async authorize(raw) {
      const email = String(raw?.email ?? "").toLowerCase().trim();
      const password = String(raw?.password ?? "");
      if (!email || !password) return null;
      const user = await db.user.findUnique({ where: { email } });
      if (!user?.passwordHash) return null;
      const ok = await bcrypt.compare(password, user.passwordHash);
      return ok ? { id: user.id, email: user.email, name: user.name } : null;
    },
  }),
);

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  session: { strategy: "jwt" },
  providers,
  pages: { signIn: "/en/signin", verifyRequest: "/en/signin?sent=1" },
  callbacks: {
    async jwt({ token, user }) {
      const id = (user?.id ?? token.sub) as string | undefined;
      if (id && (user || !token.role)) {
        const dbUser = await db.user.findUnique({ where: { id }, select: { role: true } });
        token.role = dbUser?.role ?? "CUSTOMER";
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.sub!;
      session.user.role = (token.role as "CUSTOMER" | "ADMIN") ?? "CUSTOMER";
      return session;
    },
  },
  events: {
    // link guest orders placed with the same email to the new account
    async createUser({ user }) {
      if (user.email && user.id) {
        await db.order.updateMany({ where: { email: user.email, userId: null }, data: { userId: user.id } });
      }
    },
  },
});
