import { ImageResponse } from "next/og";
import { getRequestLocale } from "@/i18n/request";

export const alt = "Maruderm — официальный магазин косметики в Украине";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const locale = await getRequestLocale();
  const russian = locale === "ru";
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        color: "#19221d",
        background: "linear-gradient(135deg, #f5f0e8 0%, #dceadf 100%)",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ display: "flex", fontSize: 30, letterSpacing: 5, textTransform: "uppercase" }}>
        {russian ? "Maruderm Украина" : "Maruderm Україна"}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 900 }}>
        <div style={{ display: "flex", fontSize: 70, lineHeight: 1.05, fontWeight: 700 }}>
          {russian ? "Уход, который работает в вашем ритме" : "Догляд, що працює у твоєму ритмі"}
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#4a5c51" }}>
          {russian ? "Активные формулы для кожи, волос и тела" : "Активні формули для шкіри, волосся й тіла"}
        </div>
      </div>
      <div style={{ display: "flex", fontSize: 24, color: "#4a5c51" }}>maruderm.com.ua</div>
    </div>,
    size,
  );
}
