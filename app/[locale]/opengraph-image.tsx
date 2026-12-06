import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";

// Social preview card (Open Graph), generated per locale at build time.
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Huurbaken";

export default async function OpengraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home.hero" });

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0F2A3D",
          color: "#F5F1EA",
          padding: "72px 80px",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <svg width="88" height="88" viewBox="0 0 32 32">
            <g fill="none" stroke="#F5F1EA" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 17 16 7 28 17" />
              <path d="M8 14v14M24 14v14M8 21h16" />
            </g>
            <circle cx="16" cy="3.5" r="2.5" fill="#F2A93B" />
          </svg>
          <div style={{ fontSize: 56, fontWeight: 700 }}>Huurbaken</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.05, maxWidth: 1000 }}>{t("title")}</div>
          <div style={{ fontSize: 30, color: "#F2A93B" }}>{t("eyebrow")}</div>
        </div>
      </div>
    ),
    size,
  );
}
