import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // admin image uploads go through server actions (default limit is 1 MB)
  // globalNotFound: app/[locale]/layout.tsx is the root layout (so `next/root-params` exposes `locale`),
  // and unmatched URLs outside a locale are served by app/global-not-found.tsx
  experimental: { serverActions: { bodySizeLimit: "4.5mb" }, globalNotFound: true },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default withNextIntl(nextConfig);
