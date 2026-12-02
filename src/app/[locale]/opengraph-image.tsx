import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { site } from "@/lib/site";

export const alt = site.fullName;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "footer" });

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "80px 96px",
          background: "#fbeec1",
          color: "#2a1a0a",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 680 }}>
          <div style={{ fontSize: 120, fontWeight: 700, lineHeight: 1 }}>{site.name}</div>
          <div style={{ marginTop: 28, fontSize: 44, lineHeight: 1.25, color: "#5b4330" }}>{t("tagline")}</div>
          <div
            style={{
              marginTop: 48,
              display: "flex",
              alignSelf: "flex-start",
              padding: "14px 28px",
              borderRadius: 999,
              background: "#2a1a0a",
              color: "#f2b705",
              fontSize: 28,
            }}
          >
            {site.url.replace(/^https?:\/\//, "")}
          </div>
        </div>
        {/* jar */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: 200, height: 52, borderRadius: 12, background: "#5b4330" }} />
          <div
            style={{
              marginTop: 8,
              width: 280,
              height: 320,
              borderRadius: 48,
              background: "linear-gradient(180deg, #f2b705 0%, #d99a00 60%, #b8650b 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                padding: "18px 30px",
                borderRadius: 16,
                background: "#fffdf6",
                fontSize: 40,
                fontWeight: 700,
              }}
            >
              {site.name}
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
